import { create } from 'zustand';
import api from '../services/api';

export const useDocumentStore = create((set, get) => ({
  documents: [],
  isLoading: false,
  error: null,
  uploadProgress: {},

  fetchDocuments: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/documents/');
      set({ documents: response.data, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  uploadDocument: async (file, documentType, applicationId = null) => {
    set({ error: null });
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', documentType);
    if (applicationId) {
      formData.append('application', applicationId);
    }

    try {
      const response = await api.post('/documents/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          set((state) => ({
            uploadProgress: {
              ...state.uploadProgress,
              [file.name]: percentCompleted
            }
          }));
        }
      });
      
      set((state) => ({ 
        documents: [response.data, ...state.documents],
        uploadProgress: Object.fromEntries(
          Object.entries(state.uploadProgress).filter(([key]) => key !== file.name)
        )
      }));
      return { success: true, data: response.data };
    } catch (error) {
      set((state) => ({ 
        error: error.message,
        uploadProgress: Object.fromEntries(
          Object.entries(state.uploadProgress).filter(([key]) => key !== file.name)
        )
      }));
      return { success: false, error: error.message };
    }
  }
}));
