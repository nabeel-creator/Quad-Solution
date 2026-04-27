import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,

      login: (tokens, user) => set({
        user,
        accessToken: tokens.access,
        refreshToken: tokens.refresh,
      }),

      logout: () => set({
        user: null,
        accessToken: null,
        refreshToken: null,
      }),

      setAccessToken: (token) => set({ accessToken: token }),

      isAuthenticated: () => Boolean(get().accessToken && get().user),
    }),
    {
      name: 'qs-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    },
  ),
);
