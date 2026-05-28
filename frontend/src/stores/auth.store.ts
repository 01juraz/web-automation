import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '@/lib/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const response = await authApi.login({ email, password }) as any;
          const { user, token } = response.data;
          localStorage.setItem('fp_token', token);
          set({ user, token, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true });
        try {
          const response = await authApi.register({ name, email, password }) as any;
          const { user, token } = response.data;
          localStorage.setItem('fp_token', token);
          set({ user, token, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        localStorage.removeItem('fp_token');
        set({ user: null, token: null });
        window.location.href = '/';
      },

      fetchMe: async () => {
        try {
          const response = await authApi.me() as any;
          set({ user: response.data });
        } catch {
          set({ user: null, token: null });
        }
      },
    }),
    {
      name: 'fp_auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
