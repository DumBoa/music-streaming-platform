import React, { useEffect, useRef } from 'react';
import { X, Mic2 } from 'lucide-react';
import { usePlayerStore } from '../../store/usePlayerStore';

export const LyricsOverlay: React.FC = () => {
  const {
    isLyricsOpen,
    setLyricsOpen,
    currentSong,
    currentTime,
    seekTo,
    isPlaying,
  } = usePlayerStore();

  const activeLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentTime]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLyricsOpen(false);
    };
    if (isLyricsOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLyricsOpen, setLyricsOpen]);

  if (!isLyricsOpen || !currentSong) return null;

  const lyrics = currentSong.lyrics || [];

  const currentLineIndex = lyrics.findIndex((line, index) => {
    const nextLine = lyrics[index + 1];
    if (nextLine) {
      return currentTime >= line.time && currentTime < nextLine.time;
    }
    return currentTime >= line.time;
  });

  return (
    <div className="fixed inset-0 z-50 bg-[#09090B] text-white flex flex-col overflow-hidden animate-in fade-in duration-200 select-none">
      {/* Ambient Blurred Album Cover Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          src={currentSong.coverUrl}
          alt=""
          className="w-full h-full object-cover scale-125 blur-[90px] opacity-35 saturate-150"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/85" />
      </div>

      {/* Top Glass Header */}
      <header className="relative z-10 px-6 sm:px-10 py-4 flex items-center justify-between border-b border-white/10 bg-black/25 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#FF5733]/20 border border-[#FF6B4A]/30 text-[#FF8566] flex items-center justify-center">
            <Mic2 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-display font-bold text-sm text-white">
              Lời bài hát đồng bộ
            </h1>
            <p className="text-xs text-white/60">
              {currentSong.title} • {currentSong.artist}
            </p>
          </div>
        </div>

        <button
          onClick={() => setLyricsOpen(false)}
          className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          title="Đóng (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* Split Layout: Album Art & Lyrics */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-[1360px] mx-auto w-full px-6 sm:px-12 py-8 overflow-hidden">
        {/* Left: Floating Album Artwork */}
        <div className="hidden lg:flex lg:col-span-5 flex-col items-center justify-center space-y-6">
          <div className="relative group">
            <div className="w-72 h-72 xl:w-80 xl:h-80 rounded-lg overflow-hidden shadow-[0_25px_70px_rgba(0,0,0,0.65)] ring-1 ring-white/15">
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className={`w-full h-full object-cover transition-transform duration-700 ${
                  isPlaying ? 'scale-105' : 'scale-100'
                }`}
              />
            </div>
            {isPlaying && (
              <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-md bg-black/60 backdrop-blur-md border border-white/15 flex items-center gap-1.5">
                <div className="flex items-end gap-0.5 h-3">
                  <span className="w-0.5 rounded-full bg-violet-400 animate-equalizer-1" />
                  <span className="w-0.5 rounded-full bg-[#FF7E5F] animate-equalizer-2" />
                  <span className="w-0.5 rounded-full bg-violet-400 animate-equalizer-3" />
                </div>
                <span className="text-[10px] font-semibold text-white/90">Đang phát</span>
              </div>
            )}
          </div>

          <div className="text-center max-w-sm">
            <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">
              {currentSong.title}
            </h2>
            <p className="text-sm text-white/75 mt-1 font-medium">
              {currentSong.artist}
            </p>
            <p className="text-xs text-[#FF8566]/80 mt-1">
              {currentSong.album} • {currentSong.releaseYear}
            </p>
          </div>
        </div>

        {/* Right: Synced Lyrics Stream */}
        <div className="lg:col-span-7 flex flex-col justify-center overflow-y-auto pr-4">
          {lyrics.length === 0 ? (
            <div className="text-center py-20 rounded-lg border border-dashed border-white/15 bg-white/5 backdrop-blur-md p-8">
              <p className="font-display font-bold text-xl text-white/80">
                Chưa có lời bài hát cho ca khúc này
              </p>
              <span className="text-sm text-white/50 block mt-2">
                Nghệ sĩ có thể tải file định dạng .lrc trong Artist Studio.
              </span>
            </div>
          ) : (
            <div className="space-y-7 py-24">
              {lyrics.map((line, index) => {
                const isActive = index === currentLineIndex;
                const isPast = index < currentLineIndex;

                return (
                  <div
                    key={`${line.time}-${index}`}
                    ref={isActive ? activeLineRef : null}
                    onClick={() => seekTo(line.time)}
                    className={`cursor-pointer transition-all duration-300 select-none ${
                      isActive
                        ? 'text-white font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-tight scale-[1.02] origin-left drop-shadow-[0_2px_20px_rgba(255,87,51,0.45)]'
                        : isPast
                        ? 'text-white/55 font-display font-semibold text-xl sm:text-2xl hover:text-white/90'
                        : 'text-white/25 font-display font-semibold text-xl sm:text-2xl hover:text-white/60'
                    }`}
                  >
                    {line.text}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Subtle Footer Hint */}
      <footer className="relative z-10 px-6 py-3 border-t border-white/10 text-xs text-white/50 bg-black/30 backdrop-blur-md flex items-center justify-between">
        <span>Nhấp vào bất kỳ dòng lời nào để tua nhanh đến đoạn nhạc đó</span>
        <span className="hidden sm:inline font-medium text-[#FF8566]">Sonora Sync Lyrics</span>
      </footer>
    </div>
  );
};
