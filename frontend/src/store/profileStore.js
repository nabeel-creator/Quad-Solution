import { create } from 'zustand';
import api from '../services/api';

export const useProfileStore = create((set, get) => ({
  profile: null,
  stats: null,
  isLoadingProfile: false,
  isLoadingStats: false,
  error: null,

  fetchProfile: async () => {
    set({ isLoadingProfile: true, error: null });
    try {
      const response = await api.get('/users/profile');
      set({ profile: response.data, isLoadingProfile: false });
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to fetch profile', 
        isLoadingProfile: false 
      });
    }
  },

  updateProfile: async (data) => {
    set({ isLoadingProfile: true, error: null });
    try {
      const response = await api.put('/users/profile', data);
      set({ profile: response.data, isLoadingProfile: false });
      return { success: true };
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to update profile', 
        isLoadingProfile: false 
      });
      return { success: false, error: error.response?.data };
    }
  },

  fetchStats: async () => {
    set({ isLoadingStats: true, error: null });
    try {
      const response = await api.get('/users/dashboard-stats');
      if (response.data.success) {
        set({ stats: response.data.data, isLoadingStats: false });
      }
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Failed to fetch dashboard stats', 
        isLoadingStats: false 
      });
    }
  }
}));
