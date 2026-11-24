import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'USER' | 'ARTIST' | 'ADMIN' | string;
  fullName?: string;
  avatarUrl?: string;
  stageName?: string;
  bio?: string;
  bannerUrl?: string;
  notifyEnabled?: boolean;
  subscriptionTier?: string;
  socialLinks?: Record<string, string>;
  pinnedTrackIds?: number[];
}

export const hasArtistPro = (user?: User | null): boolean =>
  !!user && (user.role === 'ARTIST' || user.role === 'ADMIN' || user.subscriptionTier === 'ARTIST_PRO');

export const hasGoPlus = (user?: User | null): boolean =>
  !!user && (hasArtistPro(user) || user.subscriptionTier === 'GO_PLUS');

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  updateUser: (partial: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (token: string, user: User) =>
        set({ token, user, isAuthenticated: true }),
      updateUser: (partial: Partial<User>) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...partial } : null,
        })),
      logout: () =>
        set({ token: null, user: null, isAuthenticated: false }),
    }),
    {
      name: 'music-auth-storage',
    }
  )
);
