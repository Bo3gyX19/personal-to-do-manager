import { WebSocket } from 'ws';
import { db } from '../db/connection';
import { Task } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  notificationInterval?: NodeJS.Timeout;
  readNotifications?: Set<string>;
}

export async function checkAndSendNotifications(ws: AuthenticatedWebSocket, userId: string) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const threeDaysLater = new Date(today);
    threeDaysLater.setDate(threeDaysLater.getDate() + 3);

    const todayStr = today.toISOString().split('T')[0];
    const threeDaysStr = threeDaysLater.toISOString().split('T')[0];

    const tasks = await db<Task>('tasks')
      .join('lists', 'tasks.list_id', '=', 'lists.id')
      .select('tasks.*')
      .where('lists.user_id', userId)
      .whereNot({ 'tasks.status': 'Done' });

    const notifications = [];

    for (const task of tasks) {
      if (!task.due_date) continue;

      const dueDate = new Date(task.due_date);
      dueDate.setHours(0, 0, 0, 0);
      const dueDateStr = dueDate.toISOString().split('T')[0];

      const overduId = `${task.id}-overdue`;
      const dueSoonId = `${task.id}-due-soon`;

      if (dueDateStr < todayStr && !ws.readNotifications?.has(overduId)) {
        notifications.push({
          id: overduId,
          type: 'overdue',
          task,
          timestamp: new Date().toISOString(),
        });
      } else if (dueDateStr >= todayStr && dueDateStr <= threeDaysStr && !ws.readNotifications?.has(dueSoonId)) {
        notifications.push({
          id: dueSoonId,
          type: 'due_soon',
          task,
          timestamp: new Date().toISOString(),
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
  ws.readNotifications = new Set<string>();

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
