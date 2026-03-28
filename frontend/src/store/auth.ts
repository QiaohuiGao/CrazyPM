import { create } from 'zustand';
import { authAPI } from '@/lib/api';

interface User {
  id: number;
  email: string;
  name: string | null;
  prd_count: number;
  analysis_count: number;
  research_count: number;
  roadmap_count: number;
  is_premium: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
}

// Helper to extract error message from API response
function extractErrorMessage(error: any, fallback: string): string {
  const detail = error.response?.data?.detail;
  if (!detail) return fallback;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    // Pydantic validation error format
    return detail.map((e: any) => e.msg || e.message || JSON.stringify(e)).join(', ');
  }
  if (typeof detail === 'object' && detail.msg) return detail.msg;
  return fallback;
}

// TEMP: guest user so all pages are accessible without login
const GUEST_USER: User = {
  id: 0, email: 'guest', name: 'Guest',
  prd_count: 0, analysis_count: 0, research_count: 0, roadmap_count: 0,
  is_premium: false,
};

export const useAuthStore = create<AuthState>((set) => ({
  user: GUEST_USER,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authAPI.login(email, password);
      localStorage.setItem('token', data.access_token);
      set({ user: data.user, token: data.access_token, isLoading: false });
    } catch (error: any) {
      set({
        error: extractErrorMessage(error, 'Login failed'),
        isLoading: false,
      });
      throw error;
    }
  },

  register: async (email: string, password: string, name?: string) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authAPI.register(email, password, name);
      localStorage.setItem('token', data.access_token);
      set({ user: data.user, token: data.access_token, isLoading: false });
    } catch (error: any) {
      set({
        error: extractErrorMessage(error, 'Registration failed'),
        isLoading: false,
      });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },

  loadUser: async () => {
    const token = localStorage.getItem('token');
    if (!token) { set({ user: GUEST_USER }); return; }

    set({ isLoading: true });
    try {
      const user = await authAPI.getMe();
      set({ user, isLoading: false });
    } catch {
      localStorage.removeItem('token');
      set({ user: null, token: null, isLoading: false });
    }
  },
}));
