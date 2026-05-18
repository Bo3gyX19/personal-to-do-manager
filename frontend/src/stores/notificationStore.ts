import { create } from 'zustand';
import { Notification } from '../types';

interface NotificationState {
  notifications: Notification[];
  wsConnected: boolean;
  dismissedIds: Set<string>;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  setWsConnected: (connected: boolean) => void;
  isDismissed: (id: string) => boolean;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  wsConnected: false,
  dismissedIds: new Set(),
  addNotification: (notification) =>
    set((state) => {
      const exists = state.notifications.some((n) => n.id === notification.id);
      const isDismissed = state.dismissedIds.has(notification.id);
      if (exists || isDismissed) return state;
      return {
        notifications: [notification, ...state.notifications],
      };
    }),
  removeNotification: (id) =>
    set((state) => {
      const newDismissed = new Set(state.dismissedIds);
      newDismissed.add(id);
      return {
        notifications: state.notifications.filter((n) => n.id !== id),
        dismissedIds: newDismissed,
      };
    }),
  clearNotifications: () => set({ notifications: [] }),
  setWsConnected: (connected) => set({ wsConnected: connected }),
  isDismissed: (id: string) => get().dismissedIds.has(id),
}));
