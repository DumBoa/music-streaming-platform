import { axiosClient } from './axiosClient';
import type { ApiAlbum, ApiCategory, ApiComment, ApiPlaylist, ApiTrack, ApiArtist } from './musicApi';
import type { UserProfileResponse, UpdateProfilePayload } from './authApi';

export interface ModerationReportItem {
  id: number;
  reporterId: number;
  reporterUsername: string;
  trackId: number | null;
  trackTitle: string | null;
  trackStatus: string | null;
  artistId: number | null;
  artistName: string | null;
  reason: string;
  evidenceNote?: string;
  status: string;
  artistAppealNote?: string;
  adminUsername?: string;
  adminActionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicketItem {
  id: number;
  userId: number;
  username: string;
  userTier?: string;
  subject: string;
  category: string;
  message: string;
  priority: string;
  status: string;
  adminReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudioDashboardResponse {
  stats: {
    plays: number;
    likes: number;
    reposts?: number;
    estimatedRevenueVnd?: number;
    monetizedTracksCount?: number;
    promotedTracksCount?: number;
    distributedTracksCount?: number;
    masteredTracksCount?: number;
    scheduledTracksCount?: number;
    quietTracksCount?: number;
    comments: number;
    trackCount: number;
    totalFollowers: number;
    followingCount?: number;
    monthlyListeners: number;
    usedSeconds?: number;
    maxSeconds?: number;
    isUnlimited?: boolean;
    usedHours: number;
    maxHours: number;
    pinnedTrackId?: number | null;
    pinnedTrackIds?: number[];
  };
  tracks: ApiTrack[];
  albums: ApiAlbum[];
  playlists?: ApiPlaylist[];
  likedTracks?: ApiTrack[];
  repostedTracks?: ApiTrack[];
  followingArtists?: ApiArtist[];
  comments: ApiComment[];
  reports: ModerationReportItem[];
  supportTickets?: SupportTicketItem[];
  topListeners?: { userId: number; name: string; avatar: string; interactions: number }[];
  insights?: {
    dailySeries: { date: string; plays: number; likes: number; reposts: number }[];
    trafficSources: { source: string; count?: number; percent: number }[];
    topLocations: { region: string; count?: number; percent: number }[];
  };
  categories: ApiCategory[];
  profile: UserProfileResponse;
}

export interface TrackInsightsResponse {
  track: ApiTrack;
  plays: number;
  likes: number;
  reposts: number;
  commentsCount: number;
  engagementRate: number;
  estimatedRevenueVnd: number;
  dailySeries: { date: string; plays: number; likes: number; reposts: number }[];
  comments: ApiComment[];
  splitBreakdown: { name: string; role: string; sharePercent: number; earnedVnd: number }[];
  topFans: { userId: number; name: string; avatar: string; action: string; count: number }[];
  trafficSources: { source: string; percent: number }[];
  topLocations: { city: string; percent: number }[];
}

export const studioApi = {
  async getDashboard(): Promise<StudioDashboardResponse> {
    const res = await axiosClient.get<StudioDashboardResponse>('/studio/dashboard');
    return res.data;
  },

  async createTrack(payload: {
    title: string;
    audioUrl: string;
    coverUrl?: string;
    duration?: number;
    genreId?: number | null;
    moodId?: number | null;
    albumId?: number | null;
    formatLabel?: string;
    bpm?: number;
    credits?: string;
    lyricsText?: string;
    isPublic?: boolean;
    allowDownload?: boolean;
    uploadType?: string;
    isGoPlusOnly?: boolean;
    isPromoted?: boolean;
    monetizationEnabled?: boolean;
    masteringPreset?: string;
    quietMode?: boolean;
    scheduledPublishAt?: string | null;
  }): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>('/studio/tracks', payload);
    return res.data;
  },

  async updateTrack(id: number, payload: Record<string, unknown>): Promise<ApiTrack> {
    const res = await axiosClient.put<ApiTrack>(`/studio/tracks/${id}`, payload);
    return res.data;
  },

  async toggleTrackVisibility(id: number): Promise<ApiTrack> {
    const res = await axiosClient.patch<ApiTrack>(`/studio/tracks/${id}/visibility`);
    return res.data;
  },

  async deleteTrack(id: number): Promise<void> {
    await axiosClient.delete(`/studio/tracks/${id}`);
  },

  async pinTrack(id: number): Promise<{ pinnedTrackId: number | null; pinnedTrackIds?: number[]; message: string }> {
    const res = await axiosClient.post<{ pinnedTrackId: number | null; pinnedTrackIds?: number[]; message: string }>(`/studio/tracks/${id}/pin`);
    return res.data;
  },

  async togglePromote(id: number): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>(`/studio/tracks/${id}/promote`);
    return res.data;
  },

  async toggleMonetize(id: number): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>(`/studio/tracks/${id}/monetize`);
    return res.data;
  },

  async applyMastering(id: number, preset: string): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>(`/studio/tracks/${id}/mastering`, { preset });
    return res.data;
  },

  async distributeTrack(id: number, platforms: string[]): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>(`/studio/tracks/${id}/distribute`, { platforms });
    return res.data;
  },

  async updateSplits(id: number, splits: { name: string; role: string; sharePercent: number }[]): Promise<ApiTrack> {
    const res = await axiosClient.put<ApiTrack>(`/studio/tracks/${id}/splits`, { splits });
    return res.data;
  },

  async toggleQuietMode(id: number): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>(`/studio/tracks/${id}/quiet-mode`);
    return res.data;
  },

  async toggleGoPlusOnly(id: number): Promise<ApiTrack> {
    const res = await axiosClient.post<ApiTrack>(`/studio/tracks/${id}/go-plus`);
    return res.data;
  },

  async getSupportTickets(): Promise<SupportTicketItem[]> {
    const res = await axiosClient.get<SupportTicketItem[]>('/studio/support');
    return res.data;
  },

  async createSupportTicket(payload: { subject: string; category: string; message: string }): Promise<SupportTicketItem> {
    const res = await axiosClient.post<SupportTicketItem>('/studio/support', payload);
    return res.data;
  },

  async getTrackInsights(trackId: number, days = 14): Promise<TrackInsightsResponse> {
    const res = await axiosClient.get<TrackInsightsResponse>(`/studio/tracks/${trackId}/insights`, {
      params: { days },
    });
    return res.data;
  },

  async bulkTrackAction(payload: {
    action: 'PUBLISH' | 'HIDE' | 'DELETE' | 'ASSIGN_ALBUM';
    trackIds: number[];
    albumId?: number | null;
  }): Promise<{ affected: number; action: string }> {
    const res = await axiosClient.put<{ affected: number; action: string }>('/studio/tracks/bulk', payload);
    return res.data;
  },

  async createAlbum(payload: {
    title: string;
    albumType?: string;
    coverUrl?: string;
    genre?: string;
    description?: string;
    trackIds?: number[];
  }): Promise<ApiAlbum> {
    const res = await axiosClient.post<ApiAlbum>('/studio/albums', payload);
    return res.data;
  },

  async updateAlbum(
    id: number,
    payload: {
      title?: string;
      albumType?: string;
      coverUrl?: string;
      genre?: string;
      description?: string;
      isPublished?: boolean;
      trackIds?: number[];
    }
  ): Promise<ApiAlbum> {
    const res = await axiosClient.put<ApiAlbum>(`/studio/albums/${id}`, payload);
    return res.data;
  },

  async deleteAlbum(id: number): Promise<void> {
    await axiosClient.delete(`/studio/albums/${id}`);
  },

  async updateArtistProfile(payload: UpdateProfilePayload): Promise<UserProfileResponse> {
    const res = await axiosClient.put<UserProfileResponse>('/studio/profile', payload);
    return res.data;
  },

  async submitAppeal(reportId: number, appealNote: string): Promise<ModerationReportItem> {
    const res = await axiosClient.post<ModerationReportItem>(`/studio/reports/${reportId}/appeal`, { appealNote });
    return res.data;
  },
};
