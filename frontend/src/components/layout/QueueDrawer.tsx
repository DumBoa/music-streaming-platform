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
        className="fixed inset-0 bg-[#0D0D0D]/40 backdrop-blur-xs z-50 transition-opacity duration-200"
        onClick={() => setQueueOpen(false)}
      />

      {/* Drawer Container */}
      <aside className="fixed top-0 right-0 bottom-0 w-full sm:w-[400px] md:w-[440px] bg-[#F4F3EE] border-l-2 border-[#0D0D0D] z-50 flex flex-col shadow-[-6px_0px_0px_#0D0D0D] animate-drawer-in">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b-2 border-[#0D0D0D] flex items-center justify-between bg-white select-none">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#0D0D0D] text-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#FF3700] flex items-center justify-center font-bold">
              <Disc3 className="w-4 h-4 text-[#FF3700]" />
            </div>
            <div>
              <h2 className="font-display font-black text-base text-[#0D0D0D] tracking-tight uppercase">
                Hàng đợi phát nhạc
              </h2>
              <p className="text-[11px] font-mono text-[#525049]">
                [ {queue.length} BẢN THU TRONG QUEUE ]
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {queue.length > 1 && (
              <button
                onClick={clearQueue}
                className="p-1.5 border border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-red-600 hover:text-white text-xs font-mono font-bold transition-all duration-120 active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1 shadow-[1px_1px_0px_#0D0D0D]"
                title="Xóa danh sách chờ"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Dọn sạch</span>
              </button>
            )}
            <button
              onClick={() => setQueueOpen(false)}
              className="p-1.5 border-2 border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-[#FF3700] shadow-[2px_2px_0px_#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-120"
              title="Đóng hàng đợi"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          
          {/* Section: Now Playing */}
          {currentSong && (
            <div>
              <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE] border-[#0D0D0D] block w-fit mb-2">
                ĐANG PHÁT HIỆN TẠI
              </span>
              <div className="p-3 bg-white border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#FF3700] flex items-center gap-3 relative overflow-hidden group">
                <div className="w-12 h-12 border-2 border-[#0D0D0D] flex-shrink-0 relative bg-[#0D0D0D]">
                  <img
                    src={currentSong.coverUrl}
                    alt={currentSong.title}
                    className="w-full h-full object-cover"
                  />
                  {isPlaying && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="flex items-end gap-0.5 h-3">
                        <span className="w-0.5 bg-[#FF3700] animate-equalizer-1" />
                        <span className="w-0.5 bg-[#FF3700] animate-equalizer-2" />
                        <span className="w-0.5 bg-[#FF3700] animate-equalizer-3" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] truncate">
                    {currentSong.title}
                  </p>
                  <p className="text-[11.5px] font-mono text-[#525049] truncate mt-0.5">
                    {currentSong.artist}
                  </p>
                  <span className="text-[10px] font-mono font-bold text-[#FF3700] block mt-0.5">
                    {currentSong.genre} • {currentSong.releaseYear}
                  </span>
                </div>

                <span className="text-[11px] font-mono font-bold text-[#0D0D0D]">
                  {formatTime(currentSong.duration)}
                </span>
              </div>
            </div>
          )}

          {/* Section: Up Next in Queue */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="neo-badge bg-white text-[#0D0D0D] border-[#0D0D0D]">
                TIẾP THEO ({queue.length > 1 ? queue.length - 1 : 0})
              </span>
            </div>

            {queue.length <= 1 ? (
              <div className="p-8 text-center border-2 border-dashed border-[#0D0D0D] bg-white">
                <Music className="w-8 h-8 text-[#828075] mx-auto mb-2 stroke-[1.5]" />
                <p className="font-display font-bold text-sm text-[#0D0D0D]">HÀNG ĐỢI ĐANG TRỐNG</p>
                <p className="text-xs font-mono text-[#525049] mt-1">
                  Thêm bản thu từ trang chủ hoặc album để tiếp tục dòng phát.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {queue.map((song, idx) => {
                  if (idx === currentIndex) return null; // Already shown in Now Playing
                  return (
                    <div
                      key={`${song.id}-${idx}`}
                      className="neo-track-row group p-2.5 bg-white border border-[#0D0D0D] hover:border-2 hover:border-[#0D0D0D] hover:shadow-[2px_2px_0px_#0D0D0D] flex items-center gap-3 cursor-pointer select-none"
                    >
                      <div className="text-[11px] font-mono font-bold text-[#525049] w-5 text-center">
                        {idx < 9 ? `0${idx + 1}` : idx + 1}
                      </div>

                      <div className="w-10 h-10 border border-[#0D0D0D] flex-shrink-0 relative overflow-hidden bg-[#0D0D0D]">
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="w-full h-full object-cover neo-img-zoom"
                        />
                        <button
                          onClick={() => playSong(song)}
                          className="absolute inset-0 bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-140"
                        >
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5 text-[#FF3700] hover:scale-110 transition-transform duration-120" />
                        </button>
                      </div>

                      <div
                        className="min-w-0 flex-1"
                        onClick={() => playSong(song)}
                      >
                        <p className="font-display font-bold text-xs text-[#0D0D0D] truncate group-hover:text-[#FF3700] transition-colors duration-140">
                          {song.title}
                        </p>
                        <p className="text-[11px] font-mono text-[#525049] truncate mt-0.5">
                          {song.artist}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10.5px] font-mono text-[#525049]">
                          {formatTime(song.duration)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromQueue(idx);
                          }}
                          className="p-1 border border-transparent hover:border-[#0D0D0D] hover:bg-red-600 hover:text-white active:scale-90 transition-all duration-120"
                          title="Gỡ khỏi hàng đợi"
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
