import { create } from 'zustand';
import api from '../services/api';

export const useAdminStore = create((set, get) => ({
  stats: null,
   queue: [],
   staff: [],
   isLoadingStats: false,
   isLoadingQueue: false,
   isLoadingStaff: false,
   error: null,
  filters: {
    status: '',
    application_type: '',
    search: ''
  },

  fetchStats: async () => {
    set({ isLoadingStats: true, error: null });
    try {
      const response = await api.get('/admin/stats/');
      set({ stats: response.data, isLoadingStats: false });
    } catch (error) {
      set({ error: error.message, isLoadingStats: false });
    }
  },

  fetchQueue: async (params = {}) => {
    set({ isLoadingQueue: true, error: null });
    try {
      const response = await api.get('/applications/', { 
        params: { ...get().filters, ...params } 
      });
      set({ queue: response.data, isLoadingQueue: false });
    } catch (error) {
      set({ error: error.message, isLoadingQueue: false });
    }
  },

  setFilters: (newFilters) => {
    set((state) => ({ 
      filters: { ...state.filters, ...newFilters } 
    }));
    get().fetchQueue();
  },

  assignApplications: async (applicationIds, userId) => {
    set({ isLoadingQueue: true });
    try {
      await api.patch('/applications/bulk-assign/', {
        application_ids: applicationIds,
        user_id: userId
      });
      await get().fetchQueue();
      return { success: true };
    } catch (error) {
      set({ error: error.message, isLoadingQueue: false });
       return { success: false, error: error.message };
    }
  },

  fetchStaff: async () => {
    set({ isLoadingStaff: true });
    try {
      const response = await api.get('/admin/users/');
      // Handle potential pagination and filter only non-provider users for assignment
      const allUsers = Array.isArray(response.data) ? response.data : (response.data.results || []);
      const staff = allUsers.filter(u => u.user_type && u.user_type.toLowerCase() !== 'provider');
      set({ staff, isLoadingStaff: false });
    } catch (error) {
      set({ error: error.message, isLoadingStaff: false });
    }
  }
}));
