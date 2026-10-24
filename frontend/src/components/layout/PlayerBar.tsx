import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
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
  Heart
} from 'lucide-react';
import { usePlayerStore } from '../../store/usePlayerStore';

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
    toggleQueue,
    toggleLyrics,
    toggleLikeSong,
  } = usePlayerStore();

  const [isHoveringSeek, setIsHoveringSeek] = useState(false);

  if (!currentSong) return null;

  const isLiked = likedSongIds.includes(currentSong.id);
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    seekTo(newTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
  };

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-[#0D0D0D] px-4 md:px-8 py-2.5 shadow-[0_-4px_0px_#0D0D0D] select-none transition-all">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        
        {/* ─── 1. Left: Current Track Info & Like Action ───────────────────────── */}
        <div className="flex items-center gap-3 min-w-0 w-[240px] sm:w-[280px] lg:w-[320px]">
          {/* Cover Art in sharp square border */}
          <div className="relative group flex-shrink-0">
            <div className={`w-12 h-12 border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] relative overflow-hidden bg-[#0D0D0D] ${isPlaying ? 'ring-2 ring-[#FF3700]' : ''}`}>
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Spinning disc indicator */}
            {isPlaying && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF3700] border border-[#0D0D0D] animate-spin-slow flex items-center justify-center">
                <span className="w-1 h-1 bg-white" />
              </div>
            )}
          </div>

          {/* Title & Artist */}
          <div className="min-w-0 flex-1">
            <NavLink
              to={`/track/${currentSong.id}`}
              className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] truncate block hover:text-[#FF3700] transition-colors leading-tight"
            >
              {currentSong.title}
            </NavLink>
            <div className="flex items-center gap-1.5 mt-0.5">
              <NavLink
                to={`/artist/${currentSong.artistId}`}
                className="font-mono text-[11px] text-[#525049] truncate hover:text-[#0D0D0D] transition-colors"
              >
                {currentSong.artist}
              </NavLink>
              <span className="text-[#828075] text-[10px]">•</span>
              <span className="hidden sm:inline-block neo-badge text-[8.5px] py-0 px-1 border-[#0D0D0D]">
                {currentSong.genre}
              </span>
            </div>
          </div>

          {/* Like Heart Button */}
          <button
            onClick={() => toggleLikeSong(currentSong.id)}
            className={`p-1.5 border border-[#0D0D0D] transition-all duration-120 flex-shrink-0 shadow-[1px_1px_0px_#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
              isLiked ? 'bg-[#FF3700] text-[#0D0D0D]' : 'bg-white text-[#0D0D0D] hover:bg-[#F4F3EE]'
            }`}
            title={isLiked ? 'Bỏ thích bản thu' : 'Lưu vào bài hát yêu thích'}
          >
            <Heart className={`w-3.5 h-3.5 transition-transform duration-120 ${isLiked ? 'fill-current scale-110 active:scale-90' : 'active:scale-90'}`} />
          </button>
        </div>

        {/* ─── 2. Center: Audio Controls & Progress Bar ────────────────────────── */}
        <div className="flex-1 max-w-[580px] flex flex-col items-center gap-1.5">
          {/* Playback Buttons Cluster */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Shuffle */}
            <button
              onClick={toggleShuffle}
              className={`p-1.5 border border-[#0D0D0D] text-xs font-mono transition-all duration-120 shadow-[1px_1px_0px_#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                isShuffle ? 'bg-[#FF3700] text-[#0D0D0D] font-bold' : 'bg-white text-[#0D0D0D] hover:bg-[#F4F3EE]'
              }`}
              title="Phát ngẫu nhiên"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>

            {/* Prev Track */}
            <button
              onClick={prevSong}
              className="p-1.5 border border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white transition-all duration-120 shadow-[1px_1px_0px_#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              title="Bản thu trước"
            >
              <SkipBack className="w-3.5 h-3.5 fill-current" />
            </button>

            {/* Main Play / Pause Button with mechanical hover lift & tactile click */}
            <button
              onClick={togglePlay}
              className="w-10 h-10 bg-[#0D0D0D] text-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#FF3700] hover:bg-[#FF3700] hover:text-[#0D0D0D] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#0D0D0D] flex items-center justify-center transition-all duration-140 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current transition-transform duration-100" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5 transition-transform duration-100" />
              )}
            </button>

            {/* Next Track */}
            <button
              onClick={nextSong}
              className="p-1.5 border border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-[#0D0D0D] hover:text-white transition-all duration-120 shadow-[1px_1px_0px_#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              title="Bản thu kế tiếp"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>

            {/* Repeat Mode */}
            <button
              onClick={toggleRepeat}
              className={`p-1.5 border border-[#0D0D0D] text-xs font-mono transition-all duration-120 shadow-[1px_1px_0px_#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
                repeatMode !== 'off' ? 'bg-[#FF3700] text-[#0D0D0D] font-bold' : 'bg-white text-[#0D0D0D] hover:bg-[#F4F3EE]'
              }`}
              title={`Lặp lại: ${repeatMode === 'off' ? 'Tắt' : repeatMode === 'all' ? 'Lặp danh sách' : 'Lặp 1 bản'}`}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="w-3.5 h-3.5 stroke-[2.5]" />
              ) : (
                <Repeat className="w-3.5 h-3.5 stroke-[2.5]" />
              )}
            </button>
          </div>

          {/* Precision Seekbar with Timestamps */}
          <div
            className="w-full flex items-center gap-2.5 text-[11px] font-mono font-bold text-[#0D0D0D]"
            onMouseEnter={() => setIsHoveringSeek(true)}
            onMouseLeave={() => setIsHoveringSeek(false)}
          >
            <span className="w-8 text-right tabular-nums">{formatTime(currentTime)}</span>

            <div className="relative flex-1 flex items-center group py-1 cursor-pointer">
              {/* Neo-brutalist solid rail */}
              <div className="w-full h-2 bg-[#EBE9E1] border border-[#0D0D0D] relative overflow-hidden">
                {/* Active Progress fill with smooth linear playback tracking */}
                <div
                  className="h-full bg-[#0D0D0D] group-hover:bg-[#FF3700] transition-[width,background-color] duration-150 ease-linear"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Range Input over track */}
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeekChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />

              {/* Square Thumb marker on hover */}
              <div
                className={`w-3.5 h-3.5 bg-[#FF3700] border border-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] pointer-events-none absolute -translate-x-1/2 transition-all duration-140 ease-out z-20 ${
                  isHoveringSeek ? 'opacity-100 scale-125' : 'opacity-0 scale-95'
                }`}
                style={{ left: `${progressPercent}%` }}
              />
            </div>

            <span className="w-8 tabular-nums text-[#525049]">{formatTime(duration)}</span>
          </div>
        </div>

        {/* ─── 3. Right: Lyrics, Queue Drawer, Volume & Soundwave ─────────────── */}
        <div className="flex items-center justify-end gap-2 sm:gap-3 min-w-0 w-[240px] sm:w-[280px] lg:w-[320px]">
          
          {/* Synced Lyrics Button */}
          <button
            onClick={toggleLyrics}
            className={`p-2 border-2 border-[#0D0D0D] transition-all duration-120 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none relative ${
              isLyricsOpen
                ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
                : 'bg-white text-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] hover:bg-[#FF3700]'
            }`}
            title="Lời bài hát thời gian thực (Synced Lyrics)"
          >
            <Mic2 className="w-4 h-4 stroke-[2.2]" />
          </button>

          {/* Queue Drawer Button */}
          <button
            onClick={toggleQueue}
            className={`p-2 border-2 border-[#0D0D0D] transition-all duration-120 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none relative ${
              isQueueOpen
                ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
                : 'bg-white text-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] hover:bg-[#FF3700]'
            }`}
            title="Danh sách chờ (Queue)"
          >
            <ListMusic className="w-4 h-4 stroke-[2.2]" />
            {queue.length > 0 && (
              <span className="absolute -top-2 -right-2 px-1 py-0.2 bg-[#FF3700] text-[#0D0D0D] text-[9px] font-mono font-bold border border-[#0D0D0D] animate-pulse">
                {queue.length}
              </span>
            )}
          </button>

          {/* Volume Control */}
          <div className="hidden sm:flex items-center gap-1.5 group">
            <button
              onClick={toggleMute}
              className="p-1 text-[#0D0D0D] hover:text-[#FF3700] active:scale-90 transition-all duration-120"
              title={isMuted ? 'Bật âm thanh' : 'Tắt tiếng'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-600 stroke-[2.2]" />
              ) : volume < 0.5 ? (
                <Volume1 className="w-4 h-4 stroke-[2.2]" />
              ) : (
                <Volume2 className="w-4 h-4 stroke-[2.2]" />
              )}
            </button>

            <div className="w-16 lg:w-20 relative flex items-center py-1">
              <div className="w-full h-2 bg-[#EBE9E1] border border-[#0D0D0D] relative overflow-hidden">
                <div
                  className="h-full bg-[#0D0D0D] group-hover:bg-[#FF3700] transition-[width,background-color] duration-100 ease-out"
                  style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
                />
              </div>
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

          {/* Equalizer Graphic Bars */}
          <div className="hidden lg:flex items-end gap-0.5 h-4 ml-1 px-1 border-l border-[#D5D3C8]">
            <span className={`w-1 bg-[#FF3700] ${isPlaying ? 'animate-equalizer-1' : 'h-1'}`} />
            <span className={`w-1 bg-[#FF3700] ${isPlaying ? 'animate-equalizer-2' : 'h-2'}`} />
            <span className={`w-1 bg-[#FF3700] ${isPlaying ? 'animate-equalizer-3' : 'h-3'}`} />
            <span className={`w-1 bg-[#FF3700] ${isPlaying ? 'animate-equalizer-4' : 'h-1.5'}`} />
          </div>

        </div>

      </div>
    </footer>
  );
};
