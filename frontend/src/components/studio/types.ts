export interface StudioTrack {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  duration: string; // e.g. "3:45"
  durationSeconds: number;
  uploadDate: string; // e.g. "Apr 4, 2026"
  isPublic: boolean;
  format: 'flac' | 'wav' | 'mp3' | 'aac';
  audioQuality: string; // "24-bit / 96kHz"
  plays: number;
  likes: number;
  commentsCount: number;
  reposts: number;
  downloads: number;
  genre: string;
  tags: string[];
  audioUrl?: string;
  status?: string;
  albumId?: number | null;
  genreId?: number | null;
  moodId?: number | null;
  credits?: string;
  lyricsText?: string;
  uploadType?: string;
  similarityScore?: number;
  matchedTrackTitle?: string;
  moderationNote?: string;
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
}

export interface StudioStats {
  plays: number;
  reposts: number;
  downloads: number;
  likes: number;
  comments: number;
  totalFollowers: number;
  newFollowersMonth: number;
  usedHours: number;
  maxHours: number;
  estimatedRevenueVnd?: number;
  monetizedTracksCount?: number;
  promotedTracksCount?: number;
  distributedTracksCount?: number;
  masteredTracksCount?: number;
  scheduledTracksCount?: number;
  quietTracksCount?: number;
}

export interface StudioComment {
  id: string;
  trackId: string;
  trackTitle: string;
  userName: string;
  userAvatar: string;
  timestamp: string; // "2 giờ trước"
  trackTime: string; // "01:24"
  content: string;
  likesCount: number;
}

export interface GeographicMetric {
  country: string;
  code: string;
  flag: string;
  listeners: number;
  percentage: number;
}

export interface TrafficSource {
  source: string;
  channel: string;
  shares: number;
  percentage: number;
}
