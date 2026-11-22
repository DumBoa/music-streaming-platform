import { axiosClient } from './axiosClient';
import type { AuthResponse } from './authApi';
import type { LyricLine } from '@/data/mockMusicData';

export interface ApiTrack {
  id: number;
  title: string;
  artist: string;
  artistId: number;
  artistAvatarUrl?: string;
  album: string;
  albumId: number | null;
  coverUrl: string;
  audioUrl: string;
  duration: number;
  releaseYear?: number;
  releaseDate?: string;
  plays: number;
  likesCount: number;
  commentsCount: number;
  repostsCount?: number;
  genre: string;
  genreId?: number | null;
  mood?: string;
  moodId?: number | null;
  formatLabel?: string;
  bpm?: number;
  isInstrumental?: boolean;
  catalogCode?: string;
  credits?: string;
  lyrics?: LyricLine[];
  status?: string;
  uploadType?: string;
  similarityScore?: number;
  matchedTrackId?: number;
  matchedTrackTitle?: string;
  moderationNote?: string;
  hasFingerprint?: boolean;
  allowDownload?: boolean;
  demoToken?: string;
  isGoPlusOnly?: boolean;
  isPromoted?: boolean;
  monetizationEnabled?: boolean;
  masteringPreset?: string;
  distributionStatus?: string;
  distributionPlatforms?: string[];
  isrcCode?: string;
  splitPay?: { name: string; role: string; sharePercent: number }[];
  scheduledPublishAt?: string | null;
  quietMode?: boolean;
  createdAt?: string;
}

export interface ApiAlbum {
  id: number;
  title: string;
  artist: string;
  artistId: number;
  albumType?: string;
  coverUrl: string;
  releaseYear?: number;
  releaseDate?: string;
  trackCount: number;
  genre?: string;
  description?: string;
  isPublished?: boolean;
  tracks?: ApiTrack[];
}

export interface ApiArtist {
  id: number;
  name: string;
  username: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  monthlyListeners: number;
  followers: number;
  isVerified: boolean;
  socialLinks?: Record<string, string>;
  pinnedTrack?: ApiTrack | null;
  pinnedTracks?: ApiTrack[];
  albums?: ApiAlbum[];
  tracks?: ApiTrack[];
  isFollowing?: boolean;
  genres?: string[];
}

export interface ApiPlaylist {
  id: number;
  title: string;
  description?: string;
  coverUrl: string;
  accentColor?: string;
  curator: string;
  ownerId: number;
  trackCount: number;
  followerCount: number;
  isOfficial: boolean;
  isPublic: boolean;
  tracks?: ApiTrack[];
}

export interface ApiCategory {
  id: number;
  type: 'GENRE' | 'MOOD' | string;
  code: string;
  name: string;
  vietnameseName: string;
  description?: string;
  accentColor?: string;
  coverUrl?: string;
  iconName?: string;
}

export interface ApiBanner {
  id: number;
  title: string;
  subtitle?: string;
  imageUrl: string;
  targetUrl?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ApiComment {
  id: number;
  trackId: number;
  trackTitle?: string;
  userId: number;
  author: string;
  avatar: string;
  content: string;
  atSecond?: number | null;
  createdAt: string;
  canDelete: boolean;
}

export interface ApiNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  linkUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ApiTransaction {
  id: number;
  userId: number;
  username: string;
  orderCode: string;
  planName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
  paidAt?: string;
}

export interface HomeFeedResponse {
  banners: ApiBanner[];
  trendingTracks: ApiTrack[];
  newTracks: ApiTrack[];
  liveVnTracks: ApiTrack[];
  liveJamendoTracks: ApiTrack[];
  officialPlaylists: ApiPlaylist[];
  albums: ApiAlbum[];
  artists: ApiArtist[];
  categories: ApiCategory[];
  recentComments?: ApiComment[];
  recentHistoryTracks?: ApiTrack[];
  followingTracks?: ApiTrack[];
}

export interface SearchResponse {
  tracks: ApiTrack[];
  liveVnTracks: ApiTrack[];
  liveJamendoTracks: ApiTrack[];
  albums: ApiAlbum[];
  artists: ApiArtist[];
  categories: ApiCategory[];
}

export interface LibraryResponse {
  likedTrackIds: number[];
  likedTracks: ApiTrack[];
  repostedTrackIds?: number[];
  repostedTracks?: ApiTrack[];
  offlineTrackIds?: number[];
  offlineTracks?: ApiTrack[];
  playlists: ApiPlaylist[];
  savedAlbums: ApiAlbum[];
  savedPlaylists: ApiPlaylist[];
  followedArtists: ApiArtist[];
  historyTracks: ApiTrack[];
}

export const musicApi = {
  async getHome(params?: { mood?: string; refresh?: boolean }): Promise<HomeFeedResponse> {
    const res = await axiosClient.get<HomeFeedResponse>('/public/home', { params });
    return res.data;
  },

  async search(
    params: { q?: string; genreId?: number; moodId?: number; page?: number },
    signal?: AbortSignal
  ): Promise<SearchResponse> {
    const res = await axiosClient.get<SearchResponse>('/public/search', { params, signal });
    return res.data;
  },

  async ensureTrack(track: Partial<ApiTrack> & { title: string; audioUrl: string }): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>('/public/tracks/ensure', track);
    return res.data;
  },

  async getCategories(): Promise<ApiCategory[]> {
    const res = await axiosClient.get<ApiCategory[]>('/public/categories');
    return res.data;
  },

  async getTrack(id: number, demo?: string): Promise<ApiTrack> {
    const res = await axiosClient.get<ApiTrack>(`/public/tracks/${id}`, {
      params: demo ? { demo } : undefined,
    });
    return res.data;
  },

  async recordPlay(id: number, source?: string, region?: string): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>(`/public/tracks/${id}/play`, null, {
      params: {
        ...(source ? { source } : {}),
        ...(region ? { region } : {}),
      },
    });
    return res.data;
  },

  async getAlbum(id: number): Promise<ApiAlbum> {
    const res = await axiosClient.get<ApiAlbum>(`/public/albums/${id}`);
    return res.data;
  },

  async getArtist(id: number): Promise<ApiArtist> {
    const res = await axiosClient.get<ApiArtist>(`/public/artists/${id}`);
    return res.data;
  },

  async getPlaylist(id: number): Promise<ApiPlaylist> {
    const res = await axiosClient.get<ApiPlaylist>(`/public/playlists/${id}`);
    return res.data;
  },

  async getComments(trackId: number): Promise<ApiComment[]> {
    const res = await axiosClient.get<ApiComment[]>(`/public/tracks/${trackId}/comments`);
    return res.data;
  },

  // ─── Interactions (Require Auth) ───────────────────────────────────────────
  async toggleLike(trackId: number): Promise<{ liked: boolean; likesCount: number }> {
    const res = await axiosClient.post<{ liked: boolean; likesCount: number }>(`/tracks/${trackId}/like`);
    return res.data;
  },

  async toggleRepost(trackId: number): Promise<{ reposted: boolean; repostsCount: number }> {
    const res = await axiosClient.post<{ reposted: boolean; repostsCount: number }>(`/tracks/${trackId}/repost`);
    return res.data;
  },

  async toggleOffline(trackId: number): Promise<{ offlineSaved: boolean }> {
    const res = await axiosClient.post<{ offlineSaved: boolean }>(`/tracks/${trackId}/offline`);
    return res.data;
  },

  async toggleSaveCollection(type: 'ALBUM' | 'PLAYLIST', id: number): Promise<{ saved: boolean }> {
    const res = await axiosClient.post<{ saved: boolean }>(`/collections/${type}/${id}/save`);
    return res.data;
  },

  async toggleFollowArtist(artistId: number): Promise<{ following: boolean; followersCount: number }> {
    const res = await axiosClient.post<{ following: boolean; followersCount: number }>(`/artists/${artistId}/follow`);
    return res.data;
  },

  async getLibrary(): Promise<LibraryResponse> {
    const res = await axiosClient.get<LibraryResponse>('/library');
    return res.data;
  },

  async createPlaylist(payload: { title: string; description?: string; coverUrl?: string }): Promise<ApiPlaylist> {
    const res = await axiosClient.post<ApiPlaylist>('/playlists', payload);
    return res.data;
  },

  async updatePlaylist(id: number, payload: { title: string; description?: string; coverUrl?: string }): Promise<ApiPlaylist> {
    const res = await axiosClient.put<ApiPlaylist>(`/playlists/${id}`, payload);
    return res.data;
  },

  async deletePlaylist(id: number): Promise<void> {
    await axiosClient.delete(`/playlists/${id}`);
  },

  async addTrackToPlaylist(playlistId: number, trackId: number): Promise<ApiPlaylist> {
    const res = await axiosClient.post<ApiPlaylist>(`/playlists/${playlistId}/tracks`, { trackId });
    return res.data;
  },

  async removeTrackFromPlaylist(playlistId: number, trackId: number): Promise<ApiPlaylist> {
    const res = await axiosClient.delete<ApiPlaylist>(`/playlists/${playlistId}/tracks/${trackId}`);
    return res.data;
  },

  async reorderPlaylist(playlistId: number, trackIds: number[]): Promise<ApiPlaylist> {
    const res = await axiosClient.put<ApiPlaylist>(`/playlists/${playlistId}/reorder`, { trackIds });
    return res.data;
  },

  async addComment(trackId: number, content: string, atSecond?: number | null): Promise<ApiComment> {
    const payload = atSecond !== undefined && atSecond !== null ? { content, atSecond } : { content };
    const res = await axiosClient.post<ApiComment>(`/tracks/${trackId}/comments`, payload);
    return res.data;
  },

  async deleteComment(commentId: number): Promise<void> {
    await axiosClient.delete(`/comments/${commentId}`);
  },

  async submitReport(payload: { trackId: number; reason: string; evidenceNote?: string }): Promise<void> {
    await axiosClient.post('/reports', payload);
  },

  // ─── Notifications & Subscriptions ─────────────────────────────────────────
  async getNotifications(): Promise<ApiNotification[]> {
    const res = await axiosClient.get<ApiNotification[]>('/notifications');
    return res.data;
  },

  async markAllNotificationsRead(): Promise<void> {
    await axiosClient.put('/notifications/read-all');
  },

  async getMySubscription(): Promise<{
    role: string;
    subscriptionTier: string;
    isGoPlus?: boolean;
    isArtistPro?: boolean;
    subscriptionExpiresAt?: string;
    autoRenew: boolean;
    transactions: ApiTransaction[];
  }> {
    const res = await axiosClient.get('/subscriptions/me');
    return res.data;
  },

  async upgradeSubscription(planName = 'ARTIST_PRO_MONTHLY', paymentMethod = 'VIETQR'): Promise<{
    auth: AuthResponse;
    transaction: ApiTransaction;
    subscriptionTier: string;
    subscriptionExpiresAt?: string;
    autoRenew: boolean;
  }> {
    const res = await axiosClient.post('/subscriptions/upgrade', { planName, paymentMethod });
    return res.data;
  },

  async cancelAutoRenew(): Promise<{ autoRenew: boolean; message: string }> {
    const res = await axiosClient.post('/subscriptions/cancel');
    return res.data;
  },
};
