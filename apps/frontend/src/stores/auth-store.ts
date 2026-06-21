import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/lib/firebase';

interface AuthState {
  user: User | null;
  dbUser: Record<string, unknown> | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  setDbUser: (dbUser: Record<string, unknown> | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      dbUser: null,
      loading: true,
      setUser: (user) => set({ user }),
      setDbUser: (dbUser) => set({ dbUser }),
      setLoading: (loading) => set({ loading }),
    }),
    {
      name: 'typeverse-auth',
      partialize: (state) => ({ dbUser: state.dbUser }),
    },
  ),
);
