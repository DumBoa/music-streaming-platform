import React, { useEffect, useRef } from 'react';
import { X, Trash2, Play, Music, Maximize2, Radio } from 'lucide-react';
import { usePlayerStore } from '../../store/usePlayerStore';

const formatTime = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

export const QueueDrawer: React.FC = () => {
  const {
    isQueueOpen,
    setQueueOpen,
    setLyricsOpen,
    queue,
    currentSong,
    currentIndex,
    currentTime,
    isPlaying,
    playSong,
    seekTo,
    removeFromQueue,
    clearQueue,
  } = usePlayerStore();

  const activeLyricRef = useRef<HTMLDivElement>(null);

  const lyrics = currentSong?.lyrics || [];
  const currentLineIndex = lyrics.findIndex((line, index) => {
    const nextLine = lyrics[index + 1];
    if (nextLine) return currentTime >= line.time && currentTime < nextLine.time;
    return currentTime >= line.time;
  });

  useEffect(() => {
    if (isQueueOpen && activeLyricRef.current) {
      activeLyricRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentLineIndex, isQueueOpen]);

  if (!isQueueOpen) return null;

  return (
    <>
      {/* Mobile / Tablet Backdrop (hidden on xl where it docks cleanly) */}
      <div
        className="xl:hidden fixed inset-0 bg-black/55 backdrop-blur-sm z-40 transition-opacity duration-200"
        onClick={() => setQueueOpen(false)}
      />

      {/* Right Docked Lyrics & Queue Panel */}
      <aside className="fixed top-0 right-0 bottom-0 w-full sm:w-[360px] xl:w-[340px] bg-[var(--canvas-surface)] border-l border-[var(--border-hairline)] z-40 flex flex-col shadow-2xl xl:shadow-none pb-24 animate-drawer-in select-none">
        {/* Header */}
        <div className="h-16 px-5 border-b border-[var(--border-hairline)] flex items-center justify-between flex-shrink-0">
          <h2 className="font-display font-bold text-sm text-[var(--ink)]">
            Lyrics &amp; Queue Drawer
          </h2>
          <div className="flex items-center gap-1.5">
            {currentSong && (
              <button
                onClick={() => setLyricsOpen(true)}
                className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-white/[0.06] transition-colors cursor-pointer"
                title="Mở lời bài hát toàn màn hình"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => setQueueOpen(false)}
              className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-white/[0.06] transition-colors cursor-pointer"
              title="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Top Half: Synced Lyrics Preview */}
        <div className="flex-1 min-h-[180px] max-h-[42%] overflow-y-auto px-5 py-4 border-b border-[var(--border-hairline)] space-y-3">
          <p className="text-[11px] font-medium text-[var(--ink-subtle)]">
            Lời bài hát đồng bộ...
          </p>

          {!currentSong || lyrics.length === 0 ? (
            <div className="py-6 text-xs text-[var(--ink-subtle)] leading-relaxed">
              Chưa có lời bài hát đồng bộ cho bản thu này. Nhấn biểu tượng mở rộng để xem hoặc nghe tiếp trong danh sách chờ.
            </div>
          ) : (
            <div className="space-y-3 py-2">
              {lyrics.map((line, index) => {
                const isActive = index === currentLineIndex;
                return (
                  <div
                    key={`${line.time}-${index}`}
                    ref={isActive ? activeLyricRef : null}
                    onClick={() => seekTo(line.time)}
                    className={`cursor-pointer transition-all duration-200 leading-relaxed ${
                      isActive
                        ? 'text-[var(--ink)] font-display font-bold text-[15px]'
                        : 'text-[var(--ink-subtle)] hover:text-[var(--ink-muted)] text-[13px]'
                    }`}
                  >
                    {line.text}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Middle: Now Playing Mini Card */}
        {currentSong && (
          <div className="px-5 py-3.5 border-b border-[var(--border-hairline)] flex items-center gap-3 bg-white/[0.02] flex-shrink-0">
            <div className="w-12 h-12 rounded-md overflow-hidden flex-shrink-0 relative bg-[var(--canvas-subtle)]">
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="w-full h-full object-cover"
              />
              {isPlaying && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="flex items-end gap-0.5 h-3">
                    <span className="w-0.5 rounded-full bg-[#FF5733] animate-equalizer-1" />
                    <span className="w-0.5 rounded-full bg-[#FF7E5F] animate-equalizer-2" />
                    <span className="w-0.5 rounded-full bg-[#FF5733] animate-equalizer-3" />
                  </div>
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display font-semibold text-sm text-[var(--ink)] truncate">
                {currentSong.title}
              </p>
              <p className="text-xs text-[var(--ink-muted)] truncate">
                {currentSong.artist}
              </p>
              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-medium text-[var(--ink-muted)]">
                <Radio className="w-2.5 h-2.5 text-[#FF5733]" /> HQ Audio
              </span>
            </div>
          </div>
        )}

        {/* Bottom Half: Upcoming Queue */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              Tiếp theo ({queue.length > 1 ? queue.length - 1 : 0})
            </span>
            {queue.length > 1 && (
              <button
                onClick={clearQueue}
                className="text-[11px] font-medium text-[#FF6B4A] hover:underline flex items-center gap-1 cursor-pointer"
                title="Xóa danh sách chờ"
              >
                <Trash2 className="w-3 h-3" />
                <span>Dọn sạch</span>
              </button>
            )}
          </div>

          {queue.length <= 1 ? (
            <div className="p-6 text-center rounded-lg border border-dashed border-[var(--border-hairline)]">
              <Music className="w-6 h-6 text-[var(--ink-subtle)] mx-auto mb-2" />
              <p className="text-xs text-[var(--ink-muted)]">
                Hàng đợi đang trống.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {queue.map((song, idx) => {
                if (idx === currentIndex) return null;
                return (
                  <div
                    key={`${song.id}-${idx}`}
                    onClick={() => playSong(song)}
                    className="group p-2 rounded-md hover:bg-[var(--canvas-hover)] flex items-center gap-3 cursor-pointer transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 relative bg-[var(--canvas-subtle)]">
                      <img
                        src={song.coverUrl}
                        alt={song.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-xs text-[var(--ink)] truncate group-hover:text-[#FF6B4A] transition-colors">
                        {song.title}
                      </p>
                      <p className="text-[11px] text-[var(--ink-subtle)] truncate mt-0.5">
                        {song.artist}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[11px] font-mono text-[var(--ink-subtle)] tabular-nums">
                        {formatTime(song.duration)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromQueue(idx);
                        }}
                        className="p-1 rounded opacity-0 group-hover:opacity-100 text-[var(--ink-muted)] hover:text-rose-400 transition-all cursor-pointer"
                        title="Gỡ khỏi hàng đợi"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
