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
    isPlaying
  } = usePlayerStore();

  const activeLineRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to active lyric line smoothly
  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentTime]);

  // Handle escape key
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

  // Determine which line is currently active
  const currentLineIndex = lyrics.findIndex((line, index) => {
    const nextLine = lyrics[index + 1];
    if (nextLine) {
      return currentTime >= line.time && currentTime < nextLine.time;
    }
    return currentTime >= line.time;
  });

  return (
    <div className="fixed inset-0 z-50 bg-[#141210] text-[#F5F2EB] flex flex-col overflow-hidden animate-in fade-in duration-200">
      
      {/* Dynamic Ambient Background Glow */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none blur-3xl scale-125"
        style={{
          backgroundImage: `url(${currentSong.coverUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Top Header Controls */}
      <header className="relative z-10 px-6 sm:px-12 py-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#C25E38]/20 border border-[#C25E38]/40 flex items-center justify-center text-[#C25E38]">
            <Mic2 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-serif-display font-semibold text-lg text-white">
              Lời bài hát thời gian thực (Synced Lyrics)
            </h1>
            <p className="text-[12px] font-mono text-white/50">
              {currentSong.title} — {currentSong.artist}
            </p>
          </div>
        </div>

        <button
          onClick={() => setLyricsOpen(false)}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all"
          title="Đóng (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content Area: Split Two Columns on Desktop */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-[1360px] mx-auto w-full px-6 sm:px-12 py-8 overflow-hidden">
        
        {/* Left Column: Album Art & Spinning Vinyl Record */}
        <div className="hidden lg:flex lg:col-span-4 flex-col items-center justify-center space-y-6">
          <div className="relative">
            {/* Vinyl record slipping out */}
            <div
              className={`w-64 h-64 rounded-full bg-[#1A1815] border-4 border-[#2D2A26] shadow-2xl absolute -top-8 -right-12 z-0 vinyl-grooves ${
                isPlaying ? 'animate-vinyl-33' : ''
              }`}
            >
              <div className="absolute inset-0 vinyl-sheen rounded-full pointer-events-none" />
              <div className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-white/20 overflow-hidden">
                <img
                  src={currentSong.coverUrl}
                  alt="label"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Album Jacket */}
            <div className="w-64 h-64 rounded-2xl overflow-hidden shadow-2xl border border-white/20 relative z-10 bg-[#1A1815]">
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="text-center pt-4">
            <h2 className="font-serif-display font-bold text-2xl text-white">
              {currentSong.title}
            </h2>
            <p className="text-sm font-medium text-white/70 mt-1">
              {currentSong.artist}
            </p>
            <p className="text-xs font-mono text-[#C25E38] mt-1.5 uppercase tracking-widest">
              {currentSong.album} ({currentSong.releaseYear})
            </p>
          </div>
        </div>

        {/* Right Column: Scrolling Karaoke Lyrics List */}
        <div className="lg:col-span-8 flex flex-col justify-center overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-white/20">
          {lyrics.length === 0 ? (
            <div className="text-center py-20 text-white/40 font-serif-display text-xl">
              Chưa có dữ liệu lời bài hát đồng bộ cho tác phẩm này.
              <br />
              <span className="text-sm font-sans-ui text-white/30 block mt-2">
                Nghệ sĩ có thể tải file .lrc trong Sonora Studio.
              </span>
            </div>
          ) : (
            <div className="space-y-6 py-24">
              {lyrics.map((line, index) => {
                const isActive = index === currentLineIndex;
                const isPast = index < currentLineIndex;

                return (
                  <div
                    key={`${line.time}-${index}`}
                    ref={isActive ? activeLineRef : null}
                    onClick={() => seekTo(line.time)}
                    className={`cursor-pointer transition-all duration-300 py-1.5 rounded-xl px-4 select-none ${
                      isActive
                        ? 'text-white font-bold text-2xl sm:text-3xl lg:text-4xl scale-102 bg-white/5 shadow-inner'
                        : isPast
                        ? 'text-white/40 text-lg sm:text-xl hover:text-white/70'
                        : 'text-white/25 text-lg sm:text-xl hover:text-white/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {isActive && (
                        <span className="w-2 h-2 rounded-full bg-[#C25E38] animate-ping" />
                      )}
                      <span>{line.text}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Bottom Hint */}
      <footer className="relative z-10 px-6 py-3 border-t border-white/10 text-center text-[12px] font-mono text-white/40 bg-black/30">
        Bấm vào bất kỳ dòng lời bài hát nào để nhảy tới mốc thời gian đó
      </footer>
    </div>
  );
};
