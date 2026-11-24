import { type Song } from '../data/mockMusicData';
import { type ApiTrack } from '../api/musicApi';

export const formatTime = (seconds: number): string => {
  if (!seconds || isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

export const toSong = (t: ApiTrack): Song => ({
  id: t.id,
  title: t.title,
  artist: t.artist,
  artistId: t.artistId,
  album: t.album || 'Single',
  albumId: t.albumId || 0,
  coverUrl: t.coverUrl,
  audioUrl: t.audioUrl,
  duration: t.duration,
  releaseYear: t.releaseYear || 2025,
  releaseDate: t.releaseDate,
  plays: t.plays,
  genre: t.genre || 'Independent',
  mood: t.mood || '',
  lyrics: t.lyrics,
  formatLabel: t.formatLabel,
  bpm: t.bpm,
  isInstrumental: t.isInstrumental,
  catalogCode: t.catalogCode,
  isGoPlusOnly: t.isGoPlusOnly,
  isPromoted: t.isPromoted,
  monetizationEnabled: t.monetizationEnabled,
  masteringPreset: t.masteringPreset,
  quietMode: t.quietMode,
});
