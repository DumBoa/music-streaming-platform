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
  Disc3,
  MessageSquare,
  Trash2,
  Send,
  QrCode,
  CheckCircle2,
  Edit3,
  Plus,
  ChevronUp,
  ChevronDown,
  X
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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-10">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-[#7C766C] hover:text-[#1A1815] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại</span>
      </button>

      {/* Main Track Hero Header */}
      <div className="flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8 bg-white/70 p-6 sm:p-8 rounded-3xl border border-[#DDD6C8] shadow-sm">
        <div className="w-48 sm:w-56 h-48 sm:h-56 rounded-2xl overflow-hidden border border-[#E0DACE] shadow-lg flex-shrink-0">
          <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
        </div>

        <div className="space-y-3 flex-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1815] text-[#F5F2EB] text-[11px] font-mono uppercase tracking-wider">
            <Disc3 className="w-3.5 h-3.5" />
            <span>Tác phẩm Đơn • {song.genre}</span>
          </div>

          <h1 className="font-serif-display font-bold text-3xl sm:text-4xl text-[#1A1815]">
            {song.title}
          </h1>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-sm text-[#655F54]">
            <NavLink to={`/artist/${song.artistId}`} className="font-semibold text-[#1A1815] hover:underline">
              {song.artist}
            </NavLink>
            <span>•</span>
            <NavLink to={`/album/${song.albumId}`} className="hover:underline">
              {song.album} ({song.releaseYear})
            </NavLink>
            <span>•</span>
            <span className="font-mono text-xs">{formatTime(song.duration)}</span>
            <span>•</span>
            <span className="font-mono text-xs">{song.plays.toLocaleString()} lượt stream</span>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <button
              onClick={() => {
                if (currentSong?.id === song.id) togglePlay();
                else playSong(song, MOCK_SONGS);
              }}
              className="px-6 py-2.5 rounded-full bg-[#1A1815] hover:bg-[#322F2A] text-[#F5F2EB] font-semibold text-sm flex items-center gap-2 shadow-sm transition-all"
            >
              {isThisPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Tạm dừng</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current translate-x-0.2" />
                  <span>Phát nhạc</span>
                </>
              )}
            </button>

            <button
              onClick={() => toggleLikeSong(song.id)}
              className={`p-2.5 rounded-full border border-[#DDD6C8] hover:border-[#1A1815] transition-colors ${
                isLiked ? 'text-[#C25E38] bg-[#C25E38]/10 border-[#C25E38]' : 'text-[#7C766C]'
              }`}
              title={isLiked ? 'Bỏ thích' : 'Thích bài hát'}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={() => addToQueue(song)}
              className="p-2.5 rounded-full border border-[#DDD6C8] hover:border-[#1A1815] text-[#7C766C] hover:text-[#1A1815] transition-colors"
              title="Thêm vào danh sách chờ"
            >
              <ListPlus className="w-4 h-4" />
            </button>

            <button
              onClick={toggleLyrics}
              className="px-4 py-2 rounded-full border border-[#DDD6C8] hover:border-[#1A1815] text-[13px] font-medium text-[#4A453C] hover:text-[#1A1815] transition-colors"
            >
              Xem lời Karaoke (.LRC)
            </button>

            <button
              onClick={handleShare}
              className="p-2.5 rounded-full border border-[#DDD6C8] hover:border-[#1A1815] text-[#7C766C] hover:text-[#1A1815] transition-colors relative"
              title="Sao chép liên kết chia sẻ"
            >
              <Share2 className="w-4 h-4" />
              {copyFeedback && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#1A1815] text-white text-[10px] font-mono rounded shadow">
                  Đã copy!
                </span>
              )}
            </button>

            <button
              onClick={() => setShowReportModal(true)}
              className="p-2.5 rounded-full border border-[#DDD6C8] hover:border-red-400 text-[#7C766C] hover:text-red-700 transition-colors"
              title="Báo cáo vi phạm bản quyền hoặc spam"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Discussion & Community Comments (UC7.3, UC7.4) */}
      <section className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#8C877D]" />
          <h2 className="font-serif-display font-bold text-xl text-[#1A1815]">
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
            className="flex-1 bg-white border border-[#DDD6C8] rounded-xl px-4 py-2.5 text-sm text-[#1A1815] placeholder:text-[#9B958A] focus:outline-none focus:border-[#1A1815]"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#1A1815] text-[#F5F2EB] text-sm font-medium hover:bg-[#322F2A] flex items-center gap-1.5 transition-colors"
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
              className="p-4 rounded-xl bg-white/70 border border-[#DDD6C8] flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <img src={c.avatar} alt={c.author} className="w-8 h-8 rounded-full object-cover" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-[#1A1815]">{c.author}</span>
                    <span className="font-mono text-[11px] text-[#9B958A]">{c.time}</span>
                  </div>
                  <p className="text-[13px] text-[#4A453C] mt-1 leading-relaxed">{c.content}</p>
                </div>
              </div>

              {c.isMe && (
                <button
                  onClick={() => handleDeleteComment(c.id)}
                  className="p-1 rounded text-[#9B958A] hover:text-red-700 hover:bg-red-50 transition-colors"
                  title="Xóa bình luận của bạn"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Report Modal (UC7.6) */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF7F0] border border-[#DDD6C8] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">
              Báo cáo vi phạm tác phẩm
            </h3>
            <p className="text-xs text-[#7C766C]">
              Đơn báo cáo sẽ được gửi tới Ban quản trị Admin để kiểm duyệt bản quyền và nội dung.
            </p>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#1A1815] block">Lý do báo cáo:</label>
              <select className="w-full bg-white border border-[#DDD6C8] rounded-xl px-3 py-2 text-sm text-[#1A1815]">
                <option>Vi phạm quyền sở hữu trí tuệ / Tác quyền</option>
                <option>Nội dung mạo danh nghệ sĩ khác</option>
                <option>Chất lượng âm thanh hỏng / File rác spam</option>
                <option>Lời bài hát chứa nội dung phản cảm</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#1A1815] block">Dẫn chứng / Ghi chú thêm:</label>
              <textarea
                placeholder="Link tác phẩm gốc hoặc mô tả chi tiết vi phạm..."
                rows={3}
                className="w-full bg-white border border-[#DDD6C8] rounded-xl p-3 text-sm text-[#1A1815] focus:outline-none focus:border-[#1A1815]"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 rounded-full border border-[#DDD6C8] text-xs font-medium text-[#4A453C]"
              >
                Hủy bỏ
              </button>
              <button
                onClick={() => {
                  alert('Cảm ơn bạn! Đơn báo cáo đã được tiếp nhận tại Trung tâm Kiểm duyệt.');
                  setShowReportModal(false);
                }}
                className="px-5 py-2 rounded-full bg-red-700 text-white text-xs font-semibold hover:bg-red-800 transition-colors"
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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-[#7C766C] hover:text-[#1A1815] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại</span>
      </button>

      <div className="flex flex-col md:flex-row items-center md:items-end gap-8 bg-white/70 p-6 sm:p-8 rounded-3xl border border-[#DDD6C8]">
        <img
          src={album.coverUrl}
          alt={album.title}
          className="w-48 sm:w-56 h-48 sm:h-56 rounded-2xl object-cover border border-[#E0DACE] shadow-lg flex-shrink-0"
        />
        <div className="space-y-3 flex-1 text-center md:text-left">
          <span className="px-3 py-1 rounded-full bg-[#1A1815] text-white text-[11px] font-mono uppercase tracking-wider">
            Album Mastered • {album.genre}
          </span>
          <h1 className="font-serif-display font-bold text-3xl sm:text-4xl text-[#1A1815]">
            {album.title}
          </h1>
          <p className="text-sm text-[#655F54]">
            Nghệ sĩ: <span className="font-semibold text-[#1A1815]">{album.artist}</span> • Phát hành: {album.releaseYear} • {album.trackCount} tác phẩm
          </p>
          <p className="text-xs text-[#7C766C] max-w-xl leading-relaxed">{album.description}</p>
          <div className="pt-2 flex items-center justify-center md:justify-start gap-3">
            <button
              onClick={() => playSong(tracksToUse[0], tracksToUse)}
              className="px-6 py-2.5 rounded-full bg-[#1A1815] text-white font-semibold text-sm flex items-center gap-2 shadow-sm hover:bg-[#322F2A] transition-all"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>Phát tất cả Album</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tracklist Table */}
      <div className="space-y-2">
        <h2 className="font-serif-display font-bold text-xl text-[#1A1815]">Danh sách tác phẩm trong Album</h2>
        <div className="bg-white border border-[#DDD6C8] rounded-2xl overflow-hidden divide-y divide-[#EAE5DA]">
          {tracksToUse.map((track, idx) => (
            <div
              key={track.id}
              onClick={() => playSong(track, tracksToUse)}
              className="p-3.5 hover:bg-[#FAF7F0] transition-colors flex items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs text-[#8C877D] w-5 text-center">{idx + 1}</span>
                <div>
                  <p className="text-sm font-semibold text-[#1A1815] group-hover:text-[#C25E38] transition-colors">{track.title}</p>
                  <p className="text-xs text-[#7C766C]">{track.artist}</p>
                </div>
              </div>
              <span className="font-mono text-xs text-[#8C877D]">{formatTime(track.duration)}</span>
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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-[#7C766C] hover:text-[#1A1815] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại</span>
      </button>

      {/* Banner */}
      <div className="relative rounded-3xl overflow-hidden h-64 sm:h-80 border border-[#DDD6C8] shadow-md">
        <img src={artist.bannerUrl} alt={artist.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 text-white text-center sm:text-left">
            <img
              src={artist.avatarUrl}
              alt={artist.name}
              className="w-24 sm:w-28 h-24 sm:h-28 rounded-full border-4 border-white/20 object-cover shadow-xl"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <span className="text-xs font-mono uppercase tracking-widest text-[#C25E38] font-bold">Nghệ sĩ xác thực</span>
                <CheckCircle2 className="w-4 h-4 text-[#C25E38]" />
              </div>
              <h1 className="font-serif-display font-bold text-3xl sm:text-4xl">{artist.name}</h1>
              <p className="text-xs text-white/70 font-mono">
                {artist.monthlyListeners.toLocaleString()} người nghe hàng tháng • {artist.followers.toLocaleString()} người theo dõi
              </p>
            </div>
            <button
              onClick={() => setIsFollowing(!isFollowing)}
              className={`sm:ml-auto px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                isFollowing ? 'bg-white/20 text-white' : 'bg-[#FAF7F0] text-[#1A1815] hover:bg-white'
              }`}
            >
              {isFollowing ? 'Đang theo dõi ✓' : '+ Theo dõi'}
            </button>
          </div>
        </div>
      </div>

      {/* Bio and Popular Tracks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-serif-display font-bold text-xl text-[#1A1815]">Tác phẩm tiêu biểu (Pinned & Top)</h2>
          <div className="bg-white border border-[#DDD6C8] rounded-2xl overflow-hidden divide-y divide-[#EAE5DA]">
            {MOCK_SONGS.slice(0, 5).map((song, i) => (
              <div
                key={song.id}
                onClick={() => playSong(song, MOCK_SONGS)}
                className="p-3.5 hover:bg-[#FAF7F0] transition-colors flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#8C877D] w-4">{i + 1}</span>
                  <img src={song.coverUrl} alt={song.title} className="w-10 h-10 rounded-lg object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-[#1A1815] group-hover:text-[#C25E38] transition-colors">{song.title}</p>
                    <p className="text-xs text-[#7C766C]">{song.album}</p>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#8C877D]">{formatTime(song.duration)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <h2 className="font-serif-display font-bold text-xl text-[#1A1815]">Tiểu sử nghệ sĩ</h2>
          <div className="p-6 rounded-2xl bg-white/70 border border-[#DDD6C8] space-y-3">
            <p className="text-xs text-[#4A453C] leading-relaxed">{artist.bio}</p>
            <div className="pt-2 border-t border-[#EAE5DA] space-y-1">
              <span className="text-[11px] font-mono text-[#8C877D] uppercase">Dòng nhạc đại diện:</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {artist.genres.map((g) => (
                  <span key={g} className="px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#DDD6C8] text-[11px] text-[#1A1815]">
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

// ─── 4. Playlist Detail & Management (/playlist/:id - UC5.2, UC5.3, UC5.4, UC5.5) ──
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

  // UC5.4: Reorder Tracks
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

  // UC5.3: Remove Track
  const handleRemoveTrack = (trackId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setTracks(tracks.filter((t) => t.id !== trackId));
  };

  // UC5.3: Add Track from library
  const handleAddTrack = (song: Song) => {
    if (tracks.some((t) => t.id === song.id)) return;
    setTracks([...tracks, song]);
    setShowAddModal(false);
  };

  // UC5.2: Save metadata
  const handleSaveMetadata = (e: React.FormEvent) => {
    e.preventDefault();
    setPlaylistTitle(editTitle);
    setPlaylistDesc(editDesc);
    setShowEditModal(false);
  };

  // UC5.5: Delete Playlist
  const handleDeletePlaylist = () => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa playlist "${playlistTitle}"?`)) {
      alert(`Đã xóa playlist "${playlistTitle}" khỏi thư viện.`);
      navigate('/library');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-[#7C766C] hover:text-[#1A1815] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại</span>
      </button>

      {/* Playlist Header */}
      <div className="flex flex-col md:flex-row items-center md:items-end gap-8 bg-white/70 p-6 sm:p-8 rounded-3xl border border-[#DDD6C8] shadow-xs">
        <img
          src={initialPlaylist.coverUrl}
          alt={playlistTitle}
          className="w-48 sm:w-56 h-48 sm:h-56 rounded-2xl object-cover border border-[#E0DACE] shadow-lg flex-shrink-0"
        />
        <div className="space-y-3 flex-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="px-3 py-1 rounded-full bg-[#1A1815] text-white text-[11px] font-mono uppercase tracking-wider">
              {initialPlaylist.isOfficial ? 'Playlist Tuyển Chọn' : 'Playlist Cá Nhân'}
            </span>
          </div>

          <h1 className="font-serif-display font-bold text-3xl sm:text-4xl text-[#1A1815]">
            {playlistTitle}
          </h1>
          <p className="text-sm text-[#655F54]">
            Biên tập: {initialPlaylist.curator} • {tracks.length} bài hát • {initialPlaylist.followerCount.toLocaleString()} người lưu
          </p>
          <p className="text-xs text-[#7C766C] max-w-xl leading-relaxed">{playlistDesc}</p>

          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <button
              onClick={() => {
                if (tracks.length > 0) playSong(tracks[0], tracks);
              }}
              className="px-6 py-2.5 rounded-full bg-[#1A1815] text-white font-semibold text-sm flex items-center gap-2 shadow-sm hover:bg-[#322F2A] transition-all"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>Phát Playlist</span>
            </button>

            {/* UC5.3: Add Track Button */}
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 rounded-full border border-[#DDD6C8] hover:border-[#1A1815] text-xs font-semibold text-[#1A1815] hover:bg-white transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm bài hát</span>
            </button>

            {/* UC5.2: Edit Metadata Button */}
            <button
              onClick={() => {
                setEditTitle(playlistTitle);
                setEditDesc(playlistDesc);
                setShowEditModal(true);
              }}
              className="p-2.5 rounded-full border border-[#DDD6C8] hover:border-[#1A1815] text-[#655F54] hover:text-[#1A1815] transition-colors"
              title="Chỉnh sửa thông tin playlist"
            >
              <Edit3 className="w-4 h-4" />
            </button>

            {/* UC5.5: Delete Playlist Button */}
            <button
              onClick={handleDeletePlaylist}
              className="p-2.5 rounded-full border border-[#DDD6C8] hover:border-red-400 text-[#8C877D] hover:text-red-700 transition-colors"
              title="Xóa playlist này"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tracks in Playlist with Reorder (UC5.4) and Remove (UC5.3) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display font-bold text-xl text-[#1A1815]">
            Danh sách bài hát ({tracks.length})
          </h2>
          <span className="text-xs font-mono text-[#8C877D]">
            Dùng mũi tên để thay đổi thứ tự phát
          </span>
        </div>

        <div className="bg-white border border-[#DDD6C8] rounded-2xl overflow-hidden divide-y divide-[#EAE5DA]">
          {tracks.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#8C877D] space-y-2">
              <p>Playlist này chưa có bài hát nào.</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-1.5 rounded-full bg-[#1A1815] text-white text-xs font-medium"
              >
                + Thêm bài hát ngay
              </button>
            </div>
          ) : (
            tracks.map((track, idx) => (
              <div
                key={`${track.id}-${idx}`}
                onClick={() => playSong(track, tracks)}
                className="p-3.5 hover:bg-[#FAF7F0] transition-colors flex items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="font-mono text-xs text-[#8C877D] w-5 text-center">{idx + 1}</span>
                  <img src={track.coverUrl} alt={track.title} className="w-10 h-10 rounded-lg object-cover border border-[#E0DACE]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1A1815] group-hover:text-[#C25E38] transition-colors truncate">
                      {track.title}
                    </p>
                    <p className="text-xs text-[#7C766C] truncate">{track.artist}</p>
                  </div>
                </div>

                {/* UC5.4: Reorder Up/Down buttons + UC5.3: Remove button */}
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="flex items-center gap-0.5">
                    <button
                      disabled={idx === 0}
                      onClick={(e) => handleMoveUp(idx, e)}
                      className="p-1 rounded text-[#8C877D] hover:text-[#1A1815] hover:bg-[#EAE5DA] disabled:opacity-20 transition-colors"
                      title="Chuyển lên trên"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      disabled={idx === tracks.length - 1}
                      onClick={(e) => handleMoveDown(idx, e)}
                      className="p-1 rounded text-[#8C877D] hover:text-[#1A1815] hover:bg-[#EAE5DA] disabled:opacity-20 transition-colors"
                      title="Chuyển xuống dưới"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  <span className="font-mono text-xs text-[#8C877D] w-12 text-right">
                    {formatTime(track.duration)}
                  </span>

                  <button
                    onClick={(e) => handleRemoveTrack(track.id, e)}
                    className="p-1.5 rounded-full text-[#8C877D] hover:text-red-700 hover:bg-red-50 transition-colors"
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

      {/* UC5.2: Edit Playlist Metadata Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveMetadata} className="bg-[#FAF7F0] border border-[#DDD6C8] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">
              Chỉnh sửa thông tin Playlist
            </h3>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4A453C]">Tên Playlist:</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full bg-white border border-[#DDD6C8] rounded-xl px-3 py-2 text-sm text-[#1A1815] focus:outline-none focus:border-[#1A1815]"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4A453C]">Mô tả ngắn:</label>
              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                rows={3}
                className="w-full bg-white border border-[#DDD6C8] rounded-xl p-3 text-sm text-[#1A1815] focus:outline-none focus:border-[#1A1815]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 rounded-full border border-[#DDD6C8] text-xs font-medium text-[#4A453C]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#1A1815] text-white text-xs font-semibold hover:bg-[#322F2A]"
              >
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* UC5.3: Add Track to Playlist Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF7F0] border border-[#DDD6C8] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-[#DDD6C8]">
              <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">
                Thêm bài hát vào "{playlistTitle}"
              </h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-full text-[#8C877D] hover:text-[#1A1815]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-[#DDD6C8]/60 pr-1">
              {MOCK_SONGS.map((song) => {
                const isAlreadyIn = tracks.some((t) => t.id === song.id);
                return (
                  <div key={song.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={song.coverUrl} alt={song.title} className="w-10 h-10 rounded-lg object-cover" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1A1815] truncate">{song.title}</p>
                        <p className="text-xs text-[#7C766C] truncate">{song.artist}</p>
                      </div>
                    </div>
                    <button
                      disabled={isAlreadyIn}
                      onClick={() => handleAddTrack(song)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                        isAlreadyIn
                          ? 'bg-[#EAE5DA] text-[#8C877D] cursor-not-allowed'
                          : 'bg-[#1A1815] text-white hover:bg-[#322F2A]'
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

// ─── 5. Library Page (/library - UC4.1, UC4.2, UC4.3, UC5.1) ─────────────────
export const LibraryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'liked' | 'playlists' | 'albums' | 'history'>('liked');
  const { playSong, likedSongIds } = usePlayerStore();
  const likedSongs = MOCK_SONGS.filter((s) => likedSongIds.includes(s.id));

  // UC5.1: Manage Custom Playlists in State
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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display font-bold text-3xl text-[#1A1815]">Thư viện cá nhân</h1>
          <p className="text-xs text-[#7C766C]">Nơi lưu trữ những bản thu và danh sách phát yêu thích của bạn</p>
        </div>

        {/* UC5.1: Quick Create Playlist Button */}
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded-full bg-[#1A1815] text-[#F5F2EB] text-xs font-semibold hover:bg-[#322F2A] flex items-center gap-1.5 shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tạo Playlist mới</span>
        </button>
      </div>

      <div className="flex items-center gap-2 border-b border-[#EAE5DA] pb-3 text-sm">
        <button
          onClick={() => setActiveTab('liked')}
          className={`px-4 py-1.5 rounded-full transition-all ${
            activeTab === 'liked' ? 'bg-[#1A1815] text-[#F5F2EB] font-semibold' : 'text-[#655F54] hover:bg-[#EAE5DA]'
          }`}
        >
          Bài hát đã thích ({likedSongs.length})
        </button>
        <button
          onClick={() => setActiveTab('playlists')}
          className={`px-4 py-1.5 rounded-full transition-all ${
            activeTab === 'playlists' ? 'bg-[#1A1815] text-[#F5F2EB] font-semibold' : 'text-[#655F54] hover:bg-[#EAE5DA]'
          }`}
        >
          Playlist của tôi ({playlists.length})
        </button>
        <button
          onClick={() => setActiveTab('albums')}
          className={`px-4 py-1.5 rounded-full transition-all ${
            activeTab === 'albums' ? 'bg-[#1A1815] text-[#F5F2EB] font-semibold' : 'text-[#655F54] hover:bg-[#EAE5DA]'
          }`}
        >
          Album đã lưu ({MOCK_ALBUMS.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-1.5 rounded-full transition-all ${
            activeTab === 'history' ? 'bg-[#1A1815] text-[#F5F2EB] font-semibold' : 'text-[#655F54] hover:bg-[#EAE5DA]'
          }`}
        >
          Lịch sử nghe gần đây
        </button>
      </div>

      {activeTab === 'liked' && (
        <div className="bg-white border border-[#DDD6C8] rounded-2xl overflow-hidden divide-y divide-[#EAE5DA]">
          {likedSongs.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8C877D]">Chưa có bài hát nào được thích.</div>
          ) : (
            likedSongs.map((track, i) => (
              <div
                key={track.id}
                onClick={() => playSong(track, likedSongs)}
                className="p-3.5 hover:bg-[#FAF7F0] transition-colors flex items-center justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#8C877D] w-4">{i + 1}</span>
                  <img src={track.coverUrl} alt={track.title} className="w-10 h-10 rounded-lg object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-[#1A1815] group-hover:text-[#C25E38] transition-colors">{track.title}</p>
                    <p className="text-xs text-[#7C766C]">{track.artist}</p>
                  </div>
                </div>
                <span className="font-mono text-xs text-[#8C877D]">{formatTime(track.duration)}</span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'playlists' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {playlists.map((pl) => (
            <NavLink
              to={`/playlist/${pl.id}`}
              key={pl.id}
              className="p-4 rounded-2xl bg-white border border-[#DDD6C8] hover:border-[#1A1815]/30 hover:shadow-md transition-all group block"
            >
              <img src={pl.coverUrl} alt={pl.title} className="w-full aspect-square rounded-xl object-cover mb-3" />
              <h3 className="font-serif-display font-bold text-base text-[#1A1815] group-hover:text-[#C25E38]">{pl.title}</h3>
              <p className="text-xs text-[#7C766C]">{pl.trackCount} bài hát • {pl.curator}</p>
            </NavLink>
          ))}
        </div>
      )}

      {/* UC5.1: Create Playlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreatePlaylist} className="bg-[#FAF7F0] border border-[#DDD6C8] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">
              Tạo Playlist cá nhân mới
            </h3>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4A453C]">Tên Playlist:</label>
              <input
                type="text"
                placeholder="Ví dụ: Đêm mưa ngõ vắng..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-white border border-[#DDD6C8] rounded-xl px-3 py-2 text-sm text-[#1A1815] focus:outline-none focus:border-[#1A1815]"
                required
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4A453C]">Mô tả cảm xúc:</label>
              <textarea
                placeholder="Vài dòng cảm nhận hoặc chủ đề tuyển tập..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={3}
                className="w-full bg-white border border-[#DDD6C8] rounded-xl p-3 text-sm text-[#1A1815] focus:outline-none focus:border-[#1A1815]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-full border border-[#DDD6C8] text-xs font-medium text-[#4A453C]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#1A1815] text-white text-xs font-semibold hover:bg-[#322F2A]"
              >
                Tạo Playlist
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'albums' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {MOCK_ALBUMS.map((alb) => (
            <NavLink
              to={`/album/${alb.id}`}
              key={alb.id}
              className="p-4 rounded-2xl bg-white border border-[#DDD6C8] hover:border-[#1A1815]/30 hover:shadow-md transition-all group block"
            >
              <img src={alb.coverUrl} alt={alb.title} className="w-full aspect-square rounded-xl object-cover mb-3" />
              <h3 className="font-serif-display font-bold text-base text-[#1A1815] group-hover:text-[#C25E38]">{alb.title}</h3>
              <p className="text-xs text-[#7C766C]">{alb.artist} • {alb.releaseYear}</p>
            </NavLink>
          ))}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white border border-[#DDD6C8] rounded-2xl overflow-hidden divide-y divide-[#EAE5DA]">
          {MOCK_SONGS.slice(0, 3).map((track, i) => (
            <div
              key={track.id}
              onClick={() => playSong(track, MOCK_SONGS)}
              className="p-3.5 hover:bg-[#FAF7F0] transition-colors flex items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[#8C877D] w-4">{i + 1}</span>
                <img src={track.coverUrl} alt={track.title} className="w-10 h-10 rounded-lg object-cover" />
                <div>
                  <p className="text-sm font-semibold text-[#1A1815] group-hover:text-[#C25E38] transition-colors">{track.title}</p>
                  <p className="text-xs text-[#7C766C]">{track.artist}</p>
                </div>
              </div>
              <span className="font-mono text-xs text-[#8C877D]">{formatTime(track.duration)}</span>
            </div>
          ))}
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
    <div className="max-w-[800px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div>
        <h1 className="font-serif-display font-bold text-3xl text-[#1A1815]">Cài đặt tài khoản</h1>
        <p className="text-xs text-[#7C766C]">Quản lý thông tin hồ sơ, bảo mật và thông báo hệ thống</p>
      </div>

      <div className="bg-white border border-[#DDD6C8] rounded-3xl p-6 sm:p-8 space-y-6">
        <h2 className="font-serif-display font-bold text-lg text-[#1A1815] border-b border-[#EAE5DA] pb-2">
          Thông tin cá nhân (Profile)
        </h2>
        <div className="flex items-center gap-5">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
            alt="avatar"
            className="w-16 h-16 rounded-full object-cover border-2 border-[#DDD6C8]"
          />
          <button className="px-4 py-1.5 rounded-full border border-[#DDD6C8] text-xs font-semibold text-[#1A1815] hover:bg-[#FAF7F0]">
            Thay đổi ảnh đại diện
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#4A453C]">Tên hiển thị:</label>
            <input
              type="text"
              defaultValue="An Vũ"
              className="w-full bg-[#FAF7F0] border border-[#DDD6C8] rounded-xl px-3 py-2 text-sm text-[#1A1815]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#4A453C]">Email đăng ký:</label>
            <input
              type="email"
              disabled
              defaultValue="anvu.analog@sonora.audio"
              className="w-full bg-[#EAE5DA]/50 border border-[#DDD6C8] rounded-xl px-3 py-2 text-sm text-[#8C877D]"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#4A453C]">Tiểu sử (Bio):</label>
          <textarea
            defaultValue="Người sưu tầm đĩa than và đam mê âm thanh analog ấm áp."
            rows={2}
            className="w-full bg-[#FAF7F0] border border-[#DDD6C8] rounded-xl p-3 text-sm text-[#1A1815]"
          />
        </div>
      </div>

      {/* Security & Password */}
      <div className="bg-white border border-[#DDD6C8] rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="font-serif-display font-bold text-lg text-[#1A1815] border-b border-[#EAE5DA] pb-2">
          Bảo mật & Đổi mật khẩu
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="password"
            placeholder="Mật khẩu hiện tại"
            className="bg-[#FAF7F0] border border-[#DDD6C8] rounded-xl px-3 py-2 text-sm"
          />
          <input
            type="password"
            placeholder="Mật khẩu mới"
            className="bg-[#FAF7F0] border border-[#DDD6C8] rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <button className="px-5 py-2 rounded-full bg-[#1A1815] text-white text-xs font-semibold hover:bg-[#322F2A]">
          Cập nhật mật khẩu
        </button>
      </div>

      {/* Notifications settings */}
      <div className="bg-white border border-[#DDD6C8] rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="font-serif-display font-bold text-lg text-[#1A1815] border-b border-[#EAE5DA] pb-2">
          Tùy chỉnh Thông báo
        </h2>
        <div className="space-y-3">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-xs font-medium text-[#1A1815]">Nhận thông báo khi nghệ sĩ bạn theo dõi ra bài hát mới</span>
            <input
              type="checkbox"
              checked={notifyNewMusic}
              onChange={() => setNotifyNewMusic(!notifyNewMusic)}
              className="accent-[#1A1815] w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-xs font-medium text-[#1A1815]">Nhận thông báo biến động gói cước và quyền Studio</span>
            <input
              type="checkbox"
              checked={notifyStudio}
              onChange={() => setNotifyStudio(!notifyStudio)}
              className="accent-[#1A1815] w-4 h-4"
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
    <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-8 space-y-10">
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <span className="px-3 py-1 rounded-full bg-[#C25E38]/15 text-[#C25E38] text-[11px] font-mono font-bold tracking-wider uppercase">
          Creator & Artist Plans
        </span>
        <h1 className="font-serif-display font-bold text-3xl sm:text-4xl text-[#1A1815]">
          Nâng cấp Sonora Artist Studio
        </h1>
        <p className="text-xs sm:text-sm text-[#7C766C]">
          Kích hoạt quyền phát hành nhạc, upload lời karaoke đồng bộ, và nhận số liệu phân tích khán giả chuyên nghiệp.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
        {/* Tier 1: Free Listener */}
        <div className="p-8 rounded-3xl bg-white/70 border border-[#DDD6C8] space-y-6">
          <div>
            <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">Sonora Listener</h3>
            <p className="text-xs text-[#7C766C] mt-1">Dành cho người yêu âm nhạc và thính giả phổ thông</p>
            <div className="mt-4 font-mono text-3xl font-bold text-[#1A1815]">Miễn phí</div>
          </div>
          <ul className="space-y-2.5 text-xs text-[#4A453C]">
            <li className="flex items-center gap-2">✓ Nghe nhạc chất lượng cao 320kbps</li>
            <li className="flex items-center gap-2">✓ Xem lời bài hát đồng bộ thời gian thực</li>
            <li className="flex items-center gap-2">✓ Tạo và chia sẻ playlist cá nhân</li>
            <li className="flex items-center gap-2 text-[#9B958A]">✕ Không có quyền đăng tải tác phẩm</li>
            <li className="flex items-center gap-2 text-[#9B958A]">✕ Không có dashboard phân tích khán giả</li>
          </ul>
          <button disabled className="w-full py-2.5 rounded-full border border-[#DDD6C8] text-xs font-semibold text-[#8C877D]">
            Gói hiện tại của bạn
          </button>
        </div>

        {/* Tier 2: Pro Artist */}
        <div className="p-8 rounded-3xl bg-[#1A1815] text-[#F5F2EB] border border-[#322F2A] space-y-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-4 right-4 px-2.5 py-0.5 rounded-full bg-[#C25E38] text-white text-[10px] font-mono font-bold uppercase">
            Đề xuất
          </div>
          <div>
            <h3 className="font-serif-display font-bold text-xl text-white">Sonora Artist Pro</h3>
            <p className="text-xs text-[#A6A094] mt-1">Dành cho nhạc sĩ, ban nhạc và nhà sản xuất độc lập</p>
            <div className="mt-4 font-mono text-3xl font-bold text-white">
              199.000₫ <span className="text-xs font-normal text-[#A6A094]">/ tháng</span>
            </div>
          </div>
          <ul className="space-y-2.5 text-xs text-[#DCD5C5]">
            <li className="flex items-center gap-2">✓ Đăng tải không giới hạn bài hát & Album/EP</li>
            <li className="flex items-center gap-2">✓ Công cụ đồng bộ lời bài hát (.LRC editor)</li>
            <li className="flex items-center gap-2">✓ Trang nghệ sĩ có tích xanh xác thực</li>
            <li className="flex items-center gap-2">✓ Dashboard biểu đồ người nghe & follower</li>
            <li className="flex items-center gap-2">✓ Hỗ trợ kỹ thuật mastering và phân phối</li>
          </ul>
          <button
            onClick={() => setShowQrModal(true)}
            className="w-full py-3 rounded-full bg-[#C25E38] hover:bg-[#A84E2B] text-white text-xs font-bold transition-all shadow-md"
          >
            Nâng cấp ngay qua VietQR
          </button>
        </div>
      </div>

      {/* Transaction History Table (UC2.7) */}
      <div className="max-w-3xl mx-auto space-y-3 pt-6">
        <h2 className="font-serif-display font-bold text-lg text-[#1A1815]">Lịch sử giao dịch</h2>
        <div className="bg-white border border-[#DDD6C8] rounded-2xl overflow-hidden divide-y divide-[#EAE5DA] text-xs">
          <div className="p-3.5 flex items-center justify-between text-[#7C766C] font-mono">
            <span>Mã đơn: #SNR-9812</span>
            <span>Gói Artist Pro (1 Tháng)</span>
            <span className="text-emerald-700 font-semibold">Thành công ✓</span>
            <span>199.000₫</span>
          </div>
        </div>
      </div>

      {/* VietQR Payment Modal (UC2.2) */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF7F0] border border-[#DDD6C8] rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-center animate-in zoom-in-95">
            <h3 className="font-serif-display font-bold text-xl text-[#1A1815]">
              Quét mã VietQR để thanh toán
            </h3>
            <p className="text-xs text-[#7C766C]">
              Tự động nâng cấp quyền Nghệ sĩ ngay sau khi nhận giao dịch thành công.
            </p>
            {/* Simulated VietQR image */}
            <div className="w-56 h-56 mx-auto bg-white p-3 rounded-2xl border-2 border-[#DDD6C8] flex flex-col items-center justify-center space-y-2">
              <QrCode className="w-36 h-36 text-[#1A1815]" />
              <span className="font-mono text-xs font-bold text-[#C25E38]">199.000 VND</span>
            </div>
            <div className="text-xs font-mono text-[#8C877D]">
              Thời gian giữ mã: <span className="font-bold text-[#1A1815]">09:45</span>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowQrModal(false)}
                className="flex-1 py-2 rounded-full border border-[#DDD6C8] text-xs font-medium text-[#4A453C]"
              >
                Hủy giao dịch
              </button>
              <button
                onClick={() => {
                  alert('Thanh toán thành công! Chúc mừng bạn đã được nâng cấp quyền Artist Studio.');
                  setShowQrModal(false);
                }}
                className="flex-1 py-2 rounded-full bg-[#1A1815] text-white text-xs font-bold"
              >
                Giả lập đã chuyển khoản
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
