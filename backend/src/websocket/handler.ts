import { WebSocketServer, WebSocket } from 'ws';
import { IncomingMessage } from 'http';
import { wsAuthMiddleware } from '../auth/middleware';
import { handleNotifications } from './notifications';

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  isAlive?: boolean;
}

export function setupWebSocket(wss: WebSocketServer) {
  wss.on('connection', (ws: AuthenticatedWebSocket, req: IncomingMessage) => {
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const token = url.searchParams.get('token');

    if (!token) {
      ws.close(1008, 'Missing authentication token');
      return;
    }

    const userId = wsAuthMiddleware(token);
    if (!userId) {
      ws.close(1008, 'Invalid token');
      return;
    }

    ws.userId = userId;
    ws.isAlive = true;

    handleNotifications(ws, userId);

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());

        if (message.type === 'subscribe') {
          ws.send(
            JSON.stringify({
              type: 'subscribed',
              data: {
                interval: parseInt(process.env.WS_NOTIFICATION_INTERVAL || '30000'),
              },
            })
          );
        } else if (message.type === 'ack') {
          // Handle ack for read notifications (stored state tracking)
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('close', () => {
      console.log('WebSocket closed for user:', userId);
    });
  });

  const interval = setInterval(() => {
    wss.clients.forEach((ws: any) => {
      if (ws.isAlive === false) {
        return ws.terminate();
      }
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(interval);
  });
}
