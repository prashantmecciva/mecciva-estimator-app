import { create } from 'zustand';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  init: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: (user, token) => {
    localStorage.setItem('mecciva_token', token);
    localStorage.setItem('mecciva_user', JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('mecciva_token');
    localStorage.removeItem('mecciva_user');
    set({ user: null, token: null, isAuthenticated: false });
  },
  init: () => {
    const token = localStorage.getItem('mecciva_token');
    const userStr = localStorage.getItem('mecciva_user');
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        set({ user, token, isAuthenticated: true });
      } catch {
        localStorage.removeItem('mecciva_token');
        localStorage.removeItem('mecciva_user');
      }
    }
  },
}));
