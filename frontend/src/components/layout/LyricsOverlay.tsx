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
    <div className="fixed inset-0 z-50 bg-[#0A0A0B] text-[#F4F3EE] flex flex-col overflow-hidden animate-in fade-in duration-200 select-none">
      
      {/* Top Header Controls in Swiss Poster Grid */}
      <header className="relative z-10 px-6 sm:px-12 py-4 flex items-center justify-between border-b-2 border-white/20 bg-[#0A0A0B]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#FF3700] text-[#0D0D0D] border-2 border-white flex items-center justify-center font-bold">
            <Mic2 className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-display font-black text-sm uppercase tracking-wider text-white">
              Đồng bộ lời bài hát // Synced Lyrics Display
            </h1>
            <p className="text-[11px] font-mono text-white/50">
              {currentSong.title} — {currentSong.artist} [CATALOG: SNR-{currentSong.id}]
            </p>
          </div>
        </div>

        <button
          onClick={() => setLyricsOpen(false)}
          className="p-1.5 border-2 border-white bg-white text-[#0D0D0D] hover:bg-[#FF3700] hover:border-[#FF3700] font-bold shadow-[2px_2px_0px_#FF3700] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-120"
          title="Đóng (Esc)"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </button>
      </header>

      {/* Main Content Area: Split Columns on Desktop */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-[1360px] mx-auto w-full px-6 sm:px-12 py-8 overflow-hidden">
        
        {/* Left Column: Album Art & Spinning Vinyl Record */}
        <div className="hidden lg:flex lg:col-span-4 flex-col items-center justify-center space-y-6">
          <div className="relative">
            {/* Vinyl record slipping out */}
            <div
              className={`w-64 h-64 rounded-full bg-[#11100E] border-4 border-[#25221E] shadow-2xl absolute -top-8 -right-12 z-0 vinyl-grooves ${
                isPlaying ? 'animate-vinyl-33' : ''
              }`}
            >
              <div className="absolute inset-0 vinyl-sheen rounded-full pointer-events-none" />
              <div className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-[#FF3700] overflow-hidden bg-[#FF3700] flex items-center justify-center text-[#0D0D0D] font-mono font-bold text-[10px]">
                <img
                  src={currentSong.coverUrl}
                  alt="label"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Album Jacket with sharp border */}
            <div className="w-64 h-64 border-2 border-white shadow-[6px_6px_0px_#FF3700] relative z-10 bg-[#0D0D0D] overflow-hidden">
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="text-center pt-2 max-w-xs">
            <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-white text-[9.5px]">
              MASTER RECORDING // {currentSong.releaseYear}
            </span>
            <h2 className="font-display font-black text-2xl text-white tracking-tight mt-2">
              {currentSong.title}
            </h2>
            <p className="font-mono text-xs text-white/70 mt-1">
              {currentSong.artist}
            </p>
            <p className="text-[11px] font-mono text-[#FF3700] mt-1 uppercase tracking-widest">
              {currentSong.album}
            </p>
          </div>
        </div>

        {/* Right Column: High-Impact Typography Lyrics */}
        <div className="lg:col-span-8 flex flex-col justify-center overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-white/20">
          {lyrics.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed border-white/20 p-8">
              <p className="font-display font-bold text-xl text-white/70 uppercase">
                Chưa có dữ liệu lời bài hát cho bản ghi âm này.
              </p>
              <span className="text-xs font-mono text-white/40 block mt-2">
                Nghệ sĩ có thể tải file định dạng .lrc trong Artist Studio Portal.
              </span>
            </div>
          ) : (
            <div className="space-y-8 py-24">
              {lyrics.map((line, index) => {
                const isActive = index === currentLineIndex;
                const isPast = index < currentLineIndex;

                return (
                  <div
                    key={`${line.time}-${index}`}
                    ref={isActive ? activeLineRef : null}
                    onClick={() => seekTo(line.time)}
                    className={`cursor-pointer transition-all duration-200 select-none ${
                      isActive
                        ? 'text-[#FF3700] font-display font-black text-3xl sm:text-4xl lg:text-5xl border-l-4 border-[#FF3700] pl-5'
                        : isPast
                        ? 'text-white/60 font-display font-bold text-xl sm:text-2xl hover:text-white pl-5'
                        : 'text-white/25 font-display font-bold text-xl sm:text-2xl hover:text-white/60 pl-5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span>{line.text}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Bottom Technical Status Bar */}
      <footer className="relative z-10 px-6 py-2.5 border-t-2 border-white/20 text-center text-[11px] font-mono text-white/60 bg-black/60 flex items-center justify-between">
        <span>CLICK BẤT KỲ DÒNG NÀO ĐỂ NHẢY TỚI MỐC THỜI GIAN ĐÓ</span>
        <span className="hidden sm:inline font-bold text-[#FF3700]">SONORA SYNC AUDIO ENGINE</span>
      </footer>
    </div>
  );
};
