import { create } from 'zustand';
import api from '../services/api';

export const useApplicationStore = create((set, get) => ({
  applications: [],
  currentApplication: null,
  isLoading: false,
  error: null,

  fetchApplications: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/applications/');
      set({ applications: response.data, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  createDraft: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/applications/', data);
      set((state) => ({ 
        applications: [response.data, ...state.applications],
        currentApplication: response.data,
        isLoading: false 
      }));
      return { success: true, data: response.data };
    } catch (error) {
      set({ error: error.message, isLoading: false });
      return { success: false, error: error.message };
    }
  },

  updateApplication: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.patch(`/applications/${id}/`, data);
      set((state) => ({
        applications: state.applications.map(app => app.id === id ? response.data : app),
        currentApplication: response.data,
        isLoading: false
      }));
      return { success: true, data: response.data };
    } catch (error) {
      set({ error: error.message, isLoading: false });
      return { success: false, error: error.message };
    }
  },

  submitApplication: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.patch(`/applications/${id}/submit/`);
      set((state) => ({
        applications: state.applications.map(app => app.id === id ? response.data : app),
        currentApplication: response.data,
        isLoading: false
      }));
      return { success: true, data: response.data };
    } catch (error) {
      let msg = 'Failed to submit application';
      if (error.response?.data?.detail) {
        msg = error.response.data.detail;
      }
      set({ error: msg, isLoading: false });
      return { success: false, error: msg };
    }
  },

  clearCurrentApplication: () => {
    set({ currentApplication: null, error: null });
  }
}));
