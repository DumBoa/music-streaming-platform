import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Pagination, usePagination } from '../../components/common/Pagination';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useAuthStore, hasGoPlus } from '../../store/useAuthStore';
import { getErrorMessage } from '../../api/axiosClient';
import { musicApi, type LibraryResponse } from '../../api/musicApi';
import { formatTime, toSong } from '../../utils/musicMapper';

export const LibraryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'liked' | 'offline' | 'playlists' | 'saved' | 'following' | 'history'>('liked');
  const { user } = useAuthStore();
  const userHasGoPlus = hasGoPlus(user);
  const { playSong, setLikedSongIds } = usePlayerStore();
  const [library, setLibrary] = useState<LibraryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCoverUrl, setNewCoverUrl] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadLibrary = () => {
    setLoading(true);
    musicApi
      .getLibrary()
      .then((res) => {
        setLibrary(res);
        setLikedSongIds(res.likedTrackIds || []);
      })
      .catch((err) => showToast(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLibrary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      await musicApi.createPlaylist({
        title: newTitle.trim(),
        description: newDesc.trim(),
        coverUrl: newCoverUrl.trim() || undefined,
      });
      setNewTitle('');
      setNewDesc('');
      setNewCoverUrl('');
      setShowCreateModal(false);
      loadLibrary();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const likedSongs = (library?.likedTracks || []).map(toSong);
  const offlineSongs = (library?.offlineTracks || []).map(toSong);
  const playlists = library?.playlists || [];
  const savedAlbums = library?.savedAlbums || [];
  const savedPlaylists = library?.savedPlaylists || [];
  const followedArtists = library?.followedArtists || [];
  const historySongs = (library?.historyTracks || []).map(toSong);

  const savedEntries = [
    ...savedAlbums.map((alb) => ({ kind: 'ALBUM' as const, alb })),
    ...savedPlaylists.map((pl) => ({ kind: 'PLAYLIST' as const, pl })),
  ];
  const likedPager = usePagination(likedSongs, 10, activeTab);
  const offlinePager = usePagination(offlineSongs, 10, activeTab);
  const myPlaylistsPager = usePagination(playlists, 9, activeTab);
  const savedPager = usePagination(savedEntries, 9, activeTab);
  const followingPager = usePagination(followedArtists, 12, activeTab);
  const historyPager = usePagination(historySongs, 10, activeTab);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-6 select-none">
      {toast && (
        <div className="rounded-lg border border-[#FF5733]/30 bg-[#FF5733]/15 text-[#FF6B4A] px-4 py-3 text-sm font-medium">
          {toast}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div className="space-y-2">
          <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 w-fit">
            Bộ sưu tập của bạn
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight">
            Thư viện cá nhân
          </h1>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="streaming-btn px-5 py-2.5 text-sm self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo Playlist mới</span>
        </button>
      </div>

      {/* Filter Pill Tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-1">
        {[
          { key: 'liked', label: 'Đã thích', count: likedSongs.length },
          { key: 'offline', label: 'Ngoại tuyến Go+', count: offlineSongs.length },
          { key: 'playlists', label: 'Playlist của tôi', count: playlists.length },
          { key: 'saved', label: 'Đã lưu', count: savedAlbums.length + savedPlaylists.length },
          { key: 'following', label: 'Đang theo dõi', count: followedArtists.length },
          { key: 'history', label: 'Lịch sử', count: historySongs.length },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as typeof activeTab)}
            className={`rounded-md px-4 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === t.key
                ? 'bg-[#FF5733] text-white shadow-md shadow-[#FF5733]/25'
                : 'bg-[var(--canvas-card)] text-[var(--ink-muted)] border border-[var(--border-hairline)] hover:bg-[var(--canvas-hover)] hover:text-[var(--ink)]'
            }`}
          >
            <span>{t.label}</span>
            <span
              className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded-md ${
                activeTab === t.key
                  ? 'bg-white/20 text-white'
                  : 'bg-[var(--canvas-subtle)] text-[var(--ink-subtle)]'
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-12 text-center font-sans-ui text-sm text-[var(--ink-muted)]">
          Đang tải thư viện...
        </div>
      ) : (
        <>
          {activeTab === 'liked' && (
            <div className="space-y-4">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 space-y-1">
                {likedSongs.length === 0 ? (
                  <div className="p-10 text-center text-sm font-sans-ui text-[var(--ink-muted)]">
                    Chưa có bài hát nào được thích.
                  </div>
                ) : (
                  likedPager.pagedItems.map((track, pageIdx) => {
                    const i = (likedPager.page - 1) * likedPager.pageSize + pageIdx;
                    return (
                      <div
                        key={track.id}
                        onClick={() => playSong(track, likedSongs)}
                        className="rounded-md px-3.5 py-3 hover:bg-[var(--canvas-hover)] flex items-center justify-between gap-4 cursor-pointer group transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="font-mono tabular-nums text-xs text-[var(--ink-subtle)] w-6 text-center">
                            {i + 1}
                          </span>
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            className="w-11 h-11 rounded-md border border-[var(--border-hairline)] object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors truncate">
                              {track.title}
                            </p>
                            <p className="font-sans-ui text-xs text-[var(--ink-muted)] truncate">
                              {track.artist}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                          {formatTime(track.duration)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
              <Pagination
                page={likedPager.page}
                totalItems={likedPager.totalItems}
                pageSize={likedPager.pageSize}
                onPageChange={likedPager.setPage}
              />
            </div>
          )}

          {activeTab === 'offline' && (
            <div className="space-y-4">
              {!userHasGoPlus && (
                <div className="rounded-lg p-4 border border-amber-500/30 bg-amber-500/10 text-[var(--ink)] text-sm flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[var(--ink-muted)]">
                    Tính năng <strong className="text-amber-400">Offline Listening</strong> (tải &amp; lưu nhạc nghe ngoại tuyến) dành riêng cho gói{' '}
                    <strong className="text-[var(--ink)]">Sonora Go+ / Artist Pro</strong>.
                  </span>
                  <NavLink to="/subscription" className="streaming-btn px-4 py-2 text-xs">
                    Mở khóa Go+
                  </NavLink>
                </div>
              )}
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 space-y-1">
                {offlineSongs.length === 0 ? (
                  <div className="p-10 text-center text-sm font-sans-ui text-[var(--ink-muted)]">
                    Chưa có bài hát nào được lưu ngoại tuyến. Vào trang chi tiết bài hát bấm &ldquo;Lưu Offline (Go+)&rdquo;!
                  </div>
                ) : (
                  offlinePager.pagedItems.map((track, pageIdx) => {
                    const i = (offlinePager.page - 1) * offlinePager.pageSize + pageIdx;
                    return (
                      <div
                        key={`off-${track.id}`}
                        onClick={() => playSong(track, offlineSongs)}
                        className="rounded-md px-3.5 py-3 hover:bg-[var(--canvas-hover)] flex items-center justify-between gap-4 cursor-pointer group transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="font-mono tabular-nums text-xs font-medium text-[#FF6B4A] w-6 text-center">
                            {i + 1}
                          </span>
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            className="w-11 h-11 rounded-md border border-[var(--border-hairline)] object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors truncate">
                              {track.title}
                            </p>
                            <p className="font-sans-ui text-xs text-[var(--ink-muted)] truncate flex items-center gap-1.5">
                              <span>{track.artist}</span>
                              <span className="text-emerald-400 font-medium">· Offline cached ✓</span>
                            </p>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                          {formatTime(track.duration)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
              <Pagination
                page={offlinePager.page}
                totalItems={offlinePager.totalItems}
                pageSize={offlinePager.pageSize}
                onPageChange={offlinePager.setPage}
              />
            </div>
          )}

          {activeTab === 'playlists' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {playlists.length === 0 ? (
                  <div className="col-span-full p-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-center font-sans-ui text-sm text-[var(--ink-muted)]">
                    Bạn chưa tạo playlist nào. Hãy bấm &ldquo;Tạo Playlist mới&rdquo;!
                  </div>
                ) : (
                  myPlaylistsPager.pagedItems.map((pl) => (
                    <NavLink
                      to={`/playlist/${pl.id}`}
                      key={pl.id}
                      className="glass-card p-4 group block"
                    >
                      <div className="w-full aspect-square rounded-md overflow-hidden border border-[var(--border-hairline)] mb-3 bg-[var(--canvas-subtle)]">
                        <img
                          src={pl.coverUrl}
                          alt={pl.title}
                          className="w-full h-full object-cover neo-img-zoom"
                        />
                      </div>
                      <h3 className="font-display font-bold text-base text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors truncate">
                        {pl.title}
                      </h3>
                      <p className="font-mono tabular-nums text-xs text-[var(--ink-muted)] mt-1">
                        {pl.trackCount} bài hát
                      </p>
                    </NavLink>
                  ))
                )}
              </div>
              <Pagination
                page={myPlaylistsPager.page}
                totalItems={myPlaylistsPager.totalItems}
                pageSize={myPlaylistsPager.pageSize}
                onPageChange={myPlaylistsPager.setPage}
              />
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {savedEntries.length === 0 ? (
                  <div className="col-span-full p-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-center font-sans-ui text-sm text-[var(--ink-muted)]">
                    Chưa có Album hoặc Playlist nào được lưu.
                  </div>
                ) : (
                  savedPager.pagedItems.map((entry) =>
                    entry.kind === 'ALBUM' ? (
                      <NavLink
                        key={`alb-${entry.alb.id}`}
                        to={`/album/${entry.alb.id}`}
                        className="glass-card p-4 group block"
                      >
                        <div className="w-full aspect-square rounded-md overflow-hidden border border-[var(--border-hairline)] mb-3 bg-[var(--canvas-subtle)]">
                          <img
                            src={entry.alb.coverUrl}
                            alt={entry.alb.title}
                            className="w-full h-full object-cover neo-img-zoom"
                          />
                        </div>
                        <span className="inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-medium bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border border-[var(--border-hairline)]">
                          Album
                        </span>
                        <h3 className="font-display font-bold text-base text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors mt-1.5 truncate">
                          {entry.alb.title}
                        </h3>
                        <p className="font-sans-ui text-xs text-[var(--ink-muted)] mt-0.5 truncate">
                          {entry.alb.artist}
                        </p>
                      </NavLink>
                    ) : (
                      <NavLink
                        key={`pl-${entry.pl.id}`}
                        to={`/playlist/${entry.pl.id}`}
                        className="glass-card p-4 group block"
                      >
                        <div className="w-full aspect-square rounded-md overflow-hidden border border-[var(--border-hairline)] mb-3 bg-[var(--canvas-subtle)]">
                          <img
                            src={entry.pl.coverUrl}
                            alt={entry.pl.title}
                            className="w-full h-full object-cover neo-img-zoom"
                          />
                        </div>
                        <span className="inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-medium bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/25">
                          Playlist
                        </span>
                        <h3 className="font-display font-bold text-base text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors mt-1.5 truncate">
                          {entry.pl.title}
                        </h3>
                        <p className="font-mono tabular-nums text-xs text-[var(--ink-muted)] mt-0.5">
                          {entry.pl.trackCount} bài hát
                        </p>
                      </NavLink>
                    )
                  )
                )}
              </div>
              <Pagination
                page={savedPager.page}
                totalItems={savedPager.totalItems}
                pageSize={savedPager.pageSize}
                onPageChange={savedPager.setPage}
              />
            </div>
          )}

          {activeTab === 'following' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {followedArtists.length === 0 ? (
                  <div className="col-span-full p-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-center font-sans-ui text-sm text-[var(--ink-muted)]">
                    Bạn chưa theo dõi nghệ sĩ nào.
                  </div>
                ) : (
                  followingPager.pagedItems.map((art) => (
                    <NavLink
                      key={art.id}
                      to={`/artist/${art.id}`}
                      className="glass-card p-5 text-center space-y-3 group block"
                    >
                      <div className="w-24 h-24 mx-auto rounded-md overflow-hidden border border-[var(--border-hairline)] bg-[var(--canvas-subtle)]">
                        <img
                          src={art.avatarUrl || 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=300&auto=format&fit=crop'}
                          alt={art.name}
                          className="w-full h-full object-cover neo-img-zoom"
                        />
                      </div>
                      <div>
                        <p className="font-display font-bold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors truncate">
                          {art.name}
                        </p>
                        <p className="font-mono tabular-nums text-xs text-[var(--ink-muted)] mt-0.5">
                          {art.followers.toLocaleString()} theo dõi
                        </p>
                      </div>
                    </NavLink>
                  ))
                )}
              </div>
              <Pagination
                page={followingPager.page}
                totalItems={followingPager.totalItems}
                pageSize={followingPager.pageSize}
                onPageChange={followingPager.setPage}
              />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 space-y-1">
                {historySongs.length === 0 ? (
                  <div className="p-10 text-center text-sm font-sans-ui text-[var(--ink-muted)]">
                    Chưa có lịch sử nghe nhạc.
                  </div>
                ) : (
                  historyPager.pagedItems.map((track, pageIdx) => {
                    const i = (historyPager.page - 1) * historyPager.pageSize + pageIdx;
                    return (
                      <div
                        key={track.id}
                        onClick={() => playSong(track, historySongs)}
                        className="rounded-md px-3.5 py-3 hover:bg-[var(--canvas-hover)] flex items-center justify-between gap-4 cursor-pointer group transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="font-mono tabular-nums text-xs text-[var(--ink-subtle)] w-6 text-center">
                            {i + 1}
                          </span>
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            className="w-11 h-11 rounded-md border border-[var(--border-hairline)] object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors truncate">
                              {track.title}
                            </p>
                            <p className="font-sans-ui text-xs text-[var(--ink-muted)] truncate">
                              {track.artist}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                          {formatTime(track.duration)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
              <Pagination
                page={historyPager.page}
                totalItems={historyPager.totalItems}
                pageSize={historyPager.pageSize}
                onPageChange={historyPager.setPage}
              />
            </div>
          )}
        </>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePlaylist}
            className="glass-panel rounded-lg shadow-2xl max-w-md w-full p-6 space-y-4 animate-modal-pop"
          >
            <h3 className="font-display font-bold text-xl text-[var(--ink)]">
              Tạo Playlist cá nhân mới
            </h3>
            <ImageUploadField
              label="Ảnh bìa Playlist (tùy chọn)"
              value={newCoverUrl}
              onChange={setNewCoverUrl}
              folder="covers"
              shape="square"
            />
            <input
              type="text"
              placeholder="Tên playlist..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-ink)] px-3.5 py-2.5 text-sm font-sans-ui text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors"
              required
              autoFocus
            />
            <textarea
              placeholder="Mô tả..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              rows={3}
              className="w-full rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-ink)] p-3.5 text-sm font-sans-ui text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors"
            />
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="streaming-btn-secondary px-4 py-2 text-xs cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="streaming-btn px-5 py-2 text-xs cursor-pointer"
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

export default LibraryPage;
