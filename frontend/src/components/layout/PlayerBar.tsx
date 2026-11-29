import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { musicApi } from '../../api/musicApi';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Volume1,
  ListMusic,
  Mic2,
  Heart,
  FolderPlus,
  Disc3,
  Download,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useAuthStore, hasGoPlus } from '../../store/useAuthStore';
import { AddToPlaylistModal } from '../player/AddToPlaylistModal';

const formatTime = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

export const PlayerBar: React.FC = () => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    audioQuality,
    djModeOpen,
    playbackRate,
    djLoopA,
    djLoopB,
    isQueueOpen,
    isLyricsOpen,
    likedSongIds,
    queue,
    togglePlay,
    nextSong,
    prevSong,
    seekTo,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    setAudioQuality,
    toggleDjMode,
    setPlaybackRate,
    setDjLoopPoint,
    exportDjCueXml,
    toggleQueue,
    toggleLyrics,
    toggleLikeSong,
    audioError,
  } = usePlayerStore();

  const { user } = useAuthStore();
  const isGoPlus = hasGoPlus(user);
  const navigate = useNavigate();
  const [isHoveringSeek, setIsHoveringSeek] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  if (!currentSong) return null;

  const isLiked = likedSongIds.includes(currentSong.id);
  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    seekTo(parseFloat(e.target.value));
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };

  return (
    <div className="fixed bottom-14 lg:bottom-3 left-2.5 right-2.5 lg:left-4 lg:right-4 z-50 pointer-events-none select-none">
      <footer className="pointer-events-auto max-w-[1600px] mx-auto rounded-lg glass-panel border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.5)] px-3 sm:px-5 py-2.5">
        <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-2 sm:gap-4">
          {/* ─── 1. Left: Current Track Info ──────────────────────────────── */}
          <div className="flex items-center gap-3 min-w-0 flex-1 md:flex-initial md:w-[250px] lg:w-[290px]">
            <div className="w-11 h-11 rounded-md overflow-hidden bg-[var(--canvas-subtle)] flex-shrink-0 shadow-sm ring-1 ring-white/10">
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <button
                onClick={async () => {
                  if (currentSong.id > 0) {
                    navigate(`/track/${currentSong.id}`);
                    return;
                  }
                  try {
                    const saved = await musicApi.ensureTrack(currentSong);
                    navigate(`/track/${saved.id}`);
                  } catch {
                    // ignore
                  }
                }}
                className="font-display font-semibold text-sm text-[var(--ink)] truncate block hover:text-[#FF6B4A] transition-colors leading-tight text-left w-full cursor-pointer"
              >
                {currentSong.title}
              </button>
              <div className="flex items-center gap-1.5 mt-0.5">
                {currentSong.artistId > 0 ? (
                  <NavLink
                    to={`/artist/${currentSong.artistId}`}
                    className="text-xs text-[var(--ink-muted)] truncate hover:text-[var(--ink)] transition-colors"
                  >
                    {currentSong.artist}
                  </NavLink>
                ) : (
                  <span className="text-xs text-[var(--ink-muted)] truncate">
                    {currentSong.artist}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => toggleLikeSong(currentSong.id)}
              className={`p-1.5 rounded-md transition-all flex-shrink-0 cursor-pointer ${
                isLiked
                  ? 'text-[#FF5733] bg-[#FF5733]/15'
                  : 'text-[var(--ink-muted)] hover:text-[#FF6B4A]'
              }`}
              title={isLiked ? 'Bỏ thích' : 'Yêu thích'}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={() => setShowPlaylistModal(true)}
              className="hidden sm:inline-flex p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors flex-shrink-0 cursor-pointer"
              title="Thêm vào Playlist"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
          </div>

          {/* ─── 2. Center: Controls + Straight Line Seekbar ──────────────── */}
          <div className="w-full md:w-auto md:flex-1 md:max-w-[600px] order-3 md:order-2 flex flex-col items-center gap-1.5">
            {audioError && (
              <span className="text-[11px] font-medium text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-md">
                {audioError}
              </span>
            )}

            {/* Playback Cluster */}
            <div className="flex items-center gap-2 sm:gap-3.5">
              <button
                onClick={toggleShuffle}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  isShuffle ? 'text-[#FF5733] bg-[#FF5733]/12' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                title="Phát ngẫu nhiên"
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={prevSong}
                className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                title="Bài trước"
              >
                <SkipBack className="w-4 h-4 fill-current" />
              </button>

              {/* Solid Coral Play/Pause Button (No Gradient, Light Rounding) */}
              <button
                onClick={togglePlay}
                className="w-10 h-9 rounded-md bg-[#FF5733] hover:bg-[#E64522] text-white shadow-md shadow-[#FF5733]/25 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>

              <button
                onClick={nextSong}
                className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                title="Bài kế tiếp"
              >
                <SkipForward className="w-4 h-4 fill-current" />
              </button>

              <button
                onClick={toggleRepeat}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  repeatMode !== 'off' ? 'text-[#FF5733] bg-[#FF5733]/12' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
                title={`Lặp lại: ${repeatMode === 'off' ? 'Tắt' : repeatMode === 'all' ? 'Danh sách' : '1 bài'}`}
              >
                {repeatMode === 'one' ? <Repeat1 className="w-3.5 h-3.5" /> : <Repeat className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Clean Straight-Line Seekbar */}
            <div
              className="w-full flex items-center gap-2.5 text-[11px] font-mono text-[var(--ink-subtle)]"
              onMouseEnter={() => setIsHoveringSeek(true)}
              onMouseLeave={() => setIsHoveringSeek(false)}
            >
              <span className="w-9 text-right tabular-nums">{formatTime(currentTime)}</span>

              <div className="relative flex-1 flex items-center py-1.5 cursor-pointer group">
                <div className="w-full h-1.5 rounded-full bg-black/15 dark:bg-white/15 relative overflow-hidden">
                  <div
                    className="h-full bg-[#FF5733] transition-[width] duration-150 ease-linear"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeekChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />

                <div
                  className={`w-3 h-3 rounded-full bg-white shadow ring-2 ring-[#FF5733] pointer-events-none absolute -translate-x-1/2 transition-all duration-150 z-20 ${
                    isHoveringSeek ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                  }`}
                  style={{ left: `${progressPercent}%` }}
                />
              </div>

              <span className="w-9 tabular-nums">{formatTime(duration)}</span>
            </div>
          </div>

          {/* ─── 3. Right: Volume, Quality, DJ, Lyrics, Queue ────────────── */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2 min-w-0 flex-shrink-0 order-2 md:order-3">
            {/* Volume Slider */}
            <div className="hidden md:flex items-center gap-1.5 mr-1">
              <button
                onClick={toggleMute}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                title={isMuted ? 'Bật âm thanh' : 'Tắt tiếng'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>

              <div className="w-16 lg:w-20 relative flex items-center py-1.5">
                <div className="w-full h-1 rounded-full bg-black/15 dark:bg-white/15 relative overflow-hidden">
                  <div
                    className="h-full bg-[#FF5733]"
                    style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
                  />
                </div>
                <div
                  className="w-2.5 h-2.5 rounded-full bg-white shadow pointer-events-none absolute -translate-x-1/2"
                  style={{ left: `${(isMuted ? 0 : volume) * 100}%` }}
                />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>

            {/* High Quality Switcher (Go+) */}
            <button
              onClick={() => {
                if (!isGoPlus) {
                  navigate('/subscription');
                  return;
                }
                setAudioQuality(audioQuality === 'HIRES_FLAC' ? 'STANDARD_128' : 'HIRES_FLAC');
              }}
              className={`hidden xl:inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold uppercase border transition-all cursor-pointer ${
                isGoPlus && audioQuality === 'HIRES_FLAC'
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  : 'bg-white/[0.05] border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
              title={isGoPlus ? 'Chuyển đổi 128kbps / Hi-Res FLAC' : 'Nâng cấp Go+ để mở khóa Hi-Res Lossless'}
            >
              <Sparkles className="w-3 h-3" />
              <span>{isGoPlus && audioQuality === 'HIRES_FLAC' ? 'HQ' : '128K'}</span>
            </button>

            {/* DJ Deck Button */}
            <button
              onClick={() => {
                if (!isGoPlus) {
                  navigate('/subscription');
                  return;
                }
                toggleDjMode();
              }}
              className={`hidden lg:inline-flex px-2 py-1 rounded-md text-[11px] font-semibold items-center gap-1 border transition-all cursor-pointer ${
                djModeOpen
                  ? 'bg-[#FF5733] text-white border-[#FF5733]'
                  : 'bg-white/[0.05] border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
              title={isGoPlus ? 'Mở DJ Deck' : 'DJ Integration dành cho Sonora Go+'}
            >
              <Disc3 className="w-3.5 h-3.5" />
              <span>DJ</span>
            </button>

            {/* Fullscreen Synced Lyrics */}
            <button
              onClick={toggleLyrics}
              className={`p-2 rounded-md transition-all cursor-pointer ${
                isLyricsOpen
                  ? 'bg-[#FF5733]/20 text-[#FF5733]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-white/[0.06]'
              }`}
              title="Lời bài hát toàn màn hình"
            >
              <Mic2 className="w-4 h-4" />
            </button>

            {/* Docked Lyrics & Queue Drawer */}
            <button
              onClick={toggleQueue}
              className={`p-2 rounded-md transition-all relative cursor-pointer ${
                isQueueOpen
                  ? 'bg-[#FF5733]/20 text-[#FF5733]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-white/[0.06]'
              }`}
              title="Mở Lyrics & Queue Drawer"
            >
              <ListMusic className="w-4 h-4" />
              {queue.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-3.5 px-1 rounded bg-[#FF5733] text-white text-[9px] font-bold flex items-center justify-center">
                  {queue.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* DJ Integration Deck Popover (Go+) */}
        {djModeOpen && isGoPlus && (
          <div className="mt-2.5 pt-2.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] font-semibold text-[11px]">
                Go+ DJ Deck
              </span>
              <span className="font-mono text-[var(--ink-muted)]">
                BPM: <strong className="text-[var(--ink)]">{Math.round((currentSong.bpm || 120) * playbackRate)}</strong> ({playbackRate.toFixed(2)}x)
              </span>
              <input
                type="range"
                min="0.8"
                max="1.25"
                step="0.01"
                value={playbackRate}
                onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                className="w-28 accent-[#FF5733] cursor-pointer"
                title="Pitch / Tempo Fader"
              />
              <button
                onClick={() => setPlaybackRate(1.0)}
                className="px-2.5 py-1 rounded-md bg-[var(--canvas-subtle)] hover:bg-[var(--canvas-hover)] border border-[var(--border-hairline)] cursor-pointer flex items-center gap-1 font-medium"
                title="Reset Tempo 1.00x"
              >
                <RotateCcw className="w-3 h-3" /> 1.0x
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {currentSong.masteringPreset && currentSong.masteringPreset !== 'NONE' && (
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 text-[10px] font-semibold">
                  AI Master: {currentSong.masteringPreset}
                </span>
              )}
              <button
                onClick={() => setDjLoopPoint('A')}
                className={`px-3 py-1 rounded-md font-semibold cursor-pointer border transition-colors ${
                  djLoopA !== null
                    ? 'bg-[#FF5733] text-white border-[#FF5733]'
                    : 'bg-[var(--canvas-subtle)] border-[var(--border-hairline)] text-[var(--ink)]'
                }`}
              >
                IN {djLoopA !== null ? `(${formatTime(djLoopA)})` : 'A'}
              </button>
              <button
                onClick={() => setDjLoopPoint('B')}
                className={`px-3 py-1 rounded-md font-semibold cursor-pointer border transition-colors ${
                  djLoopB !== null
                    ? 'bg-[#FF5733] text-white border-[#FF5733]'
                    : 'bg-[var(--canvas-subtle)] border-[var(--border-hairline)] text-[var(--ink)]'
                }`}
              >
                OUT {djLoopB !== null ? `(${formatTime(djLoopB)})` : 'B'}
              </button>
              {(djLoopA !== null || djLoopB !== null) && (
                <button
                  onClick={() => setDjLoopPoint('CLEAR')}
                  className="px-3 py-1 rounded-md bg-rose-500/15 text-rose-400 border border-rose-500/25 font-semibold cursor-pointer"
                >
                  Tắt Loop
                </button>
              )}
              <button
                onClick={exportDjCueXml}
                className="streaming-btn px-3 py-1 text-xs cursor-pointer"
                title="Xuất dữ liệu BPM & Cue Point cho Rekordbox / Serato DJ"
              >
                <Download className="w-3 h-3" />
                <span>Rekordbox XML</span>
              </button>
            </div>
          </div>
        )}

        <AddToPlaylistModal
          song={currentSong}
          isOpen={showPlaylistModal}
          onClose={() => setShowPlaylistModal(false)}
        />
      </footer>
    </div>
  );
};
