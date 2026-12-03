import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Play,
  Pause,
  Heart,
  ListPlus,
  Check,
  ArrowUpRight,
  Radio,
  Sparkles,
  Disc3,
  Shuffle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Flame,
  FolderPlus,
  Headphones,
  Repeat2,
} from 'lucide-react';
import { type Song } from '../../data/mockMusicData';
import {
  musicApi,
  type ApiAlbum,
  type ApiArtist,
  type ApiBanner,
  type ApiComment,
  type ApiPlaylist,
  type ApiTrack,
} from '../../api/musicApi';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useAuthStore, hasGoPlus } from '../../store/useAuthStore';
import { getErrorMessage } from '../../api/axiosClient';
import { formatTime, toSong } from '../../utils/musicMapper';
import { Pagination, usePagination } from '../../components/common/Pagination';
import { AddToPlaylistModal } from '../../components/player/AddToPlaylistModal';

const getTimeGreeting = (): { title: string; subtitle: string; suggestedMood: string } => {
  const h = new Date().getHours();
  if (h >= 5 && h < 12)
    return {
      title: 'Chào buổi sáng',
      subtitle: 'Khởi động ngày mới với những giai điệu đầy năng lượng',
      suggestedMood: 'vpop',
    };
  if (h >= 12 && h < 18)
    return {
      title: 'Chào buổi chiều',
      subtitle: 'Tập trung sáng tạo cùng playlist tuyển chọn dành cho bạn',
      suggestedMood: 'lofi',
    };
  return {
    title: 'Chào buổi tối',
    subtitle: 'Thư giãn cùng không gian âm nhạc chất lượng cao',
    suggestedMood: 'jazz',
  };
};

type StreamTab = 'all' | 'vpop' | 'jamendo' | 'db' | 'creative';
type VibeMood = 'default' | 'vpop' | 'remix' | 'lofi' | 'jazz' | 'indie';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const isGoPlus = hasGoPlus(user);
  const {
    currentSong,
    isPlaying,
    playSong,
    togglePlay,
    addToQueue,
    likedSongIds,
    toggleLikeTrack,
    syncInitialFeed,
  } = usePlayerStore();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [banners, setBanners] = useState<ApiBanner[]>([]);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);

  const [dbTracks, setDbTracks] = useState<ApiTrack[]>([]);
  const [newTracks, setNewTracks] = useState<ApiTrack[]>([]);
  const [liveVnTracks, setLiveVnTracks] = useState<ApiTrack[]>([]);
  const [liveJamendoTracks, setLiveJamendoTracks] = useState<ApiTrack[]>([]);
  const [officialPlaylists, setOfficialPlaylists] = useState<ApiPlaylist[]>([]);
  const [albums, setAlbums] = useState<ApiAlbum[]>([]);
  const [artists, setArtists] = useState<ApiArtist[]>([]);
  const [recentComments, setRecentComments] = useState<ApiComment[]>([]);
  const [recentHistoryTracks, setRecentHistoryTracks] = useState<ApiTrack[]>([]);
  const [followingTracks, setFollowingTracks] = useState<ApiTrack[]>([]);

  const [selectedMood, setSelectedMood] = useState<VibeMood>('default');
  const [activeTab, setActiveTab] = useState<StreamTab>('all');
  const [personalTab, setPersonalTab] = useState<'history' | 'following'>('history');
  const [heroIndex, setHeroIndex] = useState(0);
  const [addedFeedbackId, setAddedFeedbackId] = useState<number | null>(null);
  const [followedArtistIds, setFollowedArtistIds] = useState<number[]>([]);
  const [repostedTrackIds, setRepostedTrackIds] = useState<number[]>([]);
  const [playlistModalSong, setPlaylistModalSong] = useState<Song | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const showActionError = useCallback((msg: string) => {
    setActionError(msg);
    setTimeout(() => setActionError(null), 3500);
  }, []);

  const greeting = useMemo(() => getTimeGreeting(), []);

  const fetchHome = useCallback(
    async (opts?: { mood?: VibeMood; refresh?: boolean }) => {
      const targetMood = opts?.mood ?? 'default';
      const isRefresh = opts?.refresh ?? false;
      if (isRefresh || opts?.mood) setRefreshing(true);
      try {
        const data = await musicApi.getHome({
          mood: targetMood !== 'default' ? targetMood : undefined,
          refresh: isRefresh,
        });
        setBanners(data.banners || []);
        const db = data.trendingTracks || [];
        const latest = data.newTracks || [];
        const vn = data.liveVnTracks || [];
        const jam = data.liveJamendoTracks || [];
        setDbTracks(db);
        setNewTracks(latest);
        setLiveVnTracks(vn);
        setLiveJamendoTracks(jam);
        setAlbums(data.albums || []);
        setOfficialPlaylists(data.officialPlaylists || []);
        setArtists(data.artists || []);
        setRecentComments(data.recentComments || []);
        setRecentHistoryTracks(data.recentHistoryTracks || []);
        setFollowingTracks(data.followingTracks || []);

        const combined = [...db, ...vn, ...jam];
        if (combined.length > 0) {
          syncInitialFeed(combined.map(toSong));
        }
      } catch {
        // ignore silently
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [syncInitialFeed]
  );

  useEffect(() => {
    void fetchHome();
  }, [fetchHome]);

  useEffect(() => {
    if (!isAuthenticated) {
      setFollowedArtistIds([]);
      setRepostedTrackIds([]);
      return;
    }
    musicApi
      .getLibrary()
      .then((lib) => {
        setFollowedArtistIds((lib.followedArtists || []).map((a) => a.id));
        setRepostedTrackIds(lib.repostedTrackIds || []);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    if (banners.length <= 1 || bannerPaused) return;
    const timer = setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % banners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [banners.length, bannerPaused]);

  const combinedAllTracks = useMemo(() => {
    const seen = new Set<string>();
    const out: ApiTrack[] = [];
    for (const t of [...dbTracks, ...liveVnTracks, ...liveJamendoTracks]) {
      const key = t.catalogCode || `ID-${t.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push(t);
      }
    }
    return out;
  }, [dbTracks, liveVnTracks, liveJamendoTracks]);

  const creativeDrops = useMemo(
    () => newTracks.filter((t) => t.uploadType && t.uploadType !== 'ORIGINAL'),
    [newTracks]
  );

  const featuredTrack = useMemo(() => {
    if (currentSong) {
      const activeMatch = combinedAllTracks.find((t) => t.id === currentSong.id);
      if (activeMatch) return activeMatch;
    }
    if (combinedAllTracks.length === 0) return undefined;
    return combinedAllTracks[heroIndex % combinedAllTracks.length];
  }, [combinedAllTracks, currentSong, heroIndex]);

  const featuredSong = featuredTrack ? toSong(featuredTrack) : null;
  const isFeaturedPlaying = !!(featuredSong && isPlaying && currentSong?.id === featuredSong.id);

  const handleOpenTrackDetail = async (t: ApiTrack, e: React.MouseEvent) => {
    e.stopPropagation();
    if (t.id > 0) {
      navigate(`/track/${t.id}`);
      return;
    }
    try {
      const saved = await musicApi.ensureTrack(t);
      navigate(`/track/${saved.id}`);
    } catch {
      // ignore
    }
  };

  const handleAddQueueWithFeedback = (song: Song, e: React.MouseEvent) => {
    e.stopPropagation();
    addToQueue(song);
    setAddedFeedbackId(song.id);
    setTimeout(() => setAddedFeedbackId(null), 1800);
  };

  const handleQuickRepost = async (t: ApiTrack, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      let targetId = t.id;
      if (targetId <= 0) {
        const saved = await musicApi.ensureTrack(t);
        targetId = saved.id;
      }
      const res = await musicApi.toggleRepost(targetId);
      setRepostedTrackIds((prev) =>
        res.reposted ? (prev.includes(targetId) ? prev : [targetId, ...prev]) : prev.filter((id) => id !== targetId)
      );
    } catch (err) {
      showActionError(getErrorMessage(err));
    }
  };

  const handleToggleFollow = async (artistId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await musicApi.toggleFollowArtist(artistId);
      setFollowedArtistIds((prev) =>
        res.following ? [...prev, artistId] : prev.filter((id) => id !== artistId)
      );
      setArtists((prev) =>
        prev.map((a) => (a.id === artistId ? { ...a, followers: res.followersCount } : a))
      );
    } catch {
      // ignore
    }
  };

  const handleShuffleRadio = () => {
    if (combinedAllTracks.length === 0) return;
    const shuffled = [...combinedAllTracks].sort(() => Math.random() - 0.5).map(toSong);
    playSong(shuffled[0], shuffled);
  };

  const handleSelectVibe = (mood: VibeMood) => {
    setSelectedMood(mood);
    if (mood === 'remix') {
      setActiveTab('all');
    }
    void fetchHome({ mood, refresh: true });
  };

  const streamTracks = useMemo(() => {
    switch (activeTab) {
      case 'vpop':
        return liveVnTracks;
      case 'jamendo':
        return liveJamendoTracks;
      case 'db':
        return dbTracks;
      case 'creative':
        return creativeDrops;
      default:
        return combinedAllTracks;
    }
  }, [activeTab, combinedAllTracks, liveVnTracks, liveJamendoTracks, dbTracks, creativeDrops]);

  const streamSongs = useMemo(() => streamTracks.map(toSong), [streamTracks]);
  const streamPager = usePagination(streamTracks, 10, `${activeTab}|${selectedMood}`);
  const dropsPager = usePagination(newTracks, 8, newTracks.length);
  const playlistsPager = usePagination(officialPlaylists, 6, officialPlaylists.length);
  const albumsPager = usePagination(albums, 12, albums.length);
  const artistsPager = usePagination(artists, 6, artists.length);
  const currentBanner = banners[activeBannerIdx];

  const personalList = useMemo(() => {
    if (personalTab === 'following' && followingTracks.length > 0) return followingTracks;
    if (personalTab === 'history' && recentHistoryTracks.length > 0) return recentHistoryTracks;
    return followingTracks.length > 0 ? followingTracks : recentHistoryTracks;
  }, [personalTab, followingTracks, recentHistoryTracks]);

  const topChartTracks = useMemo(() => dbTracks.slice(0, 5), [dbTracks]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 space-y-8 select-none">
      {/* ─── 1. Compact Header & Mood Selector ────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
              {greeting.title}
              {isAuthenticated && user ? `, ${user.fullName || user.username}` : ''}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">{greeting.subtitle}</p>
          </div>

          <button
            onClick={handleShuffleRadio}
            className="streaming-btn px-4 py-2 text-xs sm:text-sm self-start sm:self-auto cursor-pointer"
          >
            <Radio className="w-4 h-4" />
            <span>Phát Radio Ngẫu Nhiên</span>
          </button>
        </div>

        {/* Mood Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'default', label: 'Tất cả' },
            { id: 'vpop', label: 'V-Pop Thịnh Hành' },
            { id: 'remix', label: 'Remix & Mixset' },
            { id: 'lofi', label: 'Lo-Fi Tập Trung' },
            { id: 'jazz', label: 'Acoustic & Chill' },
            { id: 'indie', label: 'Indie Việt' },
          ].map((v) => {
            const active = selectedMood === v.id;
            return (
              <button
                key={v.id}
                onClick={() => handleSelectVibe(v.id as VibeMood)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF5733] text-white'
                    : 'bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)]'
                }`}
              >
                {v.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── 2. Above-the-Fold 2-Column Split: Featured Hero + Top 5 Charts ── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Featured Track Spotlight */}
        {featuredSong && featuredTrack && (
          <section className="xl:col-span-7 flex flex-col justify-between rounded-lg overflow-hidden border border-[var(--border-hairline)] bg-[#14141C] relative shadow-lg">
            {/* Subtle Ambient Cover Blur (no flashy multi-color gradient) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <img
                src={featuredSong.coverUrl}
                alt=""
                className="w-full h-full object-cover scale-125 blur-[65px] opacity-30 saturate-125"
              />
              <div className="absolute inset-0 bg-[#121219]/75" />
            </div>

            <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-between h-full gap-5">
              {/* Top Strip */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FF5733]/20 border border-[#FF5733]/35 text-[11px] font-semibold text-[#FF7E5F]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF5733] animate-pulse" />
                    {currentSong?.id === featuredSong.id ? 'Đang phát' : 'Tiêu điểm'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-white/10 text-[11px] font-medium text-white/80">
                    {featuredSong.genre}
                  </span>
                </div>

                <button
                  onClick={() => setHeroIndex((prev) => prev + 1)}
                  className="text-xs font-medium text-white/70 hover:text-[#FF7E5F] flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Đổi bài tiêu điểm khác"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Đổi gợi ý</span>
                </button>
              </div>

              {/* Cover + Track Details */}
              <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 my-auto">
                <div
                  onClick={() => {
                    if (currentSong?.id === featuredSong.id) togglePlay();
                    else playSong(featuredSong, streamSongs);
                  }}
                  className="relative group cursor-pointer w-36 h-36 sm:w-44 sm:h-44 rounded-lg overflow-hidden shadow-xl ring-1 ring-white/15 flex-shrink-0"
                >
                  <img
                    src={featuredSong.coverUrl}
                    alt={featuredSong.title}
                    className="w-full h-full object-cover neo-img-zoom"
                  />
                  <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-11 h-11 rounded-md bg-[#FF5733] text-white shadow-lg flex items-center justify-center">
                      {isFeaturedPlaying ? (
                        <Pause className="w-5 h-5 fill-current" />
                      ) : (
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0 text-center sm:text-left space-y-2.5">
                  <p className="text-xs font-medium text-white/65 truncate">
                    {featuredSong.artist} • {featuredSong.album}
                  </p>

                  <button
                    onClick={(e) => handleOpenTrackDetail(featuredTrack, e)}
                    className="font-display font-bold text-2xl sm:text-3xl text-white hover:text-[#FF7E5F] transition-colors tracking-tight leading-snug text-center sm:text-left cursor-pointer block truncate max-w-full"
                  >
                    {featuredSong.title}
                  </button>

                  <p className="text-xs text-white/60 line-clamp-2 max-w-md">
                    {featuredTrack.credits || 'Âm thanh chất lượng cao trên hệ thống nghe nhạc trực tuyến Sonora.'}
                  </p>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1.5">
                    <button
                      onClick={() => {
                        if (currentSong?.id === featuredSong.id) togglePlay();
                        else playSong(featuredSong, streamSongs);
                      }}
                      className="streaming-btn px-5 py-2 text-xs sm:text-sm cursor-pointer"
                    >
                      {isFeaturedPlaying ? (
                        <>
                          <Pause className="w-4 h-4 fill-current" />
                          <span>Đang phát</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                          <span>Phát ngay</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setPlaylistModalSong(featuredSong)}
                      className="px-3.5 py-2 rounded-md bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                      <span>+ Playlist</span>
                    </button>

                    <button
                      onClick={() => toggleLikeTrack(featuredSong)}
                      className={`p-2 rounded-md border transition-all cursor-pointer ${
                        likedSongIds.includes(featuredSong.id)
                          ? 'bg-[#FF5733]/20 border-[#FF5733]/40 text-[#FF6B4A]'
                          : 'bg-white/10 border-white/15 text-white/75 hover:text-white'
                      }`}
                      title="Yêu thích"
                    >
                      <Heart className={`w-4 h-4 ${likedSongIds.includes(featuredSong.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Meta Line */}
              <div className="flex items-center justify-between text-[11px] text-white/50 pt-3 border-t border-white/10 font-mono tabular-nums">
                <span>{(featuredTrack.plays || 0).toLocaleString()} lượt nghe</span>
                <span>{formatTime(featuredSong.duration)}</span>
              </div>
            </div>
          </section>
        )}

        {/* Right: Top 5 BXH Thịnh hành */}
        <section className={`${featuredSong && featuredTrack ? 'xl:col-span-5' : 'xl:col-span-12'} rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-4 flex flex-col justify-between`}>
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
            <h2 className="font-display font-bold text-base text-[var(--ink)] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#FF5733]" />
              <span>Top 5 Thịnh hành</span>
            </h2>
            <span className="text-[11px] font-medium text-[var(--ink-subtle)]">Bảng xếp hạng</span>
          </div>

          <div className="flex-1 flex flex-col justify-center divide-y divide-[var(--border-hairline)] mt-1">
            {topChartTracks.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--ink-muted)]">Chưa có dữ liệu bảng xếp hạng.</p>
            ) : (
              topChartTracks.map((t, idx) => {
                const s = toSong(t);
                const isActive = isPlaying && currentSong?.id === s.id;
                return (
                  <div
                    key={`chart-${t.id}`}
                    onClick={() => playSong(s, topChartTracks.map(toSong))}
                    className={`py-2.5 px-2 rounded-md flex items-center justify-between gap-3 cursor-pointer group transition-colors ${
                      isActive ? 'bg-[#FF5733]/10' : 'hover:bg-[var(--canvas-hover)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-display font-bold text-sm w-5 text-center tabular-nums ${
                          idx === 0 ? 'text-[#FF5733]' : idx === 1 ? 'text-[#FF7E5F]' : 'text-[var(--ink-subtle)]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <img src={s.coverUrl} alt={s.title} className="w-10 h-10 rounded object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <p className={`font-display font-semibold text-sm truncate transition-colors ${isActive ? 'text-[#FF5733]' : 'text-[var(--ink)] group-hover:text-[#FF6B4A]'}`}>
                          {s.title}
                        </p>
                        <p className="text-xs text-[var(--ink-muted)] truncate">{s.artist}</p>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--ink-subtle)] flex-shrink-0 tabular-nums">
                      {t.plays.toLocaleString()}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* ─── 3. Campaign Banner Slider (if any) ────────────────────────────── */}
      {currentBanner && (
        <section
          onMouseEnter={() => setBannerPaused(true)}
          onMouseLeave={() => setBannerPaused(false)}
          className="rounded-lg overflow-hidden border border-[var(--border-hairline)] bg-[var(--canvas-card)] grid grid-cols-1 md:grid-cols-12 shadow-sm"
        >
          <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded bg-[#FF5733]/15 text-[#FF6B4A] text-[11px] font-semibold">
                  Chiến dịch nổi bật • {activeBannerIdx + 1}/{banners.length}
                </span>
                {banners.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setActiveBannerIdx((prev) => (prev - 1 + banners.length) % banners.length)}
                      className="p-1.5 rounded-md bg-[var(--canvas-subtle)] hover:bg-[var(--canvas-hover)] text-[var(--ink)] cursor-pointer transition-colors"
                      aria-label="Banner trước"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setActiveBannerIdx((prev) => (prev + 1) % banners.length)}
                      className="p-1.5 rounded-md bg-[var(--canvas-subtle)] hover:bg-[var(--canvas-hover)] text-[var(--ink)] cursor-pointer transition-colors"
                      aria-label="Banner tiếp"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-[var(--ink)]">
                {currentBanner.title}
              </h2>
              {currentBanner.subtitle && (
                <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">{currentBanner.subtitle}</p>
              )}
            </div>
            <div>
              <NavLink to={currentBanner.targetUrl || '/search'} className="streaming-btn px-4 py-2 text-xs inline-flex">
                <span>Khám phá ngay</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
          </div>
          <div className="md:col-span-5 h-44 md:h-auto overflow-hidden">
            <img src={currentBanner.imageUrl} alt={currentBanner.title} className="w-full h-full object-cover" />
          </div>
        </section>
      )}

      {/* ─── 4. Personalized Shelf (History & Following) ──────────────────── */}
      {isAuthenticated && (recentHistoryTracks.length > 0 || followingTracks.length > 0) && (
        <section className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display font-bold text-lg text-[var(--ink)] flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#FF5733]" />
              <span>Tiếp tục nghe</span>
            </h2>
            <div className="flex gap-1.5 text-xs font-semibold">
              {recentHistoryTracks.length > 0 && (
                <button
                  onClick={() => setPersonalTab('history')}
                  className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                    personalTab === 'history'
                      ? 'bg-[#FF5733] text-white'
                      : 'bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  Nghe gần đây ({recentHistoryTracks.length})
                </button>
              )}
              {followingTracks.length > 0 && (
                <button
                  onClick={() => setPersonalTab('following')}
                  className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                    personalTab === 'following'
                      ? 'bg-[#FF5733] text-white'
                      : 'bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  Đang theo dõi ({followingTracks.length})
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {personalList.slice(0, 4).map((t) => {
              const s = toSong(t);
              const active = isPlaying && currentSong?.id === s.id;
              return (
                <div
                  key={`pers-${t.id}`}
                  onClick={() => playSong(s, personalList.map(toSong))}
                  className="glass-card p-2.5 flex items-center gap-3 cursor-pointer group"
                >
                  <div className="relative w-12 h-12 rounded-md overflow-hidden flex-shrink-0 bg-[var(--canvas-subtle)]">
                    <img src={s.coverUrl} alt={s.title} className="w-full h-full object-cover neo-img-zoom" />
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      {active ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                      {s.title}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">{s.artist}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ─── 5. Mới phát hành (Compact Horizontal Cards) ───────────────────── */}
      {newTracks.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[var(--ink)]">
              Đề xuất &amp; Mới phát hành
            </h2>
            <NavLink to="/search" className="text-xs font-semibold text-[#FF6B4A] hover:underline">
              Xem tất cả
            </NavLink>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {dropsPager.pagedItems.map((t) => {
              const s = toSong(t);
              return (
                <div
                  key={`drop-${t.id}`}
                  onClick={() => playSong(s, newTracks.map(toSong))}
                  className="glass-card p-2.5 flex items-center gap-3 cursor-pointer group"
                >
                  <div className="relative w-12 h-12 rounded-md overflow-hidden flex-shrink-0 bg-[var(--canvas-subtle)]">
                    <img src={s.coverUrl} alt={s.title} className="w-full h-full object-cover neo-img-zoom" />
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                      {s.title}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">{s.artist}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <Pagination
            page={dropsPager.page}
            totalItems={dropsPager.totalItems}
            pageSize={dropsPager.pageSize}
            onPageChange={dropsPager.setPage}
          />
        </section>
      )}

      {/* ─── 6. Album & EP Showcase Grid ──────────────────────────────────── */}
      {albums.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[var(--ink)]">
              Album &amp; EP Tiêu biểu
            </h2>
            <NavLink to="/search" className="text-xs font-semibold text-[#FF6B4A] hover:underline">
              Khám phá thêm
            </NavLink>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {albumsPager.pagedItems.map((album) => (
              <NavLink
                key={album.id}
                to={`/album/${album.id}`}
                className="glass-card p-3 group flex flex-col justify-between"
              >
                <div className="aspect-square w-full rounded-md overflow-hidden relative mb-2.5 bg-[var(--canvas-subtle)]">
                  <img src={album.coverUrl} alt={album.title} className="w-full h-full object-cover neo-img-zoom" />
                  <div className="absolute bottom-2 right-2 w-9 h-9 rounded-md bg-[#FF5733] text-white shadow-lg flex items-center justify-center translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>
                <div className="space-y-0.5">
                  <p className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                    {album.title}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] truncate">
                    {album.artist}
                  </p>
                  <p className="text-[11px] text-[var(--ink-subtle)] truncate font-mono tabular-nums">
                    {album.trackCount} bài • {album.releaseYear}
                  </p>
                </div>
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

      {/* ─── 7. Official Curated Playlists ────────────────────────────────── */}
      {officialPlaylists.length > 0 && (
        <section className="space-y-3.5">
          <h2 className="font-display font-bold text-lg text-[var(--ink)]">
            Playlist Đề xuất từ Sonora
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {playlistsPager.pagedItems.map((pl) => (
              <NavLink
                key={pl.id}
                to={`/playlist/${pl.id}`}
                className="glass-card p-3.5 flex items-center gap-3.5 group"
              >
                <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0 bg-[var(--canvas-subtle)]">
                  <img src={pl.coverUrl} alt={pl.title} className="w-full h-full object-cover neo-img-zoom" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="px-2 py-0.5 rounded bg-[#FF5733]/15 text-[#FF6B4A] text-[10px] font-semibold">
                    Official Playlist
                  </span>
                  <h4 className="font-display font-bold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] truncate transition-colors">
                    {pl.title}
                  </h4>
                  <p className="text-xs text-[var(--ink-muted)] truncate">
                    {pl.trackCount} bài hát • {pl.curator}
                  </p>
                </div>
                <Disc3 className="w-4 h-4 text-[#FF6B4A]/70 flex-shrink-0 group-hover:rotate-45 transition-transform duration-300" />
              </NavLink>
            ))}
          </div>
          <Pagination
            page={playlistsPager.page}
            totalItems={playlistsPager.totalItems}
            pageSize={playlistsPager.pageSize}
            onPageChange={playlistsPager.setPage}
          />
        </section>
      )}

      {/* ─── 8. Main Stream Tracklist ─────────────────────────────────────── */}
      <section className="space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { key: 'all', label: `Tất cả (${combinedAllTracks.length})` },
              { key: 'vpop', label: `Nhạc Việt (${liveVnTracks.length})` },
              { key: 'jamendo', label: `Jamendo Full (${liveJamendoTracks.length})` },
              { key: 'db', label: `Studio (${dbTracks.length})` },
              { key: 'creative', label: `Remix / Cover (${creativeDrops.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as StreamTab)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-[#FF5733] text-white'
                    : 'bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => void fetchHome({ mood: selectedMood, refresh: true })}
              disabled={refreshing}
              className="streaming-btn-secondary px-3 py-1.5 text-xs cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#FF6B4A] ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Đang làm mới...' : 'Làm mới'}</span>
            </button>
            <NavLink to="/search" className="text-xs font-semibold text-[#FF6B4A] hover:underline">
              Xem tất cả →
            </NavLink>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 space-y-0.5">
          {loading ? (
            <div className="p-10 text-center text-sm text-[var(--ink-muted)]">
              Đang tải danh sách bài hát...
            </div>
          ) : streamTracks.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--ink-muted)]">
              Chưa có bài hát nào trong mục này.
            </div>
          ) : (
            streamPager.pagedItems.map((rawTrack, pageIdx) => {
              const index = (streamPager.page - 1) * streamPager.pageSize + pageIdx;
              const song = toSong(rawTrack);
              const isThisPlaying = isPlaying && currentSong?.id === song.id;
              const isLiked = likedSongIds.includes(song.id);
              const isJustAdded = addedFeedbackId === song.id;
              const isItunes = rawTrack.catalogCode?.startsWith('ITUNES-');
              const isJamendo = rawTrack.catalogCode?.startsWith('JAM-');

              return (
                <div
                  key={`${rawTrack.catalogCode || rawTrack.id}-${index}`}
                  onClick={() => playSong(song, streamSongs)}
                  className={`group px-3 py-2.5 rounded-md flex items-center justify-between gap-4 cursor-pointer select-none transition-colors ${
                    currentSong?.id === song.id
                      ? 'bg-[#FF5733]/12 text-[#FF6B4A]'
                      : 'hover:bg-[var(--canvas-hover)]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-6 text-center font-mono text-xs text-[var(--ink-subtle)] flex-shrink-0 flex items-center justify-center">
                      {isThisPlaying ? (
                        <div className="flex items-end justify-center gap-0.5 h-3.5">
                          <span className="w-0.5 rounded-full bg-[#FF5733] animate-equalizer-1" />
                          <span className="w-0.5 rounded-full bg-[#FF7E5F] animate-equalizer-2" />
                          <span className="w-0.5 rounded-full bg-[#FF5733] animate-equalizer-3" />
                        </div>
                      ) : (
                        <>
                          <span className="group-hover:hidden tabular-nums">{index + 1}</span>
                          <Play className="w-3.5 h-3.5 fill-current hidden group-hover:inline-block text-[#FF6B4A]" />
                        </>
                      )}
                    </div>

                    <div className="w-10 h-10 rounded flex-shrink-0 relative overflow-hidden bg-[var(--canvas-subtle)]">
                      <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={(e) => handleOpenTrackDetail(rawTrack, e)}
                          className={`font-display font-semibold text-sm truncate text-left transition-colors cursor-pointer ${
                            currentSong?.id === song.id
                              ? 'text-[#FF6B4A]'
                              : 'text-[var(--ink)] hover:text-[#FF6B4A]'
                          }`}
                        >
                          {song.title}
                        </button>
                        {isItunes ? (
                          <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 text-[10px] font-medium">
                            Preview 30s
                          </span>
                        ) : isJamendo ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-medium">
                            Full Track
                          </span>
                        ) : rawTrack.uploadType && rawTrack.uploadType !== 'ORIGINAL' ? (
                          <span className="px-2 py-0.5 rounded bg-[#FF5733]/15 text-[#FF6B4A] text-[10px] font-medium">
                            {rawTrack.uploadType}
                          </span>
                        ) : null}
                        {rawTrack.isGoPlusOnly && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-semibold">
                            Go+
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                        {rawTrack.artistId > 0 ? (
                          <NavLink
                            to={`/artist/${rawTrack.artistId}`}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:text-[var(--ink)] hover:underline"
                          >
                            {song.artist}
                          </NavLink>
                        ) : (
                          <span>{song.artist}</span>
                        )}{' '}
                        • {song.album}
                      </p>
                    </div>
                  </div>

                  <div className="hidden md:flex items-center text-xs text-[var(--ink-subtle)] flex-shrink-0">
                    <span className="w-28 truncate">{song.genre}</span>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPlaylistModalSong(song);
                      }}
                      className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] opacity-70 group-hover:opacity-100 transition-all cursor-pointer"
                      title="Thêm vào Playlist"
                    >
                      <FolderPlus className="w-4 h-4" />
                    </button>

                    <button
                      onClick={(e) => handleQuickRepost(rawTrack, e)}
                      className={`p-1.5 rounded-md transition-all cursor-pointer ${
                        repostedTrackIds.includes(rawTrack.id)
                          ? 'text-emerald-400 bg-emerald-500/15'
                          : 'text-[var(--ink-muted)] hover:text-emerald-400 hover:bg-[var(--canvas-subtle)] opacity-70 group-hover:opacity-100'
                      }`}
                      title="Repost lên hồ sơ"
                    >
                      <Repeat2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleLikeTrack(song);
                      }}
                      className={`p-1.5 rounded-md transition-all cursor-pointer ${
                        isLiked
                          ? 'text-rose-500 bg-rose-500/15'
                          : 'text-[var(--ink-muted)] hover:text-rose-400 hover:bg-[var(--canvas-subtle)] opacity-70 group-hover:opacity-100'
                      }`}
                      title="Yêu thích"
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      onClick={(e) => handleAddQueueWithFeedback(song, e)}
                      className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] opacity-70 group-hover:opacity-100 transition-all cursor-pointer"
                      title="Thêm vào hàng đợi"
                    >
                      {isJustAdded ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <ListPlus className="w-4 h-4" />
                      )}
                    </button>

                    <span className="w-11 text-right font-mono text-xs text-[var(--ink-subtle)] tabular-nums">
                      {formatTime(song.duration)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <Pagination
          page={streamPager.page}
          totalItems={streamPager.totalItems}
          pageSize={streamPager.pageSize}
          onPageChange={streamPager.setPage}
        />
      </section>

      {/* ─── 9. Featured Artists Strip ────────────────────────────────────── */}
      {artists.length > 0 && (
        <section className="space-y-3.5">
          <h2 className="font-display font-bold text-lg text-[var(--ink)]">
            Nghệ sĩ nổi bật
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {artistsPager.pagedItems.map((artist) => {
              const isFollowed = followedArtistIds.includes(artist.id);
              return (
                <div
                  key={artist.id}
                  className="glass-card p-3.5 space-y-3 text-center group flex flex-col justify-between"
                >
                  <NavLink to={`/artist/${artist.id}`} className="block">
                    <div className="w-20 h-20 mx-auto rounded-full overflow-hidden shadow-md ring-2 ring-transparent group-hover:ring-[#FF5733]/50 transition-all bg-[var(--canvas-subtle)]">
                      <img
                        src={
                          artist.avatarUrl ||
                          'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=300&auto=format&fit=crop'
                        }
                        alt={artist.name}
                        className="w-full h-full object-cover neo-img-zoom"
                      />
                    </div>
                  </NavLink>

                  <div>
                    <NavLink
                      to={`/artist/${artist.id}`}
                      className="font-display font-semibold text-sm text-[var(--ink)] group-hover:text-[#FF6B4A] block truncate transition-colors"
                    >
                      {artist.name}
                    </NavLink>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      {artist.followers.toLocaleString()} theo dõi
                    </p>
                  </div>

                  <button
                    onClick={(e) => handleToggleFollow(artist.id, e)}
                    className={`w-full py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                      isFollowed
                        ? 'bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30'
                        : 'bg-[var(--canvas-subtle)] hover:bg-[#FF5733] hover:text-white text-[var(--ink)]'
                    }`}
                  >
                    {isFollowed ? 'Đang theo dõi ✓' : 'Theo dõi'}
                  </button>
                </div>
              );
            })}
          </div>
          <Pagination
            page={artistsPager.page}
            totalItems={artistsPager.totalItems}
            pageSize={artistsPager.pageSize}
            onPageChange={artistsPager.setPage}
          />
        </section>
      )}

      {/* ─── 10. Community Pulse & Subtle Go+ Callout ─────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className={`${!isGoPlus ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-3`}>
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[var(--ink)] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#FF5733]" />
              <span>Cộng đồng đang nói gì</span>
            </h2>
            <span className="text-xs text-[var(--ink-subtle)]">Bình luận mới</span>
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-2 divide-y divide-[var(--border-hairline)]">
            {recentComments.length === 0 ? (
              <p className="p-6 text-xs text-[var(--ink-muted)]">
                Chưa có bình luận mới. Hãy vào bài hát chia sẻ cảm nhận đầu tiên!
              </p>
            ) : (
              recentComments.slice(0, 4).map((c) => (
                <div
                  key={`pulse-${c.id}`}
                  onClick={() => navigate(`/track/${c.trackId}`)}
                  className="p-2.5 rounded-md hover:bg-[var(--canvas-hover)] flex items-start gap-3 cursor-pointer group transition-colors"
                >
                  <img src={c.avatar} alt={c.author} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[var(--ink-muted)] truncate">
                      <strong className="text-[var(--ink)]">{c.author}</strong> tại{' '}
                      <span className="text-[#FF6B4A] font-medium group-hover:underline">{c.trackTitle}</span>
                      {c.atSecond !== undefined && c.atSecond !== null && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded bg-[#FF5733]/15 text-[#FF6B4A] font-mono text-[10px]">
                          @{formatTime(c.atSecond)}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[var(--ink)] mt-0.5 line-clamp-1">
                      &ldquo;{c.content}&rdquo;
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {!isGoPlus && (
          <section className="lg:col-span-5 rounded-lg border border-[#FF5733]/30 bg-[var(--canvas-card)] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FF5733]/15 text-[#FF6B4A] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Sonora Go+
              </span>
              <h3 className="font-display font-bold text-lg text-[var(--ink)] leading-snug">
                Nghe nhạc không quảng cáo, Hi-Res FLAC &amp; DJ Deck chuyên nghiệp
              </h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Mở khóa chất lượng âm thanh lossless, tải nhạc nghe offline và công cụ DJ trực tiếp trên trình duyệt.
              </p>
            </div>
            <div>
              <NavLink to="/subscription" className="streaming-btn px-5 py-2.5 text-xs inline-flex">
                Trải nghiệm Go+ 49k →
              </NavLink>
            </div>
          </section>
        )}
      </div>

      <AddToPlaylistModal
        song={playlistModalSong}
        isOpen={!!playlistModalSong}
        onClose={() => setPlaylistModalSong(null)}
      />

      {actionError && (
        <div className="fixed bottom-24 right-4 sm:right-8 z-50 max-w-sm rounded-lg bg-rose-600 text-white shadow-xl px-4 py-3 text-xs font-medium flex items-center justify-between gap-3">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="underline text-[11px] flex-shrink-0 cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}
    </div>
  );
};
