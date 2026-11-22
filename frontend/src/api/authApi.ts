import { axiosClient } from './axiosClient';
import type { User } from '@/store/useAuthStore';

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  stageName?: string;
  role: string;
  subscriptionTier?: string;
}

export interface UserProfileResponse extends User {
  enabled: boolean;
  isVerified: boolean;
  monthlyListeners: number;
  followersCount: number;
  socialLinks?: Record<string, string>;
  pinnedTrackId?: number | null;
  subscriptionExpiresAt?: string | null;
  autoRenew: boolean;
  createdAt: string;
  trackCount?: number;
  usedSeconds?: number;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  fullName?: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  avatarUrl?: string;
  bio?: string;
  stageName?: string;
  bannerUrl?: string;
  socialLinks?: Record<string, string>;
  notifyEnabled?: boolean;
}

export const authApi = {
  async login(usernameOrEmail: string, password: string): Promise<AuthResponse> {
    const res = await axiosClient.post<AuthResponse>('/auth/login', {
      usernameOrEmail,
      password,
    });
    return res.data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const res = await axiosClient.post<AuthResponse>('/auth/register', payload);
    return res.data;
  },

  async getMe(): Promise<UserProfileResponse> {
    const res = await axiosClient.get<UserProfileResponse>('/users/me');
    return res.data;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<UserProfileResponse> {
    const res = await axiosClient.put<UserProfileResponse>('/users/me', payload);
    return res.data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const res = await axiosClient.put<{ message: string }>('/users/me/password', {
      currentPassword,
      newPassword,
    });
    return res.data;
  },
};
