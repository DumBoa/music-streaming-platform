import React from 'react';
import { X, Trash2, Play, Music, Disc3 } from 'lucide-react';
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
    queue,
    currentSong,
    currentIndex,
    isPlaying,
    playSong,
    removeFromQueue,
    clearQueue,
  } = usePlayerStore();

  if (!isQueueOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1A1815]/30 backdrop-blur-xs z-50 transition-opacity"
        onClick={() => setQueueOpen(false)}
      />

      {/* Drawer Container */}
      <aside className="fixed top-0 right-0 bottom-0 w-full sm:w-[380px] md:w-[420px] bg-[#FAF7F0] border-l border-[#DDD6C8] z-50 flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#EAE5DA] flex items-center justify-between bg-white/70">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#1A1815] text-[#F5F2EB] flex items-center justify-center">
              <Disc3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif-display font-bold text-lg text-[#1A1815] leading-tight">
                Danh sách chờ
              </h2>
              <p className="text-[11.5px] font-mono text-[#8C877D]">
                {queue.length} bài hát trong hàng đợi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {queue.length > 1 && (
              <button
                onClick={clearQueue}
                className="p-1.5 rounded-lg text-[#8C877D] hover:text-red-700 hover:bg-red-50 text-[12px] font-medium transition-colors flex items-center gap-1"
                title="Xóa danh sách chờ"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Dọn sạch</span>
              </button>
            )}
            <button
              onClick={() => setQueueOpen(false)}
              className="p-1.5 rounded-lg text-[#8C877D] hover:text-[#1A1815] hover:bg-[#EAE5DA] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          
          {/* Section: Now Playing */}
          {currentSong && (
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C877D] block mb-2.5">
                Đang phát hiện tại
              </span>
              <div className="p-3 rounded-xl bg-white border border-[#DCD5C5] shadow-xs flex items-center gap-3 relative overflow-hidden group">
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#E0DACE] flex-shrink-0 relative">
                  <img
                    src={currentSong.coverUrl}
                    alt={currentSong.title}
                    className="w-full h-full object-cover"
                  />
                  {isPlaying && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="flex items-end gap-0.5 h-3">
                        <span className="w-0.5 bg-white rounded-full animate-equalizer-1" />
                        <span className="w-0.5 bg-white rounded-full animate-equalizer-2" />
                        <span className="w-0.5 bg-white rounded-full animate-equalizer-3" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[13.5px] text-[#1A1815] truncate">
                    {currentSong.title}
                  </p>
                  <p className="text-[12px] text-[#7C766C] truncate">
                    {currentSong.artist}
                  </p>
                  <span className="text-[11px] font-mono text-[#C25E38] font-medium block mt-0.5">
                    {currentSong.genre}
                  </span>
                </div>

                <span className="text-[11.5px] font-mono text-[#8C877D]">
                  {formatTime(currentSong.duration)}
                </span>
              </div>
            </div>
          )}

          {/* Section: Up Next in Queue */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C877D]">
                Tiếp theo trong hàng đợi ({queue.length > 1 ? queue.length - 1 : 0})
              </span>
            </div>

            {queue.length <= 1 ? (
              <div className="p-6 text-center border border-dashed border-[#DDD6C8] rounded-2xl bg-white/40">
                <Music className="w-8 h-8 text-[#B0A99C] mx-auto mb-2 stroke-[1.5]" />
                <p className="text-[13px] font-medium text-[#4A453C]">Hàng đợi trống</p>
                <p className="text-[11.5px] text-[#8C877D] mt-1">
                  Chọn thêm bài hát từ Trang chủ hoặc Danh mục để nghe liên tục.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {queue.map((song, idx) => {
                  if (idx === currentIndex) return null; // Already shown in Now Playing
                  return (
                    <div
                      key={`${song.id}-${idx}`}
                      className="group p-2.5 rounded-xl hover:bg-white hover:border-[#DCD5C5] border border-transparent transition-all flex items-center gap-3 cursor-pointer"
                    >
                      <div className="text-[11.5px] font-mono text-[#9B958A] w-4 text-center">
                        {idx + 1}
                      </div>

                      <div className="w-10 h-10 rounded-md overflow-hidden border border-[#E0DACE] flex-shrink-0 relative">
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => playSong(song)}
                          className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </button>
                      </div>

                      <div
                        className="min-w-0 flex-1"
                        onClick={() => playSong(song)}
                      >
                        <p className="text-[13px] font-medium text-[#1A1815] truncate group-hover:text-[#C25E38] transition-colors">
                          {song.title}
                        </p>
                        <p className="text-[11.5px] text-[#7C766C] truncate">
                          {song.artist}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-[#8C877D]">
                          {formatTime(song.duration)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromQueue(idx);
                          }}
                          className="p-1 rounded-md text-[#B0A99C] hover:text-red-700 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                          title="Gỡ khỏi danh sách chờ"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </aside>
    </>
  );
};
