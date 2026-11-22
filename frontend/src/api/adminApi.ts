import { axiosClient } from './axiosClient';
import type { UserProfileResponse } from './authApi';
import type { ApiAlbum, ApiArtist, ApiBanner, ApiCategory, ApiComment, ApiPlaylist, ApiTrack, ApiTransaction } from './musicApi';
import type { ModerationReportItem, SupportTicketItem } from './studioApi';

export interface AdminOverviewResponse {
  totalUsers: number;
  totalArtists: number;
  proUsersCount: number;
  goPlusUsersCount?: number;
  freeUsersCount: number;
  totalTracks: number;
  fingerprintedTracksCount?: number;
  pendingReviewTracksCount?: number;
  fpcalcAvailable?: boolean;
  totalAlbums: number;
  totalPlays: number;
  totalRevenue: number;
  pendingReports: number;
  topTracks: ApiTrack[];
  topArtists: ApiArtist[];
  genreBreakdown: { name: string; count: number; plays: number }[];
  revenueByPlan: { planName: string; count: number; amount: number }[];
  recentTransactions: ApiTransaction[];
}

export const adminApi = {
  async getOverview(): Promise<AdminOverviewResponse> {
    const res = await axiosClient.get<AdminOverviewResponse>('/admin/overview');
    return res.data;
  },

  async getUsers(q?: string): Promise<UserProfileResponse[]> {
    const res = await axiosClient.get<UserProfileResponse[]>('/admin/users', { params: q ? { q } : undefined });
    return res.data;
  },

  async updateUser(
    id: number,
    payload: { role?: string; enabled?: boolean; isVerified?: boolean; subscriptionTier?: string }
  ): Promise<UserProfileResponse> {
    const res = await axiosClient.put<UserProfileResponse>(`/admin/users/${id}`, payload);
    return res.data;
  },

  async getTransactions(): Promise<ApiTransaction[]> {
    const res = await axiosClient.get<ApiTransaction[]>('/admin/transactions');
    return res.data;
  },

  async getReports(): Promise<ModerationReportItem[]> {
    const res = await axiosClient.get<ModerationReportItem[]>('/admin/reports');
    return res.data;
  },

  async resolveReport(
    id: number,
    action: 'REMOVE_TRACK' | 'DISMISS' | 'RESTORE_TRACK' | 'REVOKE_ARTIST',
    adminNote: string
  ): Promise<ModerationReportItem> {
    const res = await axiosClient.put<ModerationReportItem>(`/admin/reports/${id}/resolve`, { action, adminNote });
    return res.data;
  },

  async getTracks(): Promise<ApiTrack[]> {
    const res = await axiosClient.get<ApiTrack[]>('/admin/tracks');
    return res.data;
  },

  async setTrackStatus(id: number, status: 'PUBLISHED' | 'HIDDEN' | 'REMOVED' | 'PENDING_REVIEW'): Promise<ApiTrack> {
    const res = await axiosClient.put<ApiTrack>(`/admin/tracks/${id}/status`, { status });
    return res.data;
  },

  async indexAllFingerprints(): Promise<{
    fpcalcAvailable: boolean;
    indexedCount: number;
    alreadyIndexedCount: number;
    failedCount: number;
    totalTracks: number;
  }> {
    const res = await axiosClient.post('/admin/fingerprints/index-all');
    return res.data;
  },

  async scanTrack(id: number): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>(`/admin/tracks/${id}/scan`);
    return res.data;
  },

  async deleteTrack(id: number): Promise<void> {
    await axiosClient.delete(`/admin/tracks/${id}`);
  },

  async getAlbums(): Promise<ApiAlbum[]> {
    const res = await axiosClient.get<ApiAlbum[]>('/admin/albums');
    return res.data;
  },

  async toggleAlbum(id: number): Promise<ApiAlbum> {
    const res = await axiosClient.patch<ApiAlbum>(`/admin/albums/${id}/toggle`);
    return res.data;
  },

  async deleteAlbum(id: number): Promise<void> {
    await axiosClient.delete(`/admin/albums/${id}`);
  },

  async getComments(): Promise<ApiComment[]> {
    const res = await axiosClient.get<ApiComment[]>('/admin/comments');
    return res.data;
  },

  async deleteComment(id: number): Promise<void> {
    await axiosClient.delete(`/admin/comments/${id}`);
  },

  async getCategories(): Promise<ApiCategory[]> {
    const res = await axiosClient.get<ApiCategory[]>('/admin/categories');
    return res.data;
  },

  async createCategory(payload: {
    type: 'GENRE' | 'MOOD';
    name: string;
    vietnameseName: string;
    description?: string;
    accentColor?: string;
    coverUrl?: string;
  }): Promise<ApiCategory> {
    const res = await axiosClient.post<ApiCategory>('/admin/categories', payload);
    return res.data;
  },

  async updateCategory(
    id: number,
    payload: { type?: string; name?: string; vietnameseName?: string; description?: string; accentColor?: string }
  ): Promise<ApiCategory> {
    const res = await axiosClient.put<ApiCategory>(`/admin/categories/${id}`, payload);
    return res.data;
  },

  async deleteCategory(id: number): Promise<void> {
    await axiosClient.delete(`/admin/categories/${id}`);
  },

  async getBanners(): Promise<ApiBanner[]> {
    const res = await axiosClient.get<ApiBanner[]>('/admin/banners');
    return res.data;
  },

  async createBanner(payload: {
    title: string;
    subtitle?: string;
    imageUrl: string;
    targetUrl?: string;
    displayOrder?: number;
  }): Promise<ApiBanner> {
    const res = await axiosClient.post<ApiBanner>('/admin/banners', payload);
    return res.data;
  },

  async updateBanner(
    id: number,
    payload: { title?: string; subtitle?: string; imageUrl?: string; targetUrl?: string; displayOrder?: number }
  ): Promise<ApiBanner> {
    const res = await axiosClient.put<ApiBanner>(`/admin/banners/${id}`, payload);
    return res.data;
  },

  async toggleBanner(id: number): Promise<ApiBanner> {
    const res = await axiosClient.patch<ApiBanner>(`/admin/banners/${id}/toggle`);
    return res.data;
  },

  async deleteBanner(id: number): Promise<void> {
    await axiosClient.delete(`/admin/banners/${id}`);
  },

  async getOfficialPlaylists(): Promise<ApiPlaylist[]> {
    const res = await axiosClient.get<ApiPlaylist[]>('/admin/playlists');
    return res.data;
  },

  async createOfficialPlaylist(payload: {
    title: string;
    description?: string;
    coverUrl?: string;
    trackIds?: number[];
  }): Promise<ApiPlaylist> {
    const res = await axiosClient.post<ApiPlaylist>('/admin/playlists', payload);
    return res.data;
  },

  async updateOfficialPlaylist(
    id: number,
    payload: { title?: string; description?: string; coverUrl?: string; trackIds?: number[] }
  ): Promise<ApiPlaylist> {
    const res = await axiosClient.put<ApiPlaylist>(`/admin/playlists/${id}`, payload);
    return res.data;
  },

  async deleteOfficialPlaylist(id: number): Promise<void> {
    await axiosClient.delete(`/admin/playlists/${id}`);
  },

  async importFromJamendo(payload: { tag?: string; search?: string; limit?: number }): Promise<{
    importedCount: number;
    refreshedCount: number;
    tracks: ApiTrack[];
  }> {
    const res = await axiosClient.post('/admin/jamendo/import', payload);
    return res.data;
  },

  async importFromItunes(payload: { term?: string; limit?: number }): Promise<{
    importedCount: number;
    existingCount: number;
    totalFetched: number;
  }> {
    const res = await axiosClient.post('/admin/itunes/import', payload);
    return res.data;
  },

  async sendNotification(payload: {
    targetUserId?: number | null;
    title: string;
    message: string;
    type?: 'SYSTEM' | 'EVENT' | 'MODERATION';
    linkUrl?: string;
  }): Promise<{ sentCount: number; message: string }> {
    const res = await axiosClient.post('/admin/notifications/send', payload);
    return res.data;
  },

  async getSupportTickets(): Promise<SupportTicketItem[]> {
    const res = await axiosClient.get<SupportTicketItem[]>('/admin/support');
    return res.data;
  },

  async replySupportTicket(id: number, payload: { status?: string; adminReply: string }): Promise<SupportTicketItem> {
    const res = await axiosClient.put<SupportTicketItem>(`/admin/support/${id}`, payload);
    return res.data;
  },
};
