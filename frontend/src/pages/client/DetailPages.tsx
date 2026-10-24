import React, { useState } from 'react';
import { useParams, NavLink, useNavigate } from 'react-router-dom';
import {
  Play,
  Pause,
  Heart,
  Share2,
  Flag,
  ListPlus,
  ArrowLeft,
  MessageSquare,
  Trash2,
  Send,
  QrCode,
  CheckCircle2,
  Edit3,
  Plus,
  ChevronUp,
  ChevronDown,
  X,
  Mic2
} from 'lucide-react';
import {
  MOCK_SONGS,
  MOCK_ALBUMS,
  MOCK_ARTISTS,
  MOCK_PLAYLISTS,
  type Song
} from '../../data/mockMusicData';
import { usePlayerStore } from '../../store/usePlayerStore';

const formatTime = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

// ─── 1. Track Detail Page (/track/:id) ───────────────────────────────────────
export const TrackDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentSong,
    isPlaying,
    playSong,
    togglePlay,
    likedSongIds,
    toggleLikeSong,
    toggleLyrics,
    addToQueue
  } = usePlayerStore();

  const song = MOCK_SONGS.find((s) => s.id === Number(id)) || MOCK_SONGS[0];
  const isThisPlaying = isPlaying && currentSong?.id === song.id;
  const isLiked = likedSongIds.includes(song.id);

  const [comments, setComments] = useState([
    {
      id: 1,
      author: 'Linh Chi',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
      content: 'Chất âm mộc và tiếng saxophone thật sự đưa tâm hồn về những năm tháng bình yên.',
      time: '3 giờ trước',
      isMe: false,
    },
    {
      id: 2,
      author: 'An Vũ (Me)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
      content: 'Bản phối analog 2-inch tape chuẩn mực, nghe bằng tai nghe mở dải trường âm rất rộng.',
      time: 'Vừa xong',
      isMe: true,
    },
  ]);
  const [newComment, setNewComment] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setComments([
      ...comments,
      {
        id: Date.now(),
        author: 'An Vũ (Me)',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
        content: newComment.trim(),
        time: 'Vừa xong',
        isMe: true,
      },
    ]);
    setNewComment('');
  };

  const handleDeleteComment = (commentId: number) => {
    setComments(comments.filter((c) => c.id !== commentId));
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-8 select-none">
      <button
        onClick={() => navigate(-1)}
        className="neo-btn-outline px-3.5 py-1.5 text-xs font-mono font-bold uppercase flex items-center gap-2"
      >
        <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
        <span>Quay lại</span>
      </button>

      {/* Main Track Hero Header in Swiss Neo-Brutalist Layout */}
      <div className="neo-card p-6 sm:p-8 border-2 border-[#0D0D0D] shadow-[5px_5px_0px_#0D0D0D] flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8 bg-white animate-reveal">
        <div className="w-48 sm:w-56 h-48 sm:h-56 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] flex-shrink-0 relative overflow-hidden bg-[#0D0D0D]">
          <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover neo-img-zoom" />
        </div>

        <div className="space-y-3 flex-1 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE]">
              CATALOG NO. SNR-{song.id}
            </span>
            <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-[#0D0D0D]">
              {song.genre}
            </span>
            <span className="neo-badge bg-[#F4F3EE] text-[#0D0D0D]">
              24-BIT / 96KHZ
            </span>
          </div>

          <h1 className="font-display font-black text-3xl sm:text-5xl text-[#0D0D0D] uppercase tracking-tight leading-tight">
            {song.title}
          </h1>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs sm:text-sm font-mono text-[#525049]">
            <NavLink to={`/artist/${song.artistId}`} className="font-bold text-[#0D0D0D] hover:text-[#FF3700] underline transition-colors">
              {song.artist}
            </NavLink>
            <span>•</span>
            <NavLink to={`/album/${song.albumId}`} className="hover:underline text-[#0D0D0D] transition-colors">
              {song.album} ({song.releaseYear})
            </NavLink>
            <span>•</span>
            <span className="font-bold">{formatTime(song.duration)}</span>
            <span>•</span>
            <span>{song.plays.toLocaleString()} lượt stream</span>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <button
              onClick={() => {
                if (currentSong?.id === song.id) togglePlay();
                else playSong(song, MOCK_SONGS);
              }}
              className="neo-btn px-6 py-2.5 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2"
            >
              {isThisPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Tạm dừng</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                  <span>Lắng nghe tác phẩm</span>
                </>
              )}
            </button>

            <button
              onClick={() => toggleLikeSong(song.id)}
              className={`p-2.5 border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-120 ${
                isLiked ? 'bg-[#FF3700] text-[#0D0D0D]' : 'bg-white text-[#0D0D0D] hover:bg-[#F4F3EE]'
              }`}
              title="Lưu vào bài hát yêu thích"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={() => addToQueue(song)}
              className="neo-btn-outline px-4 py-2.5 text-xs uppercase font-mono tracking-wider flex items-center gap-1.5 active:translate-x-0.5 active:translate-y-0.5"
              title="Thêm vào hàng đợi"
            >
              <ListPlus className="w-4 h-4" />
              <span>Hàng đợi</span>
            </button>

            <button
              onClick={toggleLyrics}
              className="neo-btn-outline px-4 py-2.5 text-xs uppercase font-mono tracking-wider flex items-center gap-1.5 active:translate-x-0.5 active:translate-y-0.5"
              title="Xem lời bài hát"
            >
              <Mic2 className="w-4 h-4" />
              <span>Lời bài hát</span>
            </button>

            <button
              onClick={handleShare}
              className="p-2.5 border-2 border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-[#F4F3EE] shadow-[2px_2px_0px_#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-120 relative"
              title="Sao chép liên kết chia sẻ"
            >
              <Share2 className="w-4 h-4" />
              {copyFeedback && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#0D0D0D] text-white text-[10px] font-mono border border-black shadow whitespace-nowrap">
                  Đã sao chép!
                </span>
              )}
            </button>

            <button
              onClick={() => setShowReportModal(true)}
              className="p-2.5 border-2 border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-red-600 hover:text-white shadow-[2px_2px_0px_#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-120"
              title="Báo cáo vi phạm"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Discussion & Community Comments */}
      <section className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-2 border-b-2 border-[#0D0D0D] pb-2">
          <MessageSquare className="w-5 h-5 text-[#FF3700]" />
          <h2 className="font-display font-black text-xl text-[#0D0D0D] uppercase tracking-tight">
            Bình luận & Cảm nhận thính giả ({comments.length})
          </h2>
        </div>

        {/* Input box */}
        <form onSubmit={handleAddComment} className="flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Viết cảm nhận của bạn về bản phối này..."
            className="flex-1 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] focus:shadow-[3px_3px_0px_#FF3700] px-4 py-2.5 text-xs sm:text-sm font-mono text-[#0D0D0D] placeholder:text-[#828075] focus:outline-none transition-all"
          />
          <button
            type="submit"
            className="neo-btn px-5 py-2.5 text-xs uppercase font-mono font-bold flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Gửi</span>
          </button>
        </form>

        {/* List of comments */}
        <div className="space-y-2.5 pt-2">
          {comments.map((c) => (
            <div
              key={c.id}
              className="neo-card p-4 border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-start justify-between gap-3 bg-white"
            >
              <div className="flex items-start gap-3">
                <img src={c.avatar} alt={c.author} className="w-8 h-8 border border-[#0D0D0D] object-cover" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-xs uppercase text-[#0D0D0D]">{c.author}</span>
                    <span className="font-mono text-[10px] text-[#828075]">{c.time}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#0D0D0D] mt-1 leading-relaxed font-sans-ui">{c.content}</p>
                </div>
              </div>

              {c.isMe && (
                <button
                  onClick={() => handleDeleteComment(c.id)}
                  className="p-1 border border-transparent hover:border-[#0D0D0D] hover:bg-red-600 hover:text-white active:scale-90 transition-all duration-120"
                  title="Xóa bình luận"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[6px_6px_0px_#0D0D0D] max-w-md w-full p-6 space-y-4 animate-modal-pop">
            <h3 className="font-display font-black text-xl text-[#0D0D0D] uppercase">
              Báo cáo vi phạm tác phẩm
            </h3>
            <p className="text-xs font-mono text-[#525049]">
              Đơn báo cáo sẽ được gửi tới Ban quản trị Admin để kiểm duyệt bản quyền và nội dung.
            </p>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-[#0D0D0D] block">LÝ DO BÁO CÁO:</label>
              <select className="w-full bg-white border-2 border-[#0D0D0D] px-3 py-2 text-xs font-mono text-[#0D0D0D] focus:outline-none">
                <option>Vi phạm quyền sở hữu trí tuệ / Tác quyền</option>
                <option>Nội dung mạo danh nghệ sĩ khác</option>
                <option>Chất lượng âm thanh hỏng / File rác spam</option>
                <option>Lời bài hát chứa nội dung phản cảm</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-[#0D0D0D] block">DẪN CHỨNG / GHI CHÚ:</label>
              <textarea
                placeholder="Link tác phẩm gốc hoặc mô tả chi tiết vi phạm..."
                rows={3}
                className="w-full bg-white border-2 border-[#0D0D0D] p-3 text-xs font-mono text-[#0D0D0D] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowReportModal(false)}
                className="neo-btn-outline px-4 py-2 text-xs font-mono uppercase font-bold active:translate-x-0.5 active:translate-y-0.5"
              >
                Hủy bỏ
              </button>
              <button
                onClick={() => {
                  alert('Cảm ơn bạn! Đơn báo cáo đã được tiếp nhận tại Trung tâm Kiểm duyệt.');
                  setShowReportModal(false);
                }}
                className="px-5 py-2 bg-red-600 text-white font-mono text-xs font-bold uppercase border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] hover:bg-red-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-120"
              >
                Gửi báo cáo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── 2. Album Detail Page (/album/:id) ───────────────────────────────────────
export const AlbumDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { playSong } = usePlayerStore();

  const album = MOCK_ALBUMS.find((a) => a.id === Number(id)) || MOCK_ALBUMS[0];
  const albumTracks = MOCK_SONGS.filter((s) => s.albumId === album.id);
  const tracksToUse = albumTracks.length > 0 ? albumTracks : MOCK_SONGS.slice(0, 4);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-8 select-none">
      <button
        onClick={() => navigate(-1)}
        className="neo-btn-outline px-3.5 py-1.5 text-xs font-mono font-bold uppercase flex items-center gap-2 active:translate-x-0.5 active:translate-y-0.5"
      >
        <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
        <span>Quay lại</span>
      </button>

      <div className="neo-card p-6 sm:p-8 border-2 border-[#0D0D0D] shadow-[5px_5px_0px_#0D0D0D] flex flex-col md:flex-row items-center md:items-end gap-8 bg-white animate-reveal">
        <div className="w-48 sm:w-56 h-48 sm:h-56 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] flex-shrink-0 overflow-hidden bg-[#0D0D0D]">
          <img
            src={album.coverUrl}
            alt={album.title}
            className="w-full h-full object-cover neo-img-zoom"
          />
        </div>
        <div className="space-y-3 flex-1 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE]">
              ALBUM MASTERED // {album.genre}
            </span>
            <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-[#0D0D0D]">
              {album.releaseYear}
            </span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-5xl text-[#0D0D0D] uppercase tracking-tight">
            {album.title}
          </h1>
          <p className="text-xs sm:text-sm font-mono text-[#525049]">
            NGHỆ SĨ: <span className="font-bold text-[#0D0D0D]">{album.artist}</span> • {album.trackCount} TÁC PHẨM
          </p>
          <p className="text-xs text-[#525049] max-w-xl leading-relaxed font-sans-ui">{album.description}</p>
          <div className="pt-2 flex items-center justify-center md:justify-start gap-3">
            <button
              onClick={() => playSong(tracksToUse[0], tracksToUse)}
              className="neo-btn px-6 py-2.5 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>Phát tất cả Album</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tracklist Table */}
      <div className="space-y-3 animate-reveal">
        <div className="border-b-2 border-[#0D0D0D] pb-2">
          <h2 className="font-display font-black text-xl text-[#0D0D0D] uppercase tracking-tight">
            Danh sách tác phẩm trong Album
          </h2>
        </div>
        <div className="border-2 border-[#0D0D0D] bg-white divide-y-2 divide-[#0D0D0D]">
          {tracksToUse.map((track, idx) => (
            <div
              key={track.id}
              onClick={() => playSong(track, tracksToUse)}
              className="neo-track-row p-3.5 hover:bg-[#FAF8F2] flex items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-bold text-[#525049] w-6 text-center">{idx + 1}</span>
                <div>
                  <p className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors duration-140">
                    {track.title}
                  </p>
                  <p className="font-mono text-[11px] text-[#525049] mt-0.5">{track.artist}</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-[#0D0D0D]">{formatTime(track.duration)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── 3. Artist Detail Page (/artist/:id) ─────────────────────────────────────
export const ArtistDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { playSong } = usePlayerStore();
  const artist = MOCK_ARTISTS.find((a) => a.id === Number(id)) || MOCK_ARTISTS[0];
  const [isFollowing, setIsFollowing] = useState(false);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-8 select-none">
      <button
        onClick={() => navigate(-1)}
        className="neo-btn-outline px-3.5 py-1.5 text-xs font-mono font-bold uppercase flex items-center gap-2 active:translate-x-0.5 active:translate-y-0.5"
      >
        <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
        <span>Quay lại</span>
      </button>

      {/* Banner */}
      <div className="relative border-2 border-[#0D0D0D] shadow-[5px_5px_0px_#0D0D0D] overflow-hidden h-64 sm:h-80 bg-[#0D0D0D] animate-reveal">
        <img src={artist.bannerUrl} alt={artist.name} className="w-full h-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex items-end p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 text-white text-center sm:text-left w-full">
            <div className="w-24 sm:w-28 h-24 sm:h-28 border-2 border-white shadow-[3px_3px_0px_#FF3700] overflow-hidden flex-shrink-0 bg-black">
              <img
                src={artist.avatarUrl}
                alt={artist.name}
                className="w-full h-full object-cover neo-img-zoom"
              />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-white text-[9.5px]">
                  NGHỆ SĨ XÁC THỰC
                </span>
                <CheckCircle2 className="w-4 h-4 text-[#FF3700]" />
              </div>
              <h1 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-white">{artist.name}</h1>
              <p className="text-xs text-white/70 font-mono">
                {artist.monthlyListeners.toLocaleString()} người nghe hàng tháng • {artist.followers.toLocaleString()} theo dõi
              </p>
            </div>
            <button
              onClick={() => setIsFollowing(!isFollowing)}
              className={`sm:ml-auto px-5 py-2 font-mono text-xs font-bold uppercase transition-all duration-120 border-2 border-white active:translate-x-0.5 active:translate-y-0.5 ${
                isFollowing ? 'bg-[#FF3700] text-[#0D0D0D] shadow-[2px_2px_0px_white]' : 'bg-white text-[#0D0D0D] shadow-[2px_2px_0px_#FF3700] hover:bg-[#FF3700]'
              }`}
            >
              {isFollowing ? 'Đang theo dõi ✓' : '+ Theo dõi'}
            </button>
          </div>
        </div>
      </div>

      {/* Bio and Popular Tracks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-reveal">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-display font-black text-xl text-[#0D0D0D] uppercase tracking-tight border-b-2 border-[#0D0D0D] pb-2">
            Tác phẩm tiêu biểu (Pinned & Top)
          </h2>
          <div className="border-2 border-[#0D0D0D] bg-white divide-y-2 divide-[#0D0D0D]">
            {MOCK_SONGS.slice(0, 5).map((song, i) => (
              <div
                key={song.id}
                onClick={() => playSong(song, MOCK_SONGS)}
                className="neo-track-row p-3.5 hover:bg-[#FAF8F2] flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-[#525049] w-5 text-center">{i + 1}</span>
                  <div className="w-10 h-10 border border-[#0D0D0D] overflow-hidden bg-[#0D0D0D] flex-shrink-0">
                    <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover neo-img-zoom" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors duration-140">
                      {song.title}
                    </p>
                    <p className="font-mono text-[11px] text-[#525049] mt-0.5">{song.album}</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#0D0D0D]">{formatTime(song.duration)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <h2 className="font-display font-black text-xl text-[#0D0D0D] uppercase tracking-tight border-b-2 border-[#0D0D0D] pb-2">
            Tiểu sử nghệ sĩ
          </h2>
          <div className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] space-y-3 bg-white">
            <p className="text-xs text-[#0D0D0D] leading-relaxed font-sans-ui">{artist.bio}</p>
            <div className="pt-3 border-t-2 border-[#0D0D0D] space-y-1.5">
              <span className="text-[10px] font-mono text-[#525049] font-bold uppercase tracking-wider block">
                DÒNG NHẠC ĐẠI DIỆN:
              </span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {artist.genres.map((g) => (
                  <span key={g} className="neo-badge bg-[#F4F3EE] text-[#0D0D0D] border-[#0D0D0D] text-[10px]">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── 4. Playlist Detail & Management (/playlist/:id) ─────────────────────────
export const PlaylistDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { playSong } = usePlayerStore();
  const initialPlaylist = MOCK_PLAYLISTS.find((p) => p.id === Number(id)) || MOCK_PLAYLISTS[0];

  const [playlistTitle, setPlaylistTitle] = useState(initialPlaylist.title);
  const [playlistDesc, setPlaylistDesc] = useState(initialPlaylist.description);
  const [tracks, setTracks] = useState<Song[]>(() => {
    const list = MOCK_SONGS.filter((s) => initialPlaylist.songIds.includes(s.id));
    return list.length > 0 ? list : MOCK_SONGS.slice(0, 5);
  });

  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTitle, setEditTitle] = useState(playlistTitle);
  const [editDesc, setEditDesc] = useState(playlistDesc);

  const handleMoveUp = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (index === 0) return;
    const newTracks = [...tracks];
    const temp = newTracks[index - 1];
    newTracks[index - 1] = newTracks[index];
    newTracks[index] = temp;
    setTracks(newTracks);
  };

  const handleMoveDown = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (index === tracks.length - 1) return;
    const newTracks = [...tracks];
    const temp = newTracks[index + 1];
    newTracks[index + 1] = newTracks[index];
    newTracks[index] = temp;
    setTracks(newTracks);
  };

  const handleRemoveTrack = (trackId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setTracks(tracks.filter((t) => t.id !== trackId));
  };

  const handleAddTrack = (song: Song) => {
    if (tracks.some((t) => t.id === song.id)) return;
    setTracks([...tracks, song]);
    setShowAddModal(false);
  };

  const handleSaveMetadata = (e: React.FormEvent) => {
    e.preventDefault();
    setPlaylistTitle(editTitle);
    setPlaylistDesc(editDesc);
    setShowEditModal(false);
  };

  const handleDeletePlaylist = () => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa playlist "${playlistTitle}"?`)) {
      alert(`Đã xóa playlist "${playlistTitle}" khỏi thư viện.`);
      navigate('/library');
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-8 select-none">
      <button
        onClick={() => navigate(-1)}
        className="neo-btn-outline px-3.5 py-1.5 text-xs font-mono font-bold uppercase flex items-center gap-2"
      >
        <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
        <span>Quay lại</span>
      </button>

      {/* Playlist Header */}
      <div className="neo-card p-6 sm:p-8 border-2 border-[#0D0D0D] shadow-[5px_5px_0px_#0D0D0D] flex flex-col md:flex-row items-center md:items-end gap-8 bg-white">
        <img
          src={initialPlaylist.coverUrl}
          alt={playlistTitle}
          className="w-48 sm:w-56 h-48 sm:h-56 object-cover border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] flex-shrink-0 bg-[#0D0D0D]"
        />
        <div className="space-y-3 flex-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE]">
              {initialPlaylist.isOfficial ? 'PLAYLIST TUYỂN CHỌN' : 'PLAYLIST CÁ NHÂN'}
            </span>
          </div>

          <h1 className="font-display font-black text-3xl sm:text-5xl text-[#0D0D0D] uppercase tracking-tight">
            {playlistTitle}
          </h1>
          <p className="text-xs sm:text-sm font-mono text-[#525049]">
            BIÊN TẬP: {initialPlaylist.curator} • {tracks.length} BÀI HÁT • {initialPlaylist.followerCount.toLocaleString()} THEO DÕI
          </p>
          <p className="text-xs text-[#525049] max-w-xl leading-relaxed font-sans-ui">{playlistDesc}</p>

          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <button
              onClick={() => {
                if (tracks.length > 0) playSong(tracks[0], tracks);
              }}
              className="neo-btn px-6 py-2.5 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>Phát Playlist</span>
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="neo-btn-outline px-4 py-2.5 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm bài hát</span>
            </button>

            <button
              onClick={() => {
                setEditTitle(playlistTitle);
                setEditDesc(playlistDesc);
                setShowEditModal(true);
              }}
              className="p-2.5 border-2 border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-[#FF3700] shadow-[2px_2px_0px_#0D0D0D] transition-colors"
              title="Chỉnh sửa playlist"
            >
              <Edit3 className="w-4 h-4" />
            </button>

            <button
              onClick={handleDeletePlaylist}
              className="p-2.5 border-2 border-[#0D0D0D] bg-white text-[#0D0D0D] hover:bg-red-600 hover:text-white shadow-[2px_2px_0px_#0D0D0D] transition-colors"
              title="Xóa playlist này"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tracks in Playlist */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b-2 border-[#0D0D0D] pb-2">
          <h2 className="font-display font-black text-xl text-[#0D0D0D] uppercase tracking-tight">
            Danh sách bài hát ({tracks.length})
          </h2>
          <span className="text-xs font-mono text-[#525049] font-bold">
            [ SỬ DỤNG MŨI TÊN ĐỂ THAY ĐỔI THỨ TỰ PHÁT ]
          </span>
        </div>

        <div className="border-2 border-[#0D0D0D] bg-white divide-y-2 divide-[#0D0D0D]">
          {tracks.length === 0 ? (
            <div className="p-12 text-center text-xs font-mono text-[#525049] space-y-3">
              <p>Playlist này chưa có bản thu nào.</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="neo-btn px-4 py-2 text-xs font-mono uppercase font-bold"
              >
                + Thêm bản thu ngay
              </button>
            </div>
          ) : (
            tracks.map((track, idx) => (
              <div
                key={`${track.id}-${idx}`}
                onClick={() => playSong(track, tracks)}
                className="neo-track-row p-3.5 hover:bg-[#FAF8F2] flex items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="font-mono text-xs font-bold text-[#525049] w-6 text-center">{idx + 1}</span>
                  <div className="w-10 h-10 border border-[#0D0D0D] overflow-hidden bg-[#0D0D0D] flex-shrink-0">
                    <img src={track.coverUrl} alt={track.title} className="w-10 h-10 object-cover neo-img-zoom" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors duration-140 truncate">
                      {track.title}
                    </p>
                    <p className="font-mono text-[11px] text-[#525049] mt-0.5 truncate">{track.artist}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      disabled={idx === 0}
                      onClick={(e) => handleMoveUp(idx, e)}
                      className="p-1 border border-transparent hover:border-[#0D0D0D] hover:bg-white disabled:opacity-20 active:translate-y-[-1px] transition-all duration-120"
                      title="Chuyển lên"
                    >
                      <ChevronUp className="w-4 h-4 stroke-[2.5]" />
                    </button>
                    <button
                      disabled={idx === tracks.length - 1}
                      onClick={(e) => handleMoveDown(idx, e)}
                      className="p-1 border border-transparent hover:border-[#0D0D0D] hover:bg-white disabled:opacity-20 active:translate-y-[1px] transition-all duration-120"
                      title="Chuyển xuống"
                    >
                      <ChevronDown className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>

                  <span className="font-mono text-xs font-bold text-[#0D0D0D] w-12 text-right">
                    {formatTime(track.duration)}
                  </span>

                  <button
                    onClick={(e) => handleRemoveTrack(track.id, e)}
                    className="p-1.5 border border-transparent hover:border-[#0D0D0D] hover:bg-red-600 hover:text-white active:scale-90 transition-all duration-120"
                    title="Gỡ khỏi playlist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Edit Playlist Metadata Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveMetadata} className="bg-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[6px_6px_0px_#0D0D0D] max-w-md w-full p-6 space-y-4 animate-modal-pop">
            <h3 className="font-display font-black text-xl text-[#0D0D0D] uppercase">
              Chỉnh sửa thông tin Playlist
            </h3>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-[#0D0D0D]">TÊN PLAYLIST:</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full bg-white border-2 border-[#0D0D0D] px-3 py-2 text-xs font-mono text-[#0D0D0D] focus:outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-[#0D0D0D]">MÔ TẢ NGẮN:</label>
              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                rows={3}
                className="w-full bg-white border-2 border-[#0D0D0D] p-3 text-xs font-mono text-[#0D0D0D] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="neo-btn-outline px-4 py-2 text-xs font-mono uppercase font-bold active:translate-x-0.5 active:translate-y-0.5"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="neo-btn px-5 py-2 text-xs font-mono uppercase font-bold"
              >
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Track to Playlist Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[6px_6px_0px_#0D0D0D] max-w-lg w-full p-6 space-y-4 max-h-[85vh] flex flex-col animate-modal-pop">
            <div className="flex items-center justify-between pb-2 border-b-2 border-[#0D0D0D]">
              <h3 className="font-display font-black text-lg text-[#0D0D0D] uppercase">
                Thêm bài hát vào "{playlistTitle}"
              </h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 border border-[#0D0D0D] bg-white hover:bg-[#FF3700] active:scale-90 transition-all duration-120">
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 divide-y-2 divide-[#0D0D0D] border-2 border-[#0D0D0D] bg-white">
              {MOCK_SONGS.map((song) => {
                const isAlreadyIn = tracks.some((t) => t.id === song.id);
                return (
                  <div key={song.id} className="neo-track-row p-3 hover:bg-[#FAF8F2] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 border border-[#0D0D0D] overflow-hidden bg-[#0D0D0D] flex-shrink-0">
                        <img src={song.coverUrl} alt={song.title} className="w-10 h-10 object-cover neo-img-zoom" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] truncate">{song.title}</p>
                        <p className="font-mono text-[11px] text-[#525049] truncate">{song.artist}</p>
                      </div>
                    </div>
                    <button
                      disabled={isAlreadyIn}
                      onClick={() => handleAddTrack(song)}
                      className={`px-3 py-1 font-mono text-xs font-bold uppercase transition-all duration-120 border border-[#0D0D0D] active:translate-x-0.5 active:translate-y-0.5 ${
                        isAlreadyIn
                          ? 'bg-[#EBE9E1] text-[#828075] cursor-not-allowed'
                          : 'neo-btn'
                      }`}
                    >
                      {isAlreadyIn ? 'Đã có' : '+ Thêm'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── 5. Library Page (/library) ──────────────────────────────────────────────
export const LibraryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'liked' | 'playlists' | 'albums' | 'history'>('liked');
  const { playSong, likedSongIds } = usePlayerStore();
  const likedSongs = MOCK_SONGS.filter((s) => likedSongIds.includes(s.id));

  const [playlists, setPlaylists] = useState(MOCK_PLAYLISTS);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newPl = {
      id: Date.now(),
      title: newTitle.trim(),
      description: newDesc.trim() || 'Playlist cá nhân tạo trên Sonora.',
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop',
      curator: 'An Vũ (Me)',
      trackCount: 0,
      followerCount: 1,
      isOfficial: false,
      songIds: []
    };

    setPlaylists([newPl, ...playlists]);
    setNewTitle('');
    setNewDesc('');
    setShowCreateModal(false);
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#0D0D0D] pb-4">
        <div>
          <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE] mb-2 block w-fit">
            BỘ SƯU TẬP CỦA BẠN
          </span>
          <h1 className="font-display font-black text-3xl sm:text-5xl text-[#0D0D0D] uppercase tracking-tight">
            Thư viện cá nhân
          </h1>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="neo-btn px-4 py-2 text-xs font-mono uppercase font-bold flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Tạo Playlist mới</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-[#0D0D0D] pb-3 text-xs font-mono font-bold animate-reveal">
        <button
          onClick={() => setActiveTab('liked')}
          className={`px-3.5 py-1.5 border-2 border-[#0D0D0D] transition-all duration-140 uppercase active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
            activeTab === 'liked'
              ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
              : 'bg-white text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
          }`}
        >
          ĐÃ THÍCH ({likedSongs.length})
        </button>
        <button
          onClick={() => setActiveTab('playlists')}
          className={`px-3.5 py-1.5 border-2 border-[#0D0D0D] transition-all duration-140 uppercase active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
            activeTab === 'playlists'
              ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
              : 'bg-white text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
          }`}
        >
          PLAYLIST CỦA TÔI ({playlists.length})
        </button>
        <button
          onClick={() => setActiveTab('albums')}
          className={`px-3.5 py-1.5 border-2 border-[#0D0D0D] transition-all duration-140 uppercase active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
            activeTab === 'albums'
              ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
              : 'bg-white text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
          }`}
        >
          ALBUM ĐÃ LƯU ({MOCK_ALBUMS.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-3.5 py-1.5 border-2 border-[#0D0D0D] transition-all duration-140 uppercase active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
            activeTab === 'history'
              ? 'bg-[#0D0D0D] text-[#F4F3EE] shadow-[2px_2px_0px_#FF3700]'
              : 'bg-white text-[#0D0D0D] shadow-[1px_1px_0px_#0D0D0D] hover:bg-[#F4F3EE] hover:border-[#FF3700]'
          }`}
        >
          LỊCH SỬ PHÁT GẦN ĐÂY
        </button>
      </div>

      {activeTab === 'liked' && (
        <div className="border-2 border-[#0D0D0D] bg-white divide-y-2 divide-[#0D0D0D] animate-reveal">
          {likedSongs.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-[#525049]">Chưa có bài hát nào được thích.</div>
          ) : (
            likedSongs.map((track, i) => (
              <div
                key={track.id}
                onClick={() => playSong(track, likedSongs)}
                className="neo-track-row p-3.5 hover:bg-[#FAF8F2] flex items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-[#525049] w-6 text-center">{i + 1}</span>
                  <div className="w-10 h-10 border border-[#0D0D0D] overflow-hidden bg-[#0D0D0D] flex-shrink-0">
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover neo-img-zoom" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors duration-140">
                      {track.title}
                    </p>
                    <p className="font-mono text-[11px] text-[#525049] mt-0.5">{track.artist}</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#0D0D0D]">{formatTime(track.duration)}</span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'playlists' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 animate-reveal">
          {playlists.map((pl) => (
            <NavLink
              to={`/playlist/${pl.id}`}
              key={pl.id}
              className="neo-card p-4 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] group block"
            >
              <div className="w-full aspect-square border border-[#0D0D0D] overflow-hidden mb-3 bg-[#0D0D0D]">
                <img src={pl.coverUrl} alt={pl.title} className="w-full h-full object-cover neo-img-zoom" />
              </div>
              <h3 className="font-display font-black text-sm uppercase text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors duration-140 truncate">{pl.title}</h3>
              <p className="font-mono text-xs text-[#525049] mt-0.5">{pl.trackCount} bài hát • {pl.curator}</p>
            </NavLink>
          ))}
        </div>
      )}

      {activeTab === 'albums' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 animate-reveal">
          {MOCK_ALBUMS.map((alb) => (
            <NavLink
              to={`/album/${alb.id}`}
              key={alb.id}
              className="neo-card p-4 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] group block"
            >
              <div className="w-full aspect-square border border-[#0D0D0D] overflow-hidden mb-3 bg-[#0D0D0D]">
                <img src={alb.coverUrl} alt={alb.title} className="w-full h-full object-cover neo-img-zoom" />
              </div>
              <h3 className="font-display font-black text-sm uppercase text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors duration-140 truncate">{alb.title}</h3>
              <p className="font-mono text-xs text-[#525049] mt-0.5">{alb.artist} • {alb.releaseYear}</p>
            </NavLink>
          ))}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="border-2 border-[#0D0D0D] bg-white divide-y-2 divide-[#0D0D0D] animate-reveal">
          {MOCK_SONGS.slice(0, 4).map((track, i) => (
            <div
              key={track.id}
              onClick={() => playSong(track, MOCK_SONGS)}
              className="neo-track-row p-3.5 hover:bg-[#FAF8F2] flex items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-[#525049] w-6 text-center">{i + 1}</span>
                <div className="w-10 h-10 border border-[#0D0D0D] overflow-hidden bg-[#0D0D0D] flex-shrink-0">
                  <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover neo-img-zoom" />
                </div>
                <div>
                  <p className="font-display font-bold text-xs sm:text-sm text-[#0D0D0D] group-hover:text-[#FF3700] transition-colors duration-140">
                    {track.title}
                  </p>
                  <p className="font-mono text-[11px] text-[#525049] mt-0.5">{track.artist}</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-[#0D0D0D]">{formatTime(track.duration)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreatePlaylist} className="bg-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[6px_6px_0px_#0D0D0D] max-w-md w-full p-6 space-y-4 animate-modal-pop">
            <h3 className="font-display font-black text-xl text-[#0D0D0D] uppercase">
              Tạo Playlist cá nhân mới
            </h3>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-[#0D0D0D]">TÊN PLAYLIST:</label>
              <input
                type="text"
                placeholder="Ví dụ: Đêm mưa ngõ vắng..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-white border-2 border-[#0D0D0D] px-3 py-2 text-xs font-mono text-[#0D0D0D] focus:outline-none"
                required
                autoFocus
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-[#0D0D0D]">MÔ TẢ CẢM XÚC:</label>
              <textarea
                placeholder="Vài dòng cảm nhận hoặc chủ đề tuyển tập..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={3}
                className="w-full bg-white border-2 border-[#0D0D0D] p-3 text-xs font-mono text-[#0D0D0D] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="neo-btn-outline px-4 py-2 text-xs font-mono uppercase font-bold active:translate-x-0.5 active:translate-y-0.5"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="neo-btn px-5 py-2 text-xs font-mono uppercase font-bold"
              >
                Tạo Playlist
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

// ─── 6. Settings Page (/settings) ───────────────────────────────────────────
export const SettingsPage: React.FC = () => {
  const [notifyNewMusic, setNotifyNewMusic] = useState(true);
  const [notifyStudio, setNotifyStudio] = useState(true);

  return (
    <div className="max-w-[840px] mx-auto px-4 sm:px-8 py-8 space-y-8 select-none">
      <div className="border-b-2 border-[#0D0D0D] pb-3">
        <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE] mb-2 block w-fit">
          QUẢN TRỊ TÀI KHOẢN
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl text-[#0D0D0D] uppercase tracking-tight">
          Cài đặt hệ thống
        </h1>
      </div>

      <div className="neo-card p-6 sm:p-8 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-6 bg-white">
        <h2 className="font-display font-black text-lg text-[#0D0D0D] uppercase border-b-2 border-[#0D0D0D] pb-2">
          Thông tin cá nhân // Profile Data
        </h2>
        <div className="flex items-center gap-5">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
            alt="avatar"
            className="w-16 h-16 border-2 border-[#0D0D0D] object-cover"
          />
          <button className="neo-btn-outline px-4 py-1.5 text-xs font-mono uppercase font-bold">
            Thay đổi ảnh đại diện
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-mono font-bold text-[#0D0D0D]">TÊN HIỂN THỊ:</label>
            <input
              type="text"
              defaultValue="An Vũ"
              className="w-full bg-[#F4F3EE] border-2 border-[#0D0D0D] px-3 py-2 text-xs font-mono text-[#0D0D0D]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-mono font-bold text-[#0D0D0D]">EMAIL ĐĂNG KÝ:</label>
            <input
              type="email"
              disabled
              defaultValue="anvu.analog@sonora.audio"
              className="w-full bg-[#EBE9E1] border-2 border-[#0D0D0D] px-3 py-2 text-xs font-mono text-[#525049]"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-mono font-bold text-[#0D0D0D]">TIỂU SỬ (BIO):</label>
          <textarea
            defaultValue="Người sưu tầm đĩa than và đam mê âm thanh analog ấm áp."
            rows={2}
            className="w-full bg-[#F4F3EE] border-2 border-[#0D0D0D] p-3 text-xs font-mono text-[#0D0D0D]"
          />
        </div>
      </div>

      {/* Security & Password */}
      <div className="neo-card p-6 sm:p-8 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-4 bg-white">
        <h2 className="font-display font-black text-lg text-[#0D0D0D] uppercase border-b-2 border-[#0D0D0D] pb-2">
          Bảo mật & Đổi mật khẩu
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="password"
            placeholder="Mật khẩu hiện tại"
            className="bg-[#F4F3EE] border-2 border-[#0D0D0D] px-3 py-2 text-xs font-mono"
          />
          <input
            type="password"
            placeholder="Mật khẩu mới"
            className="bg-[#F4F3EE] border-2 border-[#0D0D0D] px-3 py-2 text-xs font-mono"
          />
        </div>
        <button className="neo-btn px-5 py-2 text-xs font-mono uppercase font-bold">
          Cập nhật mật khẩu
        </button>
      </div>

      {/* Notifications settings */}
      <div className="neo-card p-6 sm:p-8 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-4 bg-white">
        <h2 className="font-display font-black text-lg text-[#0D0D0D] uppercase border-b-2 border-[#0D0D0D] pb-2">
          Tùy chỉnh Thông báo
        </h2>
        <div className="space-y-3 font-mono text-xs">
          <label className="flex items-center justify-between cursor-pointer border-b border-[#0D0D0D]/20 pb-2">
            <span>Nhận thông báo khi nghệ sĩ bạn theo dõi ra bài hát mới</span>
            <input
              type="checkbox"
              checked={notifyNewMusic}
              onChange={() => setNotifyNewMusic(!notifyNewMusic)}
              className="accent-[#FF3700] w-4 h-4 border-2 border-black"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span>Nhận thông báo biến động gói cước và quyền Studio</span>
            <input
              type="checkbox"
              checked={notifyStudio}
              onChange={() => setNotifyStudio(!notifyStudio)}
              className="accent-[#FF3700] w-4 h-4 border-2 border-black"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

// ─── 7. Subscription & Payment Page (/subscription) ──────────────────────────
export const SubscriptionPage: React.FC = () => {
  const [showQrModal, setShowQrModal] = useState(false);

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-8 space-y-10 select-none">
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-[#0D0D0D] font-bold">
          CREATOR & ARTIST PLANS
        </span>
        <h1 className="font-display font-black text-4xl sm:text-5xl text-[#0D0D0D] uppercase tracking-tight">
          Nâng cấp Sonora Artist Studio
        </h1>
        <p className="text-xs sm:text-sm font-mono text-[#525049]">
          Kích hoạt quyền phát hành nhạc, upload lời karaoke đồng bộ, và nhận số liệu phân tích khán giả chuyên nghiệp.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
        {/* Tier 1: Free Listener */}
        <div className="neo-card p-8 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-6 bg-white flex flex-col justify-between">
          <div>
            <h3 className="font-display font-black text-xl text-[#0D0D0D] uppercase">Sonora Listener</h3>
            <p className="text-xs font-mono text-[#525049] mt-1">Dành cho người yêu âm nhạc và thính giả phổ thông</p>
            <div className="mt-4 font-mono text-3xl font-bold text-[#0D0D0D]">MIỄN PHÍ</div>
          </div>
          <ul className="space-y-2.5 text-xs font-mono text-[#0D0D0D]">
            <li className="flex items-center gap-2">✓ Nghe nhạc chất lượng cao 320kbps</li>
            <li className="flex items-center gap-2">✓ Xem lời bài hát đồng bộ thời gian thực</li>
            <li className="flex items-center gap-2">✓ Tạo và chia sẻ playlist cá nhân</li>
            <li className="flex items-center gap-2 text-[#828075]">✕ Không có quyền đăng tải tác phẩm</li>
            <li className="flex items-center gap-2 text-[#828075]">✕ Không có dashboard phân tích khán giả</li>
          </ul>
          <button disabled className="w-full py-2.5 border-2 border-[#0D0D0D] text-xs font-mono font-bold uppercase text-[#828075] bg-[#EBE9E1]">
            Gói hiện tại của bạn
          </button>
        </div>

        {/* Tier 2: Pro Artist in Inverted Swiss Color Block */}
        <div className="p-8 bg-[#0D0D0D] text-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[5px_5px_0px_#FF3700] space-y-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-4 right-4 neo-badge bg-[#FF3700] text-[#0D0D0D] border-white text-[9.5px]">
            ĐỀ XUẤT NGHỆ SĨ
          </div>
          <div>
            <h3 className="font-display font-black text-xl text-white uppercase">Sonora Artist Pro</h3>
            <p className="text-xs font-mono text-white/70 mt-1">Dành cho nhạc sĩ, ban nhạc và nhà sản xuất độc lập</p>
            <div className="mt-4 font-mono text-3xl font-bold text-[#FF3700]">
              199.000₫ <span className="text-xs font-normal text-white/60">/ tháng</span>
            </div>
          </div>
          <ul className="space-y-2.5 text-xs font-mono text-white/90">
            <li className="flex items-center gap-2">✓ Đăng tải không giới hạn bài hát & Album/EP</li>
            <li className="flex items-center gap-2">✓ Công cụ đồng bộ lời bài hát (.LRC editor)</li>
            <li className="flex items-center gap-2">✓ Trang nghệ sĩ có tích xanh xác thực</li>
            <li className="flex items-center gap-2">✓ Dashboard biểu đồ người nghe & follower</li>
            <li className="flex items-center gap-2">✓ Hỗ trợ kỹ thuật mastering và phân phối</li>
          </ul>
          <button
            onClick={() => setShowQrModal(true)}
            className="w-full py-3 bg-[#FF3700] text-[#0D0D0D] border-2 border-white text-xs font-mono font-bold uppercase hover:bg-white shadow-[2px_2px_0px_white] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-120"
          >
            Nâng cấp ngay qua VietQR
          </button>
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="max-w-3xl mx-auto space-y-3 pt-4 animate-reveal">
        <h2 className="font-display font-black text-lg text-[#0D0D0D] uppercase tracking-tight">Lịch sử giao dịch</h2>
        <div className="border-2 border-[#0D0D0D] bg-white divide-y-2 divide-[#0D0D0D] text-xs font-mono">
          <div className="p-3.5 flex items-center justify-between text-[#0D0D0D]">
            <span className="font-bold">MÃ: #SNR-9812</span>
            <span>GÓI ARTIST PRO (1 THÁNG)</span>
            <span className="text-emerald-700 font-bold">THÀNH CÔNG ✓</span>
            <span className="font-bold">199.000₫</span>
          </div>
        </div>
      </div>

      {/* VietQR Payment Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[6px_6px_0px_#0D0D0D] max-w-sm w-full p-6 space-y-4 text-center animate-modal-pop">
            <h3 className="font-display font-black text-xl text-[#0D0D0D] uppercase">
              Quét mã VietQR để thanh toán
            </h3>
            <p className="text-xs font-mono text-[#525049]">
              Tự động nâng cấp quyền Nghệ sĩ ngay sau khi nhận giao dịch thành công.
            </p>
            {/* VietQR Container */}
            <div className="w-56 h-56 mx-auto bg-white p-3 border-2 border-[#0D0D0D] shadow-[3px_3px_0px_#0D0D0D] flex flex-col items-center justify-center space-y-2">
              <QrCode className="w-36 h-36 text-[#0D0D0D]" />
              <span className="font-mono text-xs font-bold text-[#FF3700]">199.000 VND</span>
            </div>
            <div className="text-xs font-mono text-[#525049]">
              THỜI GIAN GIỮ MÃ: <span className="font-bold text-[#0D0D0D]">09:45</span>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowQrModal(false)}
                className="neo-btn-outline flex-1 py-2 text-xs font-mono uppercase font-bold active:translate-x-0.5 active:translate-y-0.5"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  alert('Thanh toán thành công! Chúc mừng bạn đã được nâng cấp quyền Artist Studio.');
                  setShowQrModal(false);
                }}
                className="neo-btn flex-1 py-2 text-xs font-mono uppercase font-bold"
              >
                Giả lập đã thanh toán
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
