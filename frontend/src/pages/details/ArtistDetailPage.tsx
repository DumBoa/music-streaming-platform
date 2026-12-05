import React, { useEffect, useState } from 'react';
import { useParams, NavLink, useNavigate } from 'react-router-dom';
import { Play, ArrowLeft, CheckCircle2, Pin, Disc3, ExternalLink } from 'lucide-react';
import { Pagination, usePagination } from '../../components/common/Pagination';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useAuthStore } from '../../store/useAuthStore';
import { getErrorMessage } from '../../api/axiosClient';
import { musicApi, type ApiArtist } from '../../api/musicApi';
import { formatTime, toSong } from '../../utils/musicMapper';

export const ArtistDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { playSong } = usePlayerStore();

  const [artist, setArtist] = useState<ApiArtist | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const artistTracksPager = usePagination(artist?.tracks || [], 8, id);
  const artistAlbumsPager = usePagination(artist?.albums || [], 6, id);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const artistId = Number(id);
    if (!artistId) return;
    setLoading(true);
    musicApi
      .getArtist(artistId)
      .then(setArtist)
      .catch((err) => showToast(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-16 font-sans-ui text-sm text-[var(--ink-muted)] text-center">
        Đang tải hồ sơ Nghệ sĩ...
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-16 font-sans-ui text-sm text-[var(--ink-muted)] text-center">
        Không tìm thấy Nghệ sĩ.
      </div>
    );
  }

  const tracks = (artist.tracks || []).map(toSong);
  const pinnedList = (artist.pinnedTracks && artist.pinnedTracks.length > 0
    ? artist.pinnedTracks
    : artist.pinnedTrack
    ? [artist.pinnedTrack]
    : []
  ).map(toSong);
  const albums = artist.albums || [];
  const socialEntries = Object.entries(artist.socialLinks || {}).filter(([, url]) => url && url.trim() !== '');

  const handleToggleFollow = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await musicApi.toggleFollowArtist(artist.id);
      setArtist({
        ...artist,
        isFollowing: res.following,
        followers: res.followersCount,
      });
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const bannerImage =
    artist.bannerUrl ||
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1200&auto=format&fit=crop';
  const avatarImage =
    artist.avatarUrl ||
    'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=300&auto=format&fit=crop';

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-10 select-none">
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

      {/* Ambient Hero Banner */}
      <div className="relative rounded-lg border border-[var(--border-hairline)] shadow-2xl overflow-hidden min-h-[280px] sm:min-h-[320px] flex items-end bg-zinc-950">
        <img
          src={bannerImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-40"
        />
        <img
          src={bannerImage}
          alt={artist.name}
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />

        <div className="relative z-10 w-full p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 text-white text-center sm:text-left w-full">
            <div className="w-24 sm:w-28 h-24 sm:h-28 rounded-md border-2 border-white/25 shadow-2xl overflow-hidden flex-shrink-0 bg-black/50">
              <img
                src={avatarImage}
                alt={artist.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                {artist.isVerified ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 backdrop-blur-md">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Nghệ sĩ xác thực
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-[#FF5733]/20 text-[#FF8566] border border-[#FF5733]/35 backdrop-blur-md">
                    Creator Channel
                  </span>
                )}
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white">
                {artist.name}
              </h1>
              <p className="text-xs sm:text-sm text-white/80 font-sans-ui">
                <span className="font-mono tabular-nums font-medium">{artist.monthlyListeners.toLocaleString()}</span> người nghe hàng tháng ·{' '}
                <span className="font-mono tabular-nums font-medium">{artist.followers.toLocaleString()}</span> theo dõi ·{' '}
                <span className="font-mono tabular-nums font-medium">{tracks.length}</span> tác phẩm
              </p>
            </div>

            <button
              onClick={handleToggleFollow}
              className={`sm:ml-auto rounded-md px-6 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                artist.isFollowing
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 backdrop-blur-md hover:bg-emerald-500/30'
                  : 'streaming-btn'
              }`}
            >
              {artist.isFollowing ? 'Đang theo dõi ✓' : '+ Theo dõi'}
            </button>
          </div>
        </div>
      </div>

      {/* Pinned Track Spotlight (Up to 5 Tracks) */}
      {pinnedList.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-display font-bold text-lg text-[var(--ink)]">
              <Pin className="w-4 h-4 text-[#FF6B4A]" />
              <span>Tác phẩm ghim nổi bật</span>
              <span className="font-mono tabular-nums text-xs text-[var(--ink-subtle)]">
                ({pinnedList.length}/5)
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pinnedList.map((pTrack, pIdx) => (
              <div
                key={`pin-${pTrack.id}`}
                className="glass-card p-4 border-[#FF5733]/25 flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-14 h-14 rounded-md overflow-hidden border border-[var(--border-hairline)] flex-shrink-0 bg-[var(--canvas-subtle)]">
                    <img
                      src={pTrack.coverUrl}
                      alt={pTrack.title}
                      className="w-full h-full object-cover neo-img-zoom"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-mono tabular-nums font-medium bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/25 mb-1">
                      Spotlight #{pIdx + 1}
                    </span>
                    <NavLink
                      to={`/track/${pTrack.id}`}
                      className="font-display font-bold text-base text-[var(--ink)] hover:text-[#FF6B4A] transition-colors block truncate"
                    >
                      {pTrack.title}
                    </NavLink>
                    <p className="text-xs font-sans-ui text-[var(--ink-muted)] truncate">
                      {pTrack.genre} · <span className="font-mono tabular-nums">{pTrack.plays.toLocaleString()}</span> lượt phát
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => playSong(pTrack, tracks)}
                  className="streaming-btn px-4 py-2 text-xs flex-shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Nghe</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Discography / Tracks */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
                Tác phẩm đã phát hành
              </h2>
              <span className="font-mono tabular-nums text-xs text-[var(--ink-subtle)]">
                {tracks.length} bài hát
              </span>
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 space-y-1">
              {tracks.length === 0 ? (
                <div className="p-10 text-center font-sans-ui text-sm text-[var(--ink-muted)]">
                  Nghệ sĩ chưa phát hành bài hát nào.
                </div>
              ) : (
                artistTracksPager.pagedItems.map((rawTrack, pageIdx) => {
                  const i = (artistTracksPager.page - 1) * artistTracksPager.pageSize + pageIdx;
                  const song = tracks[i] || toSong(rawTrack);
                  return (
                    <div
                      key={song.id}
                      onClick={() => playSong(song, tracks)}
                      className="rounded-md px-3.5 py-3 hover:bg-[var(--canvas-hover)] flex items-center justify-between gap-3 cursor-pointer group transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="font-mono tabular-nums text-xs text-[var(--ink-subtle)] w-5 text-center">
                          {i + 1}
                        </span>
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="w-11 h-11 rounded-md border border-[var(--border-hairline)] object-cover flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <NavLink
                            to={`/track/${song.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors block truncate"
                          >
                            {song.title}
                          </NavLink>
                          <p className="font-sans-ui text-xs text-[var(--ink-muted)] mt-0.5 truncate">
                            {song.album} · <span className="font-mono tabular-nums">{song.plays.toLocaleString()}</span> lượt nghe
                          </p>
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                        {formatTime(song.duration)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <Pagination
              page={artistTracksPager.page}
              totalItems={artistTracksPager.totalItems}
              pageSize={artistTracksPager.pageSize}
              onPageChange={artistTracksPager.setPage}
            />
          </div>

          {/* Albums & EPs */}
          {albums.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <h2 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight flex items-center gap-2">
                  <Disc3 className="w-5 h-5 text-[#FF6B4A]" />
                  <span>Album &amp; EP phát hành</span>
                </h2>
                <span className="font-mono tabular-nums text-xs text-[var(--ink-subtle)]">
                  {albums.length} tuyển tập
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {artistAlbumsPager.pagedItems.map((alb) => (
                  <NavLink
                    key={alb.id}
                    to={`/album/${alb.id}`}
                    className="glass-card p-3.5 group block"
                  >
                    <div className="w-full aspect-square rounded-md overflow-hidden border border-[var(--border-hairline)] mb-3 bg-[var(--canvas-subtle)]">
                      <img
                        src={alb.coverUrl}
                        alt={alb.title}
                        className="w-full h-full object-cover neo-img-zoom"
                      />
                    </div>
                    <span className="inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-medium bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border border-[var(--border-hairline)]">
                      {alb.albumType} · <span className="font-mono tabular-nums ml-1">{alb.releaseYear}</span>
                    </span>
                    <p className="font-display font-bold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] transition-colors truncate mt-1.5">
                      {alb.title}
                    </p>
                    <p className="font-mono tabular-nums text-xs text-[var(--ink-muted)] mt-0.5">
                      {alb.trackCount} bài hát
                    </p>
                  </NavLink>
                ))}
              </div>

              <Pagination
                page={artistAlbumsPager.page}
                totalItems={artistAlbumsPager.totalItems}
                pageSize={artistAlbumsPager.pageSize}
                onPageChange={artistAlbumsPager.setPage}
              />
            </div>
          )}
        </div>

        {/* Bio & Social Links */}
        <div className="lg:col-span-4 space-y-4">
          <div className="border-b border-[var(--border-hairline)] pb-3">
            <h2 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
              Tiểu sử nghệ sĩ
            </h2>
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-6 space-y-5">
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed font-sans-ui">
              {artist.bio || 'Nghệ sĩ độc lập phát hành nhạc chất lượng cao trên hệ thống Sonora.'}
            </p>

            <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
              <span className="text-xs font-medium text-[var(--ink-subtle)] block">
                Dòng nhạc đại diện
              </span>
              <div className="flex flex-wrap gap-2">
                {(artist.genres || []).map((g) => (
                  <span
                    key={g}
                    className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/25"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>

            {socialEntries.length > 0 && (
              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                <span className="text-xs font-medium text-[var(--ink-subtle)] block">
                  Liên kết mạng xã hội
                </span>
                <div className="space-y-2">
                  {socialEntries.map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-subtle)] hover:bg-[var(--canvas-hover)] hover:border-[#FF5733]/35 text-sm font-medium text-[var(--ink)] transition-colors capitalize"
                    >
                      <span>{platform}</span>
                      <ExternalLink className="w-4 h-4 text-[var(--ink-muted)]" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArtistDetailPage;
