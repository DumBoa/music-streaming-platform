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
    <footer className="fixed bottom-0 left-0 right-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-md border-t border-[#DDD6C8] px-4 md:px-8 py-2.5 shadow-[0_-8px_24px_rgba(26,24,21,0.06)] select-none transition-all">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        
        {/* ─── 1. Left: Current Track Info & Like Action ───────────────────────── */}
        <div className="flex items-center gap-3.5 min-w-0 w-[240px] sm:w-[280px] lg:w-[320px]">
          {/* Cover Art with subtle vinyl rotation indicator */}
          <div className="relative group flex-shrink-0">
            <div className={`w-12 h-12 rounded-lg overflow-hidden border border-[#D8D1C3] shadow-sm relative ${isPlaying ? 'ring-2 ring-[#C25E38]/30' : ''}`}>
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Spinning disc edge effect */}
            {isPlaying && (
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#1A1815] border border-white animate-spin-slow flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-[#FAF7F0]" />
              </div>
            )}
          </div>

          {/* Title & Artist */}
          <div className="min-w-0 flex-1">
            <NavLink
              to={`/track/${currentSong.id}`}
              className="font-medium text-[13.5px] text-[#1A1815] truncate block hover:underline hover:text-[#C25E38] transition-colors"
            >
              {currentSong.title}
            </NavLink>
            <NavLink
              to={`/artist/${currentSong.artistId}`}
              className="text-[12px] text-[#7C766C] truncate block hover:underline hover:text-[#1A1815] transition-colors"
            >
              {currentSong.artist}
            </NavLink>
          </div>

          {/* Like Heart Button */}
          <button
            onClick={() => toggleLikeSong(currentSong.id)}
            className={`p-1.5 rounded-full hover:bg-[#EAE5DA] transition-all flex-shrink-0 ${
              isLiked ? 'text-[#C25E38]' : 'text-[#8C877D] hover:text-[#1A1815]'
            }`}
            title={isLiked ? 'Bỏ thích bài hát' : 'Thêm vào Bài hát yêu thích'}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current scale-110' : ''} transition-transform`} />
          </button>
        </div>

        {/* ─── 2. Center: Audio Controls & Progress Bar ────────────────────────── */}
        <div className="flex-1 max-w-[580px] flex flex-col items-center gap-1.5">
          {/* Playback Buttons Cluster */}
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Shuffle */}
            <button
              onClick={toggleShuffle}
              className={`p-1.5 rounded-full transition-colors relative ${
                isShuffle ? 'text-[#C25E38]' : 'text-[#8C877D] hover:text-[#1A1815]'
              }`}
              title="Phát ngẫu nhiên"
            >
              <Shuffle className="w-4 h-4" />
              {isShuffle && (
                <span className="w-1 h-1 rounded-full bg-[#C25E38] absolute bottom-0 left-1/2 -translate-x-1/2" />
              )}
            </button>

            {/* Prev Track */}
            <button
              onClick={prevSong}
              className="p-1.5 text-[#5A554C] hover:text-[#1A1815] transition-colors"
              title="Bài trước đó"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            {/* Main Play / Pause Button */}
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-[#1A1815] hover:bg-[#322F2A] text-[#F5F2EB] flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-[#1A1815]/30"
              title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current translate-x-0.5" />
              )}
            </button>

            {/* Next Track */}
            <button
              onClick={nextSong}
              className="p-1.5 text-[#5A554C] hover:text-[#1A1815] transition-colors"
              title="Bài kế tiếp"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            {/* Repeat Mode */}
            <button
              onClick={toggleRepeat}
              className={`p-1.5 rounded-full transition-colors relative ${
                repeatMode !== 'off' ? 'text-[#C25E38]' : 'text-[#8C877D] hover:text-[#1A1815]'
              }`}
              title={`Chế độ lặp: ${repeatMode === 'off' ? 'Tắt' : repeatMode === 'all' ? 'Lặp danh sách' : 'Lặp 1 bài'}`}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="w-4 h-4 text-[#C25E38]" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
              {repeatMode !== 'off' && (
                <span className="w-1 h-1 rounded-full bg-[#C25E38] absolute bottom-0 left-1/2 -translate-x-1/2" />
              )}
            </button>
          </div>

          {/* Seekbar with Timestamps */}
          <div
            className="w-full flex items-center gap-2.5 text-[11px] font-mono text-[#8C877D]"
            onMouseEnter={() => setIsHoveringSeek(true)}
            onMouseLeave={() => setIsHoveringSeek(false)}
          >
            <span className="w-8 text-right tabular-nums">{formatTime(currentTime)}</span>

            <div className="relative flex-1 flex items-center group py-1 cursor-pointer">
              {/* Background Track */}
              <div className="w-full h-1 bg-[#E0DACE] rounded-full overflow-hidden">
                {/* Active Progress */}
                <div
                  className="h-full bg-[#1A1815] group-hover:bg-[#C25E38] transition-colors rounded-full"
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
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              {/* Thumb marker on hover */}
              <div
                className={`w-2.5 h-2.5 rounded-full bg-[#1A1815] group-hover:bg-[#C25E38] shadow-sm pointer-events-none absolute -translate-x-1/2 transition-opacity ${
                  isHoveringSeek ? 'opacity-100 scale-110' : 'opacity-0'
                }`}
                style={{ left: `${progressPercent}%` }}
              />
            </div>

            <span className="w-8 tabular-nums">{formatTime(duration)}</span>
          </div>
        </div>

        {/* ─── 3. Right: Lyrics, Queue Drawer, Volume & Soundwave ─────────────── */}
        <div className="flex items-center justify-end gap-2 sm:gap-3 min-w-0 w-[240px] sm:w-[280px] lg:w-[320px]">
          
          {/* Realtime Synced Lyrics Overlay Button */}
          <button
            onClick={toggleLyrics}
            className={`p-2 rounded-full transition-all relative ${
              isLyricsOpen
                ? 'bg-[#1A1815] text-[#F5F2EB]'
                : 'text-[#655F54] hover:text-[#1A1815] hover:bg-[#EAE5DA]'
            }`}
            title="Lời bài hát thời gian thực (Karaoke View)"
          >
            <Mic2 className="w-4 h-4" />
          </button>

          {/* Queue Drawer Button */}
          <button
            onClick={toggleQueue}
            className={`p-2 rounded-full transition-all relative ${
              isQueueOpen
                ? 'bg-[#1A1815] text-[#F5F2EB]'
                : 'text-[#655F54] hover:text-[#1A1815] hover:bg-[#EAE5DA]'
            }`}
            title="Danh sách chờ (Queue)"
          >
            <ListMusic className="w-4 h-4" />
            {queue.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 px-1 py-0.2 bg-[#C25E38] text-white text-[9.5px] font-mono font-bold rounded-full min-w-[15px] text-center">
                {queue.length}
              </span>
            )}
          </button>

          {/* Volume Control */}
          <div className="hidden sm:flex items-center gap-1.5 group">
            <button
              onClick={toggleMute}
              className="p-1.5 text-[#655F54] hover:text-[#1A1815] transition-colors"
              title={isMuted ? 'Bật âm thanh' : 'Tắt tiếng'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-700" />
              ) : volume < 0.5 ? (
                <Volume1 className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>

            <div className="w-16 lg:w-20 relative flex items-center py-1">
              <div className="w-full h-1 bg-[#E0DACE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1A1815] group-hover:bg-[#C25E38] transition-colors rounded-full"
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

          {/* Equalizer animation mini bars */}
          <div className="hidden lg:flex items-center gap-0.5 h-4 ml-2 px-1">
            <span className={`w-0.5 bg-[#C25E38] rounded-full ${isPlaying ? 'animate-equalizer-1' : 'h-1'}`} />
            <span className={`w-0.5 bg-[#C25E38] rounded-full ${isPlaying ? 'animate-equalizer-2' : 'h-1.5'}`} />
            <span className={`w-0.5 bg-[#C25E38] rounded-full ${isPlaying ? 'animate-equalizer-3' : 'h-2'}`} />
            <span className={`w-0.5 bg-[#C25E38] rounded-full ${isPlaying ? 'animate-equalizer-4' : 'h-1'}`} />
          </div>

        </div>

      </div>
    </footer>
  );
};
