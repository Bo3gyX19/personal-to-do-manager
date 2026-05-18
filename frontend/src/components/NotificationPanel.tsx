import React, { useEffect } from 'react';
import { useNotificationStore } from '../stores/notificationStore';
import { useWebSocket } from '../hooks/useWebSocket';

export function NotificationPanel() {
  const { notifications, removeNotification, wsConnected } = useNotificationStore();
  const { sendAck } = useWebSocket();

  useEffect(() => {
    if (notifications.length === 0) return;

    const timers = notifications.map((notification) => {
      return setTimeout(() => {
        handleDismiss(notification.id);
      }, 5000);
    });

    return () => timers.forEach(timer => clearTimeout(timer));
  }, [notifications]);

  const handleDismiss = (notificationId: string) => {
    sendAck(notificationId);
    removeNotification(notificationId);
  };

  return (
    <div className="fixed bottom-4 right-4 space-y-2 max-w-md z-40">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`p-4 rounded-lg shadow-lg text-white animate-slideIn ${
            notification.type === 'overdue'
              ? 'bg-red-500 border-l-4 border-red-700'
              : 'bg-orange-500 border-l-4 border-orange-700'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <p className="font-semibold text-sm">
                {notification.type === 'overdue' ? '⏰ Overdue Task' : '📅 Due Soon'}
              </p>
              <p className="text-sm mt-1 font-medium">{notification.task.title}</p>
              {notification.task.due_date && (
                <p className="text-xs mt-1 opacity-90">
                  Due: {new Date(notification.task.due_date).toLocaleDateString()}
                </p>
              )}
            </div>
            <button
              onClick={() => handleDismiss(notification.id)}
              className="text-white hover:opacity-80 font-bold text-lg leading-none flex-shrink-0"
              title="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      ))}

      <div className="px-3 py-2 bg-white rounded-lg shadow text-xs flex items-center gap-2 justify-end border border-gray-200">
        <span
          className={`w-2 h-2 rounded-full ${
            wsConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
          }`}
        />
        <span className="text-gray-600">{wsConnected ? 'Connected' : 'Offline'}</span>
      </div>
    </div>
  );
}
