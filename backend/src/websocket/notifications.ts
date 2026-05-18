import { WebSocket } from 'ws';
import { db } from '../db/connection';
import { Task } from '../types';

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  notificationInterval?: NodeJS.Timeout;
}

export async function checkAndSendNotifications(ws: WebSocket, userId: string) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 3);

    const todayStr = today.toISOString().split('T')[0];
    const sevenDaysStr = sevenDaysLater.toISOString().split('T')[0];

    const tasks = await db<Task>('tasks')
      .join('lists', 'tasks.list_id', '=', 'lists.id')
      .where('lists.user_id', userId)
      .where('tasks.status', '!=', 'Done');

    const notifications = [];

    for (const task of tasks) {
      if (!task.due_date) continue;

      const dueDate = new Date(task.due_date);
      dueDate.setHours(0, 0, 0, 0);
      const dueDateStr = dueDate.toISOString().split('T')[0];

      if (dueDateStr < todayStr) {
        notifications.push({
          id: `${task.id}-overdue`,
          type: 'overdue',
          task,
          timestamp: new Date(),
        });
      } else if (dueDateStr <= sevenDaysStr) {
        notifications.push({
          id: `${task.id}-due-soon`,
          type: 'due_soon',
          task,
          timestamp: new Date(),
        });
      }
    }

    if (notifications.length > 0 && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: 'notifications',
          data: notifications,
        })
      );
    }
  } catch (error) {
    console.error('Error checking notifications:', error);
  }
}

export function handleNotifications(ws: AuthenticatedWebSocket, userId: string) {
  checkAndSendNotifications(ws, userId);

  const interval = parseInt(process.env.WS_NOTIFICATION_INTERVAL || '30000');
  ws.notificationInterval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      checkAndSendNotifications(ws, userId);
    }
  }, interval);

  const originalClose = ws.close.bind(ws);
  ws.close = function (...args: any[]) {
    if (ws.notificationInterval) {
      clearInterval(ws.notificationInterval);
    }
    return originalClose(...args);
  };
}
