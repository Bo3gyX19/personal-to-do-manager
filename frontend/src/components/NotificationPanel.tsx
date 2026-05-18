import React from 'react';
import { useNotificationStore } from '../stores/notificationStore';

export function NotificationPanel() {
  const { notifications, removeNotification, wsConnected } = useNotificationStore();

  return (
    <div className="fixed bottom-4 right-4 space-y-2 max-w-md">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`p-4 rounded-lg shadow-lg text-white ${
            notification.type === 'overdue' ? 'bg-red-500' : 'bg-orange-500'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">
                {notification.type === 'overdue' ? 'Overdue' : 'Due Soon'}
              </p>
              <p className="text-sm mt-1">{notification.task.title}</p>
            </div>
            <button
              onClick={() => removeNotification(notification.id)}
              className="text-white hover:opacity-80"
            >
              ✕
            </button>
          </div>
        </div>
      ))}

      <div className="text-xs text-gray-600 flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-gray-400'}`}
        />
        {wsConnected ? 'Connected' : 'Offline'}
      </div>
    </div>
  );
}
