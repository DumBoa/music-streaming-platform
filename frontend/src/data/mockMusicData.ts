export interface LyricLine {
  time: number; // in seconds
  text: string;
}

export interface Song {
  id: number;
  title: string;
  artist: string;
  artistId: number;
  album: string;
  albumId: number;
  coverUrl: string;
  audioUrl: string;
  duration: number; // seconds
  releaseYear: number;
  releaseDate?: string;
  plays: number;
  weeklyPlays?: number;
  genre: string;
  mood: string;
  isNew?: boolean;
  isTrending?: boolean;
  isJamendoCc?: boolean;
  lyrics?: LyricLine[];
  format?: 'vinyl' | 'cassette' | 'flac' | 'dsd';
  formatLabel?: string;
  bpm?: number;
  isInstrumental?: boolean;
  recordingDecade?: '1960s' | '1970s' | '1980s' | '1990s' | 'Contemporary';
  catalogCode?: string;
  isGoPlusOnly?: boolean;
  isPromoted?: boolean;
  monetizationEnabled?: boolean;
  masteringPreset?: string;
  quietMode?: boolean;
}

export interface Album {
  id: number;
  title: string;
  artist: string;
  artistId: number;
  coverUrl: string;
  releaseYear: number;
  releaseDate?: string;
  trackCount: number;
  genre: string;
  description: string;
  isFresh?: boolean;
  tracks?: Song[];
}

export interface Artist {
  id: number;
  name: string;
  avatarUrl: string;
  bannerUrl: string;
  bio: string;
  monthlyListeners: number;
  followers: number;
  genres: string[];
  isVerified: boolean;
  trendingRank?: number;
}

export interface Genre {
  id: string;
  name: string;
  vietnameseName: string;
  description: string;
  accentColor: string;
  bgGradient: string;
  coverUrl: string;
  trackCount: number;
}

export interface Mood {
  id: string;
  name: string;
  vietnameseName: string;
  description: string;
  accentColor: string;
  iconName: string;
}

export interface Playlist {
  id: number;
  title: string;
  description: string;
  coverUrl: string;
  curator: string;
  trackCount: number;
  followerCount: number;
  isOfficial: boolean;
  songIds: number[];
}
