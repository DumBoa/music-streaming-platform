import React, { useEffect, useState } from 'react';
import { useParams, NavLink, useNavigate } from 'react-router-dom';
import { Play, ArrowLeft, Bookmark } from 'lucide-react';
import { Pagination, usePagination } from '../../components/common/Pagination';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useAuthStore } from '../../store/useAuthStore';
import { getErrorMessage } from '../../api/axiosClient';
import { musicApi, type ApiAlbum } from '../../api/musicApi';
import { formatTime, toSong } from '../../utils/musicMapper';

export const AlbumDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { playSong } = usePlayerStore();

  const [album, setAlbum] = useState<ApiAlbum | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const albumTracksPager = usePagination(album?.tracks || [], 10, id);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const albumId = Number(id);
    if (!albumId) return;
    setLoading(true);
    musicApi
      .getAlbum(albumId)
      .then(setAlbum)
      .catch((err) => showToast(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-16 font-sans-ui text-sm text-[var(--ink-muted)] text-center">
        Đang tải Album...
      </div>
    );
  }

  if (!album) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-16 font-sans-ui text-sm text-[var(--ink-muted)] text-center">
        Không tìm thấy Album.
      </div>
    );
  }

  const tracks = (album.tracks || []).map(toSong);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await musicApi.toggleSaveCollection('ALBUM', album.id);
      setSaved(res.saved);
      showToast(res.saved ? 'Đã lưu Album vào thư viện.' : 'Đã bỏ lưu Album.');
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

      {/* Ambient Hero Header */}
      <div className="relative overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-6 sm:p-8 shadow-xl">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={album.coverUrl}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover scale-110 blur-3xl opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--canvas-card)] via-[var(--canvas-card)]/75 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end gap-8">
          <div className="w-48 sm:w-56 h-48 sm:h-56 rounded-lg border border-[var(--border-hairline)] shadow-2xl flex-shrink-0 overflow-hidden bg-[var(--canvas-subtle)] group">
            <img src={album.coverUrl} alt={album.title} className="w-full h-full object-cover neo-img-zoom" />
          </div>

          <div className="space-y-3 flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30">
                {album.albumType || 'Album'} · {album.genre || 'Mastered'}
              </span>
              <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-mono tabular-nums bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border border-[var(--border-hairline)]">
                {album.releaseYear}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[var(--ink)] tracking-tight leading-tight">
              {album.title}
            </h1>

            <p className="text-sm font-sans-ui text-[var(--ink-muted)]">
              Nghệ sĩ:{' '}
              <NavLink
                to={`/artist/${album.artistId}`}
                className="font-semibold text-[var(--ink)] hover:text-[#FF6B4A] transition-colors"
              >
                {album.artist}
              </NavLink>{' '}
              · <span className="font-mono tabular-nums">{tracks.length}</span> tác phẩm
            </p>

            {album.description && (
              <p className="text-sm font-sans-ui text-[var(--ink-muted)] max-w-xl leading-relaxed">
                {album.description}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button
                disabled={tracks.length === 0}
                onClick={() => tracks.length > 0 && playSong(tracks[0], tracks)}
                className="streaming-btn px-6 py-2.5 text-sm disabled:opacity-50 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current ml-0.5" />
                <span>Phát tất cả Album</span>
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
                <span>{saved ? 'Đã lưu Album' : 'Lưu vào Thư viện'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tracklist */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
          <h2 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
            Danh sách tác phẩm trong Album
          </h2>
          <span className="font-mono tabular-nums text-xs text-[var(--ink-subtle)]">
            {tracks.length} bài hát
          </span>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 space-y-1">
          {tracks.length === 0 ? (
            <div className="p-10 text-center font-sans-ui text-sm text-[var(--ink-muted)]">
              Album chưa có bài hát nào.
            </div>
          ) : (
            albumTracksPager.pagedItems.map((rawTrack, pageIdx) => {
              const idx = (albumTracksPager.page - 1) * albumTracksPager.pageSize + pageIdx;
              const track = tracks[idx] || toSong(rawTrack);
              return (
                <div
                  key={track.id}
                  onClick={() => playSong(track, tracks)}
                  className="rounded-md px-4 py-3 hover:bg-[var(--canvas-hover)] flex items-center justify-between gap-4 cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-mono tabular-nums text-xs text-[var(--ink-subtle)] w-6 text-center">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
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
                  <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                    {formatTime(track.duration)}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <Pagination
          page={albumTracksPager.page}
          totalItems={albumTracksPager.totalItems}
          pageSize={albumTracksPager.pageSize}
          onPageChange={albumTracksPager.setPage}
        />
      </div>
    </div>
  );
};

export default AlbumDetailPage;
