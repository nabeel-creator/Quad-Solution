import { create } from 'zustand';
import api from '../services/api';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  fetchNotifications: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get('/notifications/');
      set({ 
        notifications: res.data,
        unreadCount: res.data.filter(n => !n.is_read).length 
      });
    } catch (err) {
      console.error(err);
    } finally {
      set({ isLoading: false });
    }
  },

  markAsRead: async (id) => {
    try {
      await api.patch(`/notifications/${id}/`, { is_read: true });
      set((state) => {
        const updated = state.notifications.map(n => n.id === id ? { ...n, is_read: true } : n);
        return {
          notifications: updated,
          unreadCount: updated.filter(n => !n.is_read).length
        };
      });
    } catch (err) {
      console.error(err);
    }
  },

  markAllAsRead: async () => {
    // Basic implementation: loop through or use a bulk endpoint if we had one
    const { notifications } = get();
    const unread = notifications.filter(n => !n.is_read);
    for (const n of unread) {
      await api.patch(`/notifications/${n.id}/`, { is_read: true });
    }
    set((state) => ({
      notifications: state.notifications.map(n => ({ ...n, is_read: true })),
      unreadCount: 0
    }));
  }
}));
