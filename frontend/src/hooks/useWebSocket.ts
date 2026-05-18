import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useNotificationStore } from '../stores/notificationStore';

export function useWebSocket() {
  const token = useAuthStore((state) => state.token);
  const { addNotification, setWsConnected, removeNotification } = useNotificationStore();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectDelayRef = useRef(1000);

  const sendAck = useCallback((notificationId: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'ack',
          data: {
            notification_id: notificationId,
          },
        })
      );
    }
  }, []);

  useEffect(() => {
    if (!token) return;

    const connect = () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        const wsUrl = apiUrl.replace('http', 'ws') + `/ws?token=${encodeURIComponent(token)}`;

        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log('WebSocket connected');
          setWsConnected(true);
          reconnectDelayRef.current = 1000;

          ws.send(
            JSON.stringify({
              type: 'subscribe',
              data: {
                interval: 30000,
                types: ['overdue', 'due_soon'],
              },
            })
          );
        };

        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);

            if (message.type === 'notifications' && Array.isArray(message.data)) {
              message.data.forEach((notification: any) => {
                addNotification(notification);
              });
            } else if (message.type === 'subscribed') {
              console.log('Subscribed to notifications:', message.data);
            }
          } catch (error) {
            console.error('WebSocket message parse error:', error);
          }
        };

        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
        };

        ws.onclose = () => {
          console.log('WebSocket disconnected');
          setWsConnected(false);
          wsRef.current = null;

          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectDelayRef.current = Math.min(reconnectDelayRef.current * 2, 30000);
            connect();
          }, reconnectDelayRef.current);
        };

        wsRef.current = ws;
      } catch (error) {
        console.error('WebSocket connection error:', error);
      }
    };

    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [token, addNotification, setWsConnected]);

  return { ws: wsRef.current, sendAck };
}
