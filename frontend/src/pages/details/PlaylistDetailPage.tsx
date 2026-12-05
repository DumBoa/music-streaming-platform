import React, { useEffect, useState } from 'react';
import { useParams, NavLink, useNavigate } from 'react-router-dom';
import {
  Play,
  ArrowLeft,
  Trash2,
  Edit3,
  Plus,
  ChevronUp,
  ChevronDown,
  X,
  Bookmark,
  Search
} from 'lucide-react';
import { Pagination, usePagination } from '../../components/common/Pagination';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useAuthStore } from '../../store/useAuthStore';
import { getErrorMessage } from '../../api/axiosClient';
import { musicApi, type ApiPlaylist, type ApiTrack } from '../../api/musicApi';
import { formatTime, toSong } from '../../utils/musicMapper';

export const PlaylistDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const { playSong } = usePlayerStore();

  const [playlist, setPlaylist] = useState<ApiPlaylist | null>(null);
  const [catalogTracks, setCatalogTracks] = useState<ApiTrack[]>([]);
  const [modalQuery, setModalQuery] = useState('');
  const [searchingCatalog, setSearchingCatalog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCoverUrl, setEditCoverUrl] = useState('');
  const plTracksPager = usePagination(playlist?.tracks || [], 10, id);
  const plCatalogPager = usePagination(catalogTracks, 8, modalQuery);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const pid = Number(id);
    if (!pid) return;
    setLoading(true);
    musicApi
      .getPlaylist(pid)
      .then((p) => {
        setPlaylist(p);
        setEditTitle(p.title);
        setEditDesc(p.description || '');
        setEditCoverUrl(p.coverUrl || '');
      })
      .catch((err) => showToast(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-16 font-sans-ui text-sm text-[var(--ink-muted)] text-center">
        Đang tải Playlist...
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-16 font-sans-ui text-sm text-[var(--ink-muted)] text-center">
        Không tìm thấy Playlist.
      </div>
    );
  }

  const canManage = !!(user && (user.id === playlist.ownerId || user.role === 'ADMIN'));
  const tracks = (playlist.tracks || []).map(toSong);

  const fetchCatalogTracks = (q?: string) => {
    setSearchingCatalog(true);
    musicApi
      .search({ q: q?.trim() || undefined, page: 0 })
      .then((res) => {
        const merged = [...(res.tracks || []), ...(res.liveVnTracks || []), ...(res.liveJamendoTracks || [])];
        setCatalogTracks(merged);
      })
      .catch((err) => showToast(getErrorMessage(err)))
      .finally(() => setSearchingCatalog(false));
  };

  const openAddModal = () => {
    setShowAddModal(true);
    setModalQuery('');
    fetchCatalogTracks();
  };

  const handleModalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCatalogTracks(modalQuery);
  };

  const handleMove = async (index: number, dir: -1 | 1, e: React.MouseEvent) => {
    e.stopPropagation();
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= tracks.length) return;
    try {
      const reordered = [...tracks];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIdx, 0, moved);
      const updated = await musicApi.reorderPlaylist(playlist.id, reordered.map((t) => t.id));
      setPlaylist(updated);
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleRemoveTrack = async (trackId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = await musicApi.removeTrackFromPlaylist(playlist.id, trackId);
      setPlaylist(updated);
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleAddTrack = async (song: ApiTrack) => {
    try {
      let targetId = song.id;
      if (targetId < 0) {
        const savedTrack = await musicApi.ensureTrack(song);
        targetId = savedTrack.id;
      }
      const updated = await musicApi.addTrackToPlaylist(playlist.id, targetId);
      setPlaylist(updated);
      showToast(`Đã thêm "${song.title}" vào Playlist.`);
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await musicApi.updatePlaylist(playlist.id, {
        title: editTitle,
        description: editDesc,
        coverUrl: editCoverUrl.trim() || undefined,
      });
      setPlaylist(updated);
      setShowEditModal(false);
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleDeletePlaylist = async () => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa playlist "${playlist.title}"?`)) {
      try {
        await musicApi.deletePlaylist(playlist.id);
        navigate('/library');
      } catch (err) {
        showToast(getErrorMessage(err));
      }
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await musicApi.toggleSaveCollection('PLAYLIST', playlist.id);
      setSaved(res.saved);
      showToast(res.saved ? 'Đã lưu Playlist.' : 'Đã bỏ lưu Playlist.');
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-8 select-none">
      <button
        onClick={() => navigate(-1)}
        className="streaming-btn-secondary px-4 py-2 text-xs flex items-center gap-2 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại</span>
      </button>

      {toast && (
        <div className="rounded-lg border border-[#FF5733]/30 bg-[#FF5733]/15 text-[#FF6B4A] px-4 py-3 text-sm font-medium">
          {toast}
        </div>
      )}

      {/* Ambient Playlist Hero Header */}
      <div className="relative overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-6 sm:p-8 shadow-xl">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={playlist.coverUrl}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover scale-110 blur-3xl opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--canvas-card)] via-[var(--canvas-card)]/75 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end gap-8">
          <div className="w-48 sm:w-56 h-48 sm:h-56 rounded-lg border border-[var(--border-hairline)] shadow-2xl flex-shrink-0 overflow-hidden bg-[var(--canvas-subtle)] group">
            <img
              src={playlist.coverUrl}
              alt={playlist.title}
              className="w-full h-full object-cover neo-img-zoom"
            />
          </div>

          <div className="space-y-3 flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30">
                {playlist.isOfficial ? 'Playlist tuyển chọn' : 'Playlist cá nhân'}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[var(--ink)] tracking-tight leading-tight">
              {playlist.title}
            </h1>

            <p className="text-sm font-sans-ui text-[var(--ink-muted)]">
              Biên tập: <span className="font-semibold text-[var(--ink)]">{playlist.curator}</span> ·{' '}
              <span className="font-mono tabular-nums">{tracks.length}</span> bài hát
            </p>

            {playlist.description && (
              <p className="text-sm font-sans-ui text-[var(--ink-muted)] max-w-xl leading-relaxed">
                {playlist.description}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button
                onClick={() => tracks.length > 0 && playSong(tracks[0], tracks)}
                className="streaming-btn px-6 py-2.5 text-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current ml-0.5" />
                <span>Phát Playlist</span>
              </button>

              <button
                onClick={handleToggleSave}
                className={`rounded-md px-5 py-2.5 text-sm font-medium border flex items-center gap-2 transition-all cursor-pointer ${
                  saved
                    ? 'bg-[#FF5733]/15 text-[#FF6B4A] border-[#FF5733]/30 hover:bg-[#FF5733]/25'
                    : 'streaming-btn-secondary'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                <span>{saved ? 'Đã lưu' : 'Lưu Playlist'}</span>
              </button>

              {canManage && (
                <>
                  <button
                    onClick={openAddModal}
                    className="streaming-btn-secondary px-4 py-2.5 text-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Thêm bài hát</span>
                  </button>
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="rounded-md p-2.5 border border-[var(--border-ink)] bg-[var(--canvas-subtle)] text-[var(--ink-muted)] hover:text-[#FF6B4A] hover:border-[#FF5733]/40 hover:bg-[#FF5733]/10 transition-colors cursor-pointer"
                    title="Chỉnh sửa playlist"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleDeletePlaylist}
                    className="rounded-md p-2.5 border border-[var(--border-ink)] bg-[var(--canvas-subtle)] text-[var(--ink-muted)] hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/15 transition-colors cursor-pointer"
                    title="Xóa playlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tracks in Playlist */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <h2 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
            Danh sách bài hát <span className="font-mono tabular-nums text-base text-[var(--ink-muted)]">({tracks.length})</span>
          </h2>
          {canManage && (
            <span className="text-xs font-sans-ui text-[var(--ink-subtle)]">
              Sử dụng mũi tên để thay đổi thứ tự
            </span>
          )}
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 space-y-1">
          {tracks.length === 0 ? (
            <div className="p-12 text-center text-sm font-sans-ui text-[var(--ink-muted)] space-y-4">
              <p>Playlist này chưa có bản thu nào.</p>
              {canManage && (
                <button onClick={openAddModal} className="streaming-btn px-5 py-2 text-xs cursor-pointer">
                  + Thêm bài hát ngay
                </button>
              )}
            </div>
          ) : (
            plTracksPager.pagedItems.map((rawTrack, pageIdx) => {
              const idx = (plTracksPager.page - 1) * plTracksPager.pageSize + pageIdx;
              const track = tracks[idx] || toSong(rawTrack);
              return (
                <div
                  key={track.id}
                  onClick={() => playSong(track, tracks)}
                  className="rounded-md px-3.5 py-3 hover:bg-[var(--canvas-hover)] flex items-center justify-between gap-4 cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <span className="font-mono tabular-nums text-xs text-[var(--ink-subtle)] w-6 text-center">
                      {idx + 1}
                    </span>
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="w-11 h-11 rounded-md object-cover border border-[var(--border-hairline)] flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <NavLink
                        to={`/track/${track.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors block truncate"
                      >
                        {track.title}
                      </NavLink>
                      <p className="font-sans-ui text-xs text-[var(--ink-muted)] mt-0.5 truncate">
                        {track.artist}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {canManage && (
                      <div className="flex items-center gap-1">
                        <button
                          disabled={idx === 0}
                          onClick={(e) => handleMove(idx, -1, e)}
                          className="rounded-md p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] disabled:opacity-25 transition-colors cursor-pointer"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          disabled={idx === tracks.length - 1}
                          onClick={(e) => handleMove(idx, 1, e)}
                          className="rounded-md p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] disabled:opacity-25 transition-colors cursor-pointer"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)] w-12 text-right">
                      {formatTime(track.duration)}
                    </span>
                    {canManage && (
                      <button
                        onClick={(e) => handleRemoveTrack(track.id, e)}
                        className="rounded-md p-1.5 text-[var(--ink-muted)] hover:bg-rose-500/15 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <Pagination
          page={plTracksPager.page}
          totalItems={plTracksPager.totalItems}
          pageSize={plTracksPager.pageSize}
          onPageChange={plTracksPager.setPage}
        />
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMetadata}
            className="glass-panel rounded-lg shadow-2xl max-w-md w-full p-6 space-y-4 animate-modal-pop"
          >
            <h3 className="font-display font-bold text-xl text-[var(--ink)]">
              Chỉnh sửa Playlist
            </h3>
            <ImageUploadField
              label="Ảnh bìa Playlist"
              value={editCoverUrl}
              onChange={setEditCoverUrl}
              folder="covers"
              shape="square"
            />
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-ink)] px-3.5 py-2.5 text-sm font-sans-ui text-[var(--ink)] focus:outline-none focus:border-[#FF5733] transition-colors"
              required
            />
            <textarea
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              rows={3}
              className="w-full rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-ink)] p-3.5 text-sm font-sans-ui text-[var(--ink)] focus:outline-none focus:border-[#FF5733] transition-colors"
            />
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="streaming-btn-secondary px-4 py-2 text-xs cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="streaming-btn px-5 py-2 text-xs cursor-pointer"
              >
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Track Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel rounded-lg shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[85vh] flex flex-col animate-modal-pop">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
              <h3 className="font-display font-bold text-lg text-[var(--ink)] truncate pr-4">
                Thêm bài hát vào &ldquo;{playlist.title}&rdquo;
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-md p-1.5 bg-[var(--canvas-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleModalSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-subtle)]" />
                <input
                  type="text"
                  value={modalQuery}
                  onChange={(e) => setModalQuery(e.target.value)}
                  placeholder="Tìm nhạc DB, Nhạc Việt (iTunes), Jamendo..."
                  className="w-full rounded-md bg-[var(--canvas-subtle)] text-[var(--ink)] border border-[var(--border-ink)] pl-10 pr-3.5 py-2.5 text-sm font-sans-ui placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={searchingCatalog}
                className="streaming-btn px-5 py-2 text-xs cursor-pointer disabled:opacity-60"
              >
                {searchingCatalog ? 'Đang tìm...' : 'Tìm'}
              </button>
            </form>

            <div className="overflow-y-auto flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-1.5 space-y-1">
              {searchingCatalog ? (
                <p className="p-8 text-center text-sm font-sans-ui text-[var(--ink-muted)]">
                  Đang tìm kiếm bài hát...
                </p>
              ) : catalogTracks.length === 0 ? (
                <p className="p-8 text-center text-sm font-sans-ui text-[var(--ink-muted)]">
                  Không tìm thấy bài hát phù hợp.
                </p>
              ) : (
                plCatalogPager.pagedItems.map((song) => {
                  const isAlreadyIn = tracks.some(
                    (t) =>
                      t.id === song.id ||
                      (t.title.toLowerCase() === song.title.toLowerCase() && t.artist.toLowerCase() === song.artist.toLowerCase())
                  );
                  return (
                    <div
                      key={song.id}
                      className="rounded-md p-2.5 hover:bg-[var(--canvas-hover)] flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="w-10 h-10 rounded-md object-cover border border-[var(--border-hairline)] flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-sm text-[var(--ink)] truncate">
                            {song.title}
                          </p>
                          <p className="font-sans-ui text-xs text-[var(--ink-muted)] truncate">
                            {song.artist}
                          </p>
                        </div>
                      </div>
                      <button
                        disabled={isAlreadyIn}
                        onClick={() => handleAddTrack(song)}
                        className={`rounded-md px-3.5 py-1.5 text-xs font-medium flex-shrink-0 transition-all ${
                          isAlreadyIn
                            ? 'bg-[var(--canvas-subtle)] text-[var(--ink-subtle)] border border-[var(--border-hairline)]'
                            : 'streaming-btn cursor-pointer'
                        }`}
                      >
                        {isAlreadyIn ? 'Đã có' : '+ Thêm'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <Pagination
              page={plCatalogPager.page}
              totalItems={plCatalogPager.totalItems}
              pageSize={plCatalogPager.pageSize}
              onPageChange={plCatalogPager.setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PlaylistDetailPage;
