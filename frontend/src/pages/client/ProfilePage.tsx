import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Play,
  Share2,
  Edit3,
  Upload,
  Pin,
  Heart,
  MessageSquare,
  Disc3,
  BarChart2,
  Trash2,
  Sparkles,
  CheckCircle2,
  FolderPlus,
  Repeat2,
  Link2,
  Download,
  ExternalLink,
} from 'lucide-react';
import { studioApi, type StudioDashboardResponse } from '../../api/studioApi';
import { musicApi, type ApiTrack } from '../../api/musicApi';
import { useAuthStore, hasGoPlus } from '../../store/useAuthStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import { getErrorMessage } from '../../api/axiosClient';
import type { Song } from '../../data/mockMusicData';
import { formatTime, toSong } from '../../utils/musicMapper';
import { AddToPlaylistModal } from '../../components/player/AddToPlaylistModal';
import { Pagination, usePagination } from '../../components/common/Pagination';

type ProfileTab = 'all' | 'popular' | 'tracks' | 'reposts' | 'albums' | 'playlists' | 'likes';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { playSong, currentSong, isPlaying } = usePlayerStore();

  const [dashboard, setDashboard] = useState<StudioDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>('all');
  const [toast, setToast] = useState<string | null>(null);
  const [playlistModalSong, setPlaylistModalSong] = useState<Song | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const loadProfile = () => {
    setLoading(true);
    studioApi
      .getDashboard()
      .then(setDashboard)
      .catch((err) => showToast(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const profile = dashboard?.profile;
  const stats = dashboard?.stats;
  const tracks = useMemo(() => dashboard?.tracks || [], [dashboard]);
  const albums = dashboard?.albums || [];
  const playlists = dashboard?.playlists || [];
  const likedTracks = dashboard?.likedTracks || [];
  const repostedTracks = useMemo(() => dashboard?.repostedTracks || [], [dashboard]);
  const followingArtists = dashboard?.followingArtists || [];
  const comments = dashboard?.comments || [];

  const pinnedTracks = useMemo(() => {
    if (!tracks.length) return [];
    const pinIds =
      stats?.pinnedTrackIds && stats.pinnedTrackIds.length > 0
        ? stats.pinnedTrackIds
        : stats?.pinnedTrackId
        ? [stats.pinnedTrackId]
        : [];
    const matched = pinIds
      .map((id) => tracks.find((t) => t.id === id))
      .filter((t): t is ApiTrack => !!t);
    return matched.length > 0 ? matched.slice(0, 5) : [tracks[0]];
  }, [tracks, stats]);

  const popularTracks = useMemo(() => [...tracks].sort((a, b) => b.plays - a.plays), [tracks]);
  const tracksPager = usePagination(tracks, 8, activeTab);
  const popularPager = usePagination(popularTracks, 8, activeTab);
  const repostedPager = usePagination(repostedTracks, 8, activeTab);
  const albumsPager = usePagination(albums, 6, activeTab);
  const playlistsPager = usePagination(playlists, 6, activeTab);
  const likedPager = usePagination(likedTracks, 8, activeTab);

  const isPro = profile?.role === 'ARTIST' || profile?.role === 'ADMIN' || profile?.subscriptionTier === 'ARTIST_PRO';
  const isGoPlusUser = hasGoPlus(user) || profile?.subscriptionTier === 'GO_PLUS';
  const displayName =
    (isPro ? profile?.stageName : null) || profile?.fullName || user?.fullName || profile?.stageName || user?.username || 'Sonora Member';
  const usedMinutes = Math.round(((stats?.usedSeconds || 0) / 60) * 10) / 10;

  const handleShareProfile = () => {
    const shareUrl = `${window.location.origin}/artist/${profile?.id || user?.id}`;
    navigator.clipboard?.writeText(shareUrl);
    showToast('Đã sao chép liên kết hồ sơ của bạn!');
  };

  const handleDeleteTrack = async (trackId: number) => {
    if (!window.confirm('Xóa bài hát này khỏi hệ thống?')) return;
    try {
      await studioApi.deleteTrack(trackId);
      showToast('Đã xóa bài hát.');
      loadProfile();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handlePinTrack = async (trackId: number) => {
    try {
      const res = await studioApi.pinTrack(trackId);
      showToast(res.message);
      loadProfile();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleQuickLike = async (trackId: number) => {
    try {
      await musicApi.toggleLike(trackId);
      loadProfile();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleQuickRepost = async (trackId: number) => {
    try {
      const res = await musicApi.toggleRepost(trackId);
      showToast(res.reposted ? 'Đã Repost tác phẩm lên tường của bạn!' : 'Đã gỡ Repost.');
      loadProfile();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const renderTrackRows = (
    list: ApiTrack[],
    allowManage = false,
    pager?: ReturnType<typeof usePagination<ApiTrack>>
  ) => {
    const songList = list.map(toSong);
    const itemsToRender = pager ? pager.pagedItems : list;
    const offset = pager ? (pager.page - 1) * pager.pageSize : 0;
    if (list.length === 0) {
      return (
        <div className="p-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-center text-sm text-[var(--ink-muted)] space-y-3">
          <p>Chưa có tác phẩm nào trong mục này.</p>
          {allowManage && (
            <button onClick={() => navigate('/studio')} className="streaming-btn px-5 py-2 text-xs cursor-pointer">
              + Đăng tải bài hát đầu tiên
            </button>
          )}
        </div>
      );
    }

    return (
      <>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 space-y-0.5">
          {itemsToRender.map((t, pageIdx) => {
            const idx = offset + pageIdx;
            const song = songList[idx];
            const isThisPlaying = isPlaying && currentSong?.id === t.id;
            return (
              <div
                key={t.id}
                onClick={() => playSong(song, songList)}
                className={`p-3 rounded-md flex items-center justify-between gap-3 cursor-pointer group transition-colors ${
                  isThisPlaying ? 'bg-[#FF5733]/12' : 'hover:bg-[var(--canvas-hover)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="font-mono text-xs text-[var(--ink-subtle)] w-5 text-center tabular-nums">
                    {isThisPlaying ? '▶' : idx + 1}
                  </span>
                  <img src={t.coverUrl} alt={t.title} className="w-11 h-11 rounded-lg object-cover flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <NavLink
                      to={`/track/${t.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] block truncate transition-colors"
                    >
                      {t.title}
                    </NavLink>
                    <p className="text-xs text-[var(--ink-muted)] truncate flex items-center gap-1.5 flex-wrap mt-0.5">
                      <span>{t.artist} • {t.genre} • {t.plays.toLocaleString()} lượt nghe</span>
                      {t.status === 'HIDDEN' && (
                        <span className="px-2 py-0.5 rounded-md bg-zinc-500/20 text-zinc-400 text-[10px] font-medium">
                          Demo ẩn
                        </span>
                      )}
                      {t.allowDownload && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[10px] font-medium">
                          <Download className="w-2.5 h-2.5" /> Free DL
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlaylistModalSong(song);
                    }}
                    className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] cursor-pointer"
                    title="Thêm vào Playlist"
                  >
                    <FolderPlus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleQuickRepost(t.id);
                    }}
                    className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-emerald-400 hover:bg-[var(--canvas-subtle)] cursor-pointer"
                    title="Repost lên hồ sơ"
                  >
                    <Repeat2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleQuickLike(t.id);
                    }}
                    className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-rose-400 hover:bg-[var(--canvas-subtle)] cursor-pointer"
                    title="Yêu thích"
                  >
                    <Heart className="w-4 h-4" />
                  </button>
                  {allowManage && (
                    <>
                      {t.status === 'HIDDEN' && t.demoToken && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard?.writeText(`${window.location.origin}/track/${t.id}?demo=${t.demoToken}`);
                            showToast('Đã sao chép link Demo riêng tư!');
                          }}
                          className="p-1.5 rounded-md bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 cursor-pointer"
                          title="Sao chép link Demo riêng tư"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {isPro && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            void handlePinTrack(t.id);
                          }}
                          className={`p-1.5 rounded-md cursor-pointer ${
                            stats?.pinnedTrackId === t.id
                              ? 'bg-[#FF5733]/20 text-[#FF6B4A]'
                              : 'text-[var(--ink-muted)] hover:text-[#FF6B4A] hover:bg-[var(--canvas-subtle)]'
                          }`}
                          title="Ghim làm Spotlight"
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDeleteTrack(t.id);
                        }}
                        className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                        title="Xóa bài hát"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <span className="font-mono text-xs text-[var(--ink-subtle)] w-11 text-right tabular-nums">
                    {formatTime(t.duration)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        {pager && (
          <Pagination
            page={pager.page}
            totalItems={pager.totalItems}
            pageSize={pager.pageSize}
            onPageChange={pager.setPage}
          />
        )}
      </>
    );
  };

  if (loading) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-16 text-center text-sm text-[var(--ink-muted)]">
        Đang tải hồ sơ cá nhân...
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 select-none">
      {/* ─── 1. Hero Banner + Avatar ──────────────────────────────────────── */}
      <section className="relative rounded-lg overflow-hidden border border-[var(--border-hairline)] bg-[#121218] min-h-[240px] sm:min-h-[270px] flex items-end shadow-xl">
        <img
          src={
            profile?.bannerUrl ||
            'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1400&auto=format&fit=crop'
          }
          alt={displayName}
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent" />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-end gap-5 text-white text-center sm:text-left">
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-md ring-4 ring-white/20 shadow-2xl overflow-hidden bg-[#FF5733] flex-shrink-0">
            {profile?.avatarUrl ? (
              <img src={profile.avatarUrl} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-display font-extrabold text-4xl text-white">
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>

          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
              <span className="px-3 py-0.5 rounded-md bg-[#FF5733]/25 border border-[#FF6B4A]/35 text-orange-200 text-xs font-semibold">
                {isPro
                  ? 'Artist Pro • Unlimited'
                  : isGoPlusUser
                  ? `Go+ Premium • ${usedMinutes}/60 phút`
                  : `Listener • ${usedMinutes}/60 phút`}
              </span>
              {profile?.isVerified && <CheckCircle2 className="w-4 h-4 text-sky-400" />}
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white truncate">
              {displayName}
            </h1>
            <p className="text-sm text-white/75 max-w-2xl line-clamp-2">
              {profile?.bio || `${displayName} • Thành viên Sonora`}
            </p>
            {(profile?.socialLinks?.instagram || profile?.socialLinks?.youtube) && (
              <div className="flex items-center justify-center sm:justify-start gap-2 pt-1 text-xs font-medium">
                {profile.socialLinks.instagram && (
                  <a
                    href={profile.socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" /> Instagram
                  </a>
                )}
                {profile.socialLinks.youtube && (
                  <a
                    href={profile.socialLinks.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" /> YouTube
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── 2. Sub-Nav Tabs + Actions ────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-semibold">
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'popular', label: `Phổ biến (${popularTracks.length})` },
            { id: 'tracks', label: `Bài hát (${tracks.length})` },
            { id: 'reposts', label: `Reposts (${repostedTracks.length})` },
            { id: 'albums', label: `Albums (${albums.length})` },
            { id: 'playlists', label: `Playlists (${playlists.length})` },
            { id: 'likes', label: `Đã thích (${likedTracks.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ProfileTab)}
              className={`px-4 py-2 rounded-md whitespace-nowrap cursor-pointer transition-all ${
                activeTab === tab.id
                  ? 'bg-[#FF5733] text-white shadow-md shadow-[#FF5733]/25'
                  : 'bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <button onClick={() => navigate('/studio')} className="streaming-btn px-4 py-2 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Đăng nhạc</span>
          </button>
          <button onClick={handleShareProfile} className="streaming-btn-secondary px-4 py-2 cursor-pointer">
            <Share2 className="w-3.5 h-3.5" />
            <span>Chia sẻ</span>
          </button>
          <button onClick={() => navigate('/settings')} className="streaming-btn-secondary px-4 py-2 cursor-pointer">
            <Edit3 className="w-3.5 h-3.5" />
            <span>Chỉnh sửa</span>
          </button>
        </div>
      </div>

      {/* ─── 3. Main 2-Column Body ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {activeTab === 'all' && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl text-[var(--ink)] flex items-center gap-2">
                  <Pin className="w-4 h-4 text-[#FF6B4A]" />
                  <span>Spotlight</span>
                </h2>
                <button
                  onClick={() => navigate('/studio')}
                  className="text-xs font-semibold text-[#FF6B4A] hover:underline cursor-pointer"
                >
                  {isPro ? 'Quản lý bài ghim →' : '+ Đăng nhạc →'}
                </button>
              </div>

              {pinnedTracks.length > 0 ? (
                <div className="space-y-3">
                  {pinnedTracks.map((pt, ptIdx) => (
                    <div
                      key={`prof-pin-${pt.id}`}
                      className="glass-card p-4 flex flex-col sm:flex-row items-center gap-4"
                    >
                      <img
                        src={pt.coverUrl}
                        alt={pt.title}
                        className="w-20 h-20 rounded-md object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0 text-center sm:text-left space-y-1">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] text-[10px] font-semibold">
                          Spotlight #{ptIdx + 1}
                        </span>
                        <NavLink
                          to={`/track/${pt.id}`}
                          className="font-display font-bold text-lg text-[var(--ink)] hover:text-[#FF6B4A] block truncate transition-colors"
                        >
                          {pt.title}
                        </NavLink>
                        <p className="text-xs text-[var(--ink-muted)]">
                          {pt.genre} • {pt.plays.toLocaleString()} lượt nghe • {pt.likesCount} lượt thích
                        </p>
                        <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
                          <button
                            onClick={() => playSong(toSong(pt), tracks.map(toSong))}
                            className="streaming-btn px-4 py-1.5 text-xs cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Phát ngay</span>
                          </button>
                          <button
                            onClick={() => setPlaylistModalSong(toSong(pt))}
                            className="streaming-btn-secondary px-3.5 py-1.5 text-xs cursor-pointer"
                          >
                            <FolderPlus className="w-3.5 h-3.5" />
                            <span>+ Playlist</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-[var(--border-ink)] bg-[var(--canvas-card)] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-display font-bold text-base text-[var(--ink)]">
                      Ghim tác phẩm nổi bật vào Spotlight
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {isPro
                        ? 'Bạn có thể đăng nhạc không giới hạn và ghim bài hát hay nhất lên đầu hồ sơ.'
                        : 'Tài khoản User được đăng tối đa 60 phút nhạc. Nâng cấp Artist Pro để đăng không giới hạn!'}
                    </p>
                  </div>
                  <button onClick={() => navigate('/studio')} className="streaming-btn px-5 py-2 text-xs cursor-pointer flex-shrink-0">
                    + Đăng nhạc ngay
                  </button>
                </div>
              )}
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'tracks') && (
            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                Bài hát bạn đã đăng ({tracks.length})
              </h2>
              {renderTrackRows(tracks, true, tracksPager)}
            </section>
          )}

          {activeTab === 'popular' && (
            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                Bài hát phổ biến nhất ({popularTracks.length})
              </h2>
              {renderTrackRows(popularTracks, true, popularPager)}
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'reposts') && (activeTab === 'reposts' || repostedTracks.length > 0) && (
            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[var(--ink)] flex items-center gap-2">
                <Repeat2 className="w-5 h-5 text-[#FF6B4A]" />
                <span>Đã Repost ({repostedTracks.length})</span>
              </h2>
              {renderTrackRows(repostedTracks, false, repostedPager)}
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'albums') && albums.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[var(--ink)] flex items-center gap-2">
                <Disc3 className="w-5 h-5 text-[#FF6B4A]" />
                <span>Album &amp; EP ({albums.length})</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {albumsPager.pagedItems.map((alb) => (
                  <NavLink key={alb.id} to={`/album/${alb.id}`} className="glass-card p-3 group">
                    <img src={alb.coverUrl} alt={alb.title} className="w-full aspect-square rounded-md object-cover mb-2.5" />
                    <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                      {alb.title}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">{alb.trackCount} bài hát</p>
                  </NavLink>
                ))}
              </div>
              <Pagination
                page={albumsPager.page}
                totalItems={albumsPager.totalItems}
                pageSize={albumsPager.pageSize}
                onPageChange={albumsPager.setPage}
              />
            </section>
          )}

          {activeTab === 'playlists' && (
            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                Playlist cá nhân ({playlists.length})
              </h2>
              {playlists.length === 0 ? (
                <div className="p-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-center text-sm text-[var(--ink-muted)]">
                  Bạn chưa có playlist nào. Hãy vào <NavLink to="/library" className="underline text-[#FF6B4A]">Thư viện</NavLink> để tạo playlist mới.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {playlistsPager.pagedItems.map((pl) => (
                      <NavLink key={pl.id} to={`/playlist/${pl.id}`} className="glass-card p-3 group">
                        <img src={pl.coverUrl} alt={pl.title} className="w-full aspect-square rounded-md object-cover mb-2.5" />
                        <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                          {pl.title}
                        </p>
                        <p className="text-xs text-[var(--ink-muted)]">{pl.trackCount} bài hát</p>
                      </NavLink>
                    ))}
                  </div>
                  <Pagination
                    page={playlistsPager.page}
                    totalItems={playlistsPager.totalItems}
                    pageSize={playlistsPager.pageSize}
                    onPageChange={playlistsPager.setPage}
                  />
                </>
              )}
            </section>
          )}

          {activeTab === 'likes' && (
            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                Bài hát đã thích ({likedTracks.length})
              </h2>
              {renderTrackRows(likedTracks, false, likedPager)}
            </section>
          )}
        </div>

        {/* RIGHT SIDEBAR */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Studio Snapshot */}
          <div className="glass-card p-5 space-y-4">
            <div>
              <span className="text-xs font-semibold text-[#FF6B4A]">Studio Snapshot</span>
              <h3 className="font-display font-bold text-base text-[var(--ink)] mt-0.5">
                {(stats?.plays || 0).toLocaleString()} tổng lượt nghe
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-md bg-[var(--canvas-subtle)]">
                <span className="text-[11px] text-[var(--ink-muted)] block">Lượt nghe</span>
                <span className="font-display font-bold text-base text-[var(--ink)]">{stats?.plays || 0}</span>
              </div>
              <div className="p-3 rounded-md bg-[var(--canvas-subtle)]">
                <span className="text-[11px] text-[var(--ink-muted)] block">Thích</span>
                <span className="font-display font-bold text-base text-[var(--ink)]">{stats?.likes || 0}</span>
              </div>
              <div className="p-3 rounded-md bg-[var(--canvas-subtle)]">
                <span className="text-[11px] text-[var(--ink-muted)] block">Bình luận</span>
                <span className="font-display font-bold text-base text-[var(--ink)]">{stats?.comments || 0}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/studio')}
              className="w-full streaming-btn py-2.5 text-xs cursor-pointer"
            >
              <BarChart2 className="w-4 h-4" />
              <span>Mở Studio &amp; Quản lý Nhạc</span>
            </button>

            <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">Hạn mức đăng nhạc:</span>
                <strong className="text-[#FF6B4A]">{isPro ? 'Không giới hạn' : `${usedMinutes} / 60 phút`}</strong>
              </div>
              {!isPro && (
                <>
                  <div className="w-full h-2 rounded-md bg-[var(--canvas-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#FF5733]"
                      style={{ width: `${Math.min(100, Math.round((usedMinutes / 60) * 100))}%` }}
                    />
                  </div>
                  <NavLink to="/subscription" className="text-xs font-medium text-[#FF6B4A] hover:underline block pt-0.5">
                    Nâng cấp Artist Pro để đăng không giới hạn →
                  </NavLink>
                </>
              )}
            </div>
          </div>

          {/* 3 Counters */}
          <div className="glass-card p-4 grid grid-cols-3 divide-x divide-[var(--border-hairline)] text-center">
            <div className="px-2">
              <span className="text-[11px] text-[var(--ink-muted)] block">Followers</span>
              <span className="font-display font-bold text-xl text-[var(--ink)]">{stats?.totalFollowers || 0}</span>
            </div>
            <div className="px-2">
              <span className="text-[11px] text-[var(--ink-muted)] block">Following</span>
              <span className="font-display font-bold text-xl text-[var(--ink)]">{stats?.followingCount || 0}</span>
            </div>
            <div className="px-2">
              <span className="text-[11px] text-[var(--ink-muted)] block">Tracks</span>
              <span className="font-display font-bold text-xl text-[var(--ink)]">{tracks.length}</span>
            </div>
          </div>

          {/* Recent Likes */}
          <div className="glass-card p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
              <span className="text-xs font-semibold flex items-center gap-1.5 text-[var(--ink)]">
                <Heart className="w-3.5 h-3.5 text-rose-500" /> Đã thích gần đây ({likedTracks.length})
              </span>
              <NavLink to="/library" className="text-xs font-medium text-[#FF6B4A] hover:underline">
                Xem tất cả
              </NavLink>
            </div>
            {likedTracks.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">Chưa thích bài hát nào.</p>
            ) : (
              <div className="space-y-2.5">
                {likedTracks.slice(0, 4).map((lt) => (
                  <div
                    key={lt.id}
                    onClick={() => playSong(toSong(lt), likedTracks.map(toSong))}
                    className="flex items-center gap-2.5 cursor-pointer group"
                  >
                    <img src={lt.coverUrl} alt={lt.title} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-xs text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                        {lt.title}
                      </p>
                      <p className="text-[11px] text-[var(--ink-muted)] truncate">{lt.artist}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Following Artists */}
          <div className="glass-card p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
              <span className="text-xs font-semibold text-[var(--ink)]">
                Đang theo dõi ({stats?.followingCount || 0})
              </span>
              <NavLink to="/library" className="text-xs font-medium text-[#FF6B4A] hover:underline">
                Xem tất cả
              </NavLink>
            </div>
            {followingArtists.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">Chưa theo dõi nghệ sĩ nào.</p>
            ) : (
              <div className="space-y-2.5">
                {followingArtists.slice(0, 4).map((fa) => (
                  <NavLink key={fa.id} to={`/artist/${fa.id}`} className="flex items-center justify-between gap-2 group">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={fa.avatarUrl || 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=200&auto=format&fit=crop'}
                        alt={fa.name}
                        className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                      />
                      <span className="font-medium text-xs text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                        {fa.name}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--ink-subtle)]">{fa.followers}</span>
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {/* Latest Comments */}
          <div className="glass-card p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
              <span className="text-xs font-semibold flex items-center gap-1.5 text-[var(--ink)]">
                <MessageSquare className="w-3.5 h-3.5 text-[#FF6B4A]" /> Bình luận gần đây
              </span>
            </div>
            {comments.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">Chưa có bình luận nào trên tác phẩm của bạn.</p>
            ) : (
              <div className="space-y-2.5">
                {comments.slice(0, 4).map((c) => (
                  <div key={c.id} className="text-xs border-b border-[var(--border-hairline)] pb-2.5 last:border-b-0">
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      <strong className="text-[var(--ink)]">{c.author}</strong> trên{' '}
                      <NavLink to={`/track/${c.trackId}`} className="text-[#FF6B4A] hover:underline">
                        {c.trackTitle}
                      </NavLink>
                      {c.atSecond !== undefined && c.atSecond !== null && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] font-mono text-[10px]">
                          @{formatTime(c.atSecond)}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-[var(--ink)] line-clamp-2">&ldquo;{c.content}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      <AddToPlaylistModal
        song={playlistModalSong}
        isOpen={!!playlistModalSong}
        onClose={() => setPlaylistModalSong(null)}
      />

      {toast && (
        <div className="fixed bottom-24 right-6 z-50 rounded-lg bg-[var(--canvas-card)] text-[var(--ink)] border border-[#FF5733]/35 shadow-2xl px-4 py-3 text-xs font-medium flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#FF6B4A]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
