import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate, useOutletContext } from 'react-router-dom';
import {
  Disc3,
  Trash2,
  AlertTriangle,
  Send,
  Crown,
  Headphones,
  MessageSquare,
  Play,
  Heart,
  Repeat2,
  Users,
  Plus,
  Edit3,
  BarChart3,
  TrendingUp,
  ExternalLink,
  Music,
  Globe,
  Lock
} from 'lucide-react';
import type { StudioTrack, StudioStats } from '../../components/studio/types';
import { INITIAL_STUDIO_STATS } from '../../components/studio/mockStudioData';
import type { StudioOutletContext } from '../../components/studio/StudioLayout';
import { StudioTrackList } from '../../components/studio/StudioTrackList';
import { StudioInsightsTab } from '../../components/studio/StudioInsightsTab';
import { StudioUploadModal } from '../../components/studio/StudioUploadModal';
import { StudioEditModal } from '../../components/studio/StudioEditModal';
import { StudioTrackProModal } from '../../components/studio/StudioTrackProModal';
import { StudioAlbumEditModal } from '../../components/studio/StudioAlbumEditModal';
import { usePlayerStore } from '../../store/usePlayerStore';
import { studioApi, type ModerationReportItem, type SupportTicketItem } from '../../api/studioApi';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { musicApi, type ApiAlbum, type ApiCategory, type ApiComment, type ApiTrack } from '../../api/musicApi';
import { getErrorMessage } from '../../api/axiosClient';
import { useAuthStore } from '../../store/useAuthStore';
import { Pagination, usePagination } from '../../components/common/Pagination';

const formatDuration = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
};

const toLrcText = (lyrics?: { time: number; text: string }[]): string => {
  if (!lyrics || lyrics.length === 0) return '';
  return lyrics
    .map((l) => {
      const m = Math.floor(l.time / 60);
      const s = Math.floor(l.time % 60);
      return `[${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}.00] ${l.text}`;
    })
    .join('\n');
};

const mapApiTrackToStudio = (t: ApiTrack): StudioTrack => ({
  id: String(t.id),
  title: t.title,
  artist: t.artist,
  coverUrl: t.coverUrl,
  duration: formatDuration(t.duration),
  durationSeconds: t.duration,
  uploadDate: t.createdAt ? new Date(t.createdAt).toLocaleDateString('vi-VN') : 'Hôm nay',
  isPublic: t.status === 'PUBLISHED',
  format: 'flac',
  audioQuality: t.formatLabel || '24-bit / 96kHz',
  plays: t.plays,
  likes: t.likesCount,
  commentsCount: t.commentsCount,
  reposts: t.repostsCount || 0,
  downloads: 0,
  genre: t.genre || 'Independent',
  tags: t.catalogCode ? [t.catalogCode] : [],
  audioUrl: t.audioUrl,
  status: t.status,
  albumId: t.albumId,
  genreId: t.genreId,
  moodId: t.moodId,
  credits: t.credits,
  lyricsText: toLrcText(t.lyrics),
  uploadType: t.uploadType,
  similarityScore: t.similarityScore,
  matchedTrackTitle: t.matchedTrackTitle,
  moderationNote: t.moderationNote,
  allowDownload: !!t.allowDownload,
  demoToken: t.demoToken,
  isGoPlusOnly: !!t.isGoPlusOnly,
  isPromoted: !!t.isPromoted,
  monetizationEnabled: !!t.monetizationEnabled,
  masteringPreset: t.masteringPreset || 'NONE',
  distributionStatus: t.distributionStatus || 'NONE',
  distributionPlatforms: t.distributionPlatforms || [],
  isrcCode: t.isrcCode,
  splitPay: t.splitPay || [],
  scheduledPublishAt: t.scheduledPublishAt || null,
  quietMode: !!t.quietMode,
});

const TAB_TITLES: Record<string, { title: string; subtitle: string }> = {
  overview: { title: 'Tổng quan Studio', subtitle: 'Theo dõi hiệu suất kênh, tác phẩm mới nhất và hoạt động khán giả' },
  tracks: { title: 'Quản lý Bài hát', subtitle: 'Danh mục âm thanh, thao tác hàng loạt & công cụ Creator' },
  playlists: { title: 'Album & EP', subtitle: 'Đóng gói, chỉnh sửa và sắp xếp các bài hát thành Album/EP' },
  insights: { title: 'Thống kê tác phẩm', subtitle: 'Hiệu suất lượt nghe, tương tác & phân phối đa nền tảng' },
  community: { title: 'Bình luận khán giả', subtitle: 'Theo dõi và kiểm duyệt phản hồi của người nghe' },
  profile: { title: 'Hồ sơ Kênh & Khiếu nại', subtitle: 'Tùy chỉnh kênh nghệ sĩ, khiếu nại & Priority Support 24/7' },
};

export const StudioPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateUser, user } = useAuthStore();
  const { playSong } = usePlayerStore();
  const {
    activeTab,
    setActiveTab,
    handleTabChange,
    dashboardData,
    loadingDashboard,
    reloadDashboard,
    isUnlimited,
    showToast,
  } = useOutletContext<StudioOutletContext>();

  const [defaultTrackSort, setDefaultTrackSort] = useState<'date' | 'plays' | 'likes'>('date');
  const [tracks, setTracks] = useState<StudioTrack[]>([]);
  const [albums, setAlbums] = useState<ApiAlbum[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [reports, setReports] = useState<ModerationReportItem[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicketItem[]>([]);
  const [topListeners, setTopListeners] = useState<{ userId: number; name: string; avatar: string; interactions: number }[]>([]);
  const [stats, setStats] = useState<StudioStats>(INITIAL_STUDIO_STATS);
  const [usedSeconds, setUsedSeconds] = useState<number>(0);
  const [pinnedTrackId, setPinnedTrackId] = useState<string | null>(null);
  const [pinnedTrackIds, setPinnedTrackIds] = useState<number[]>([]);
  const [proToolsTrack, setProToolsTrack] = useState<StudioTrack | null>(null);

  // Artist profile edit state
  const [stageName, setStageName] = useState('');
  const [bio, setBio] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [instagram, setInstagram] = useState('');
  const [youtube, setYoutube] = useState('');

  // Inline Expand Album form state
  const [showAlbumInline, setShowAlbumInline] = useState(false);
  const [newAlbumTitle, setNewAlbumTitle] = useState('');
  const [newAlbumType, setNewAlbumType] = useState('ALBUM');
  const [newAlbumCover, setNewAlbumCover] = useState(
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop'
  );
  const [newAlbumDesc, setNewAlbumDesc] = useState('');
  const [selectedTrackIds, setSelectedTrackIds] = useState<number[]>([]);

  // Priority Support form
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('TECHNICAL');
  const [ticketMessage, setTicketMessage] = useState('');

  // Appeal state
  const [appealDrafts, setAppealDrafts] = useState<Record<number, string>>({});

  // Slide-over Drawers state
  const [isUploadDrawerOpen, setIsUploadDrawerOpen] = useState(false);
  const [editingTrack, setEditingTrack] = useState<StudioTrack | null>(null);
  const [editingAlbum, setEditingAlbum] = useState<ApiAlbum | null>(null);

  useEffect(() => {
    if (!dashboardData) return;
    setTracks((dashboardData.tracks || []).map(mapApiTrackToStudio));
    setAlbums(dashboardData.albums || []);
    setCategories(dashboardData.categories || []);
    setComments(dashboardData.comments || []);
    setReports(dashboardData.reports || []);
    setSupportTickets(dashboardData.supportTickets || []);
    setTopListeners(dashboardData.topListeners || []);
    setPinnedTrackId(dashboardData.stats.pinnedTrackId ? String(dashboardData.stats.pinnedTrackId) : null);
    setPinnedTrackIds(dashboardData.stats.pinnedTrackIds || []);
    setUsedSeconds(dashboardData.stats.usedSeconds || 0);
    setStats({
      ...INITIAL_STUDIO_STATS,
      plays: dashboardData.stats.plays || 0,
      likes: dashboardData.stats.likes || 0,
      reposts: dashboardData.stats.reposts || 0,
      comments: dashboardData.stats.comments || 0,
      totalFollowers: dashboardData.stats.totalFollowers || 0,
      usedHours: dashboardData.stats.usedHours || 0,
      maxHours: dashboardData.stats.maxHours || 1,
      estimatedRevenueVnd: dashboardData.stats.estimatedRevenueVnd || 0,
      monetizedTracksCount: dashboardData.stats.monetizedTracksCount || 0,
      promotedTracksCount: dashboardData.stats.promotedTracksCount || 0,
      distributedTracksCount: dashboardData.stats.distributedTracksCount || 0,
      masteredTracksCount: dashboardData.stats.masteredTracksCount || 0,
      scheduledTracksCount: dashboardData.stats.scheduledTracksCount || 0,
      quietTracksCount: dashboardData.stats.quietTracksCount || 0,
    });
    if (dashboardData.profile) {
      const isProProfile =
        dashboardData.profile.role !== 'USER' || dashboardData.profile.subscriptionTier === 'ARTIST_PRO';
      setStageName(
        (isProProfile ? dashboardData.profile.stageName : null) ||
          dashboardData.profile.fullName ||
          dashboardData.profile.stageName ||
          dashboardData.profile.username
      );
      setBio(dashboardData.profile.bio || '');
      setBannerUrl(dashboardData.profile.bannerUrl || '');
      setAvatarUrl(dashboardData.profile.avatarUrl || '');
      setInstagram(dashboardData.profile.socialLinks?.instagram || '');
      setYoutube(dashboardData.profile.socialLinks?.youtube || '');
    }
  }, [dashboardData]);

  const loadDashboard = reloadDashboard;
  const loading = loadingDashboard;

  const handleSaveTrack = async (trackId: string, payload: Record<string, unknown>) => {
    try {
      const updated = await studioApi.updateTrack(Number(trackId), payload);
      const mapped = mapApiTrackToStudio(updated);
      setTracks((prev) => prev.map((t) => (t.id === trackId ? mapped : t)));
      showToast('Đã cập nhật thông tin bài hát!');
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleDeleteTrack = async (trackId: string) => {
    try {
      await studioApi.deleteTrack(Number(trackId));
      showToast('Đã xóa bài hát khỏi danh mục phát hành.');
      loadDashboard();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleTogglePrivacy = async (trackId: string) => {
    try {
      const updated = await studioApi.toggleTrackVisibility(Number(trackId));
      const mapped = mapApiTrackToStudio(updated);
      setTracks((prev) => prev.map((t) => (t.id === trackId ? mapped : t)));
      showToast(`Đã chuyển bài hát sang: ${updated.status === 'PUBLISHED' ? 'Công khai' : 'Đang ẩn'}`);
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handlePinTrack = async (trackId: string) => {
    try {
      const res = await studioApi.pinTrack(Number(trackId));
      setPinnedTrackId(res.pinnedTrackId ? String(res.pinnedTrackId) : null);
      setPinnedTrackIds(res.pinnedTrackIds || []);
      showToast(res.message);
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleCreateSupportTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    try {
      await studioApi.createSupportTicket({
        subject: ticketSubject.trim(),
        category: ticketCategory,
        message: ticketMessage.trim(),
      });
      setTicketSubject('');
      setTicketMessage('');
      showToast('Đã gửi yêu cầu Priority Support 24/7 tới Admin!');
      loadDashboard();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlbumTitle.trim()) return;
    try {
      await studioApi.createAlbum({
        title: newAlbumTitle.trim(),
        albumType: newAlbumType,
        coverUrl: newAlbumCover,
        description: newAlbumDesc,
        trackIds: selectedTrackIds,
      });
      setNewAlbumTitle('');
      setNewAlbumDesc('');
      setSelectedTrackIds([]);
      setShowAlbumInline(false);
      showToast('Đã phát hành Album / EP mới!');
      loadDashboard();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleDeleteAlbum = async (albumId: number) => {
    if (!window.confirm('Xóa Album này? (Các bài hát bên trong sẽ chuyển thành Single)')) return;
    try {
      await studioApi.deleteAlbum(albumId);
      showToast('Đã xóa Album.');
      loadDashboard();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleUpdateAlbum = async (
    albumId: number,
    payload: {
      title: string;
      albumType: string;
      coverUrl: string;
      description: string;
      isPublished: boolean;
      trackIds: number[];
    }
  ) => {
    try {
      await studioApi.updateAlbum(albumId, payload);
      showToast('Đã cập nhật Album / EP!');
      await loadDashboard();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleBulkTrackAction = async (
    action: 'PUBLISH' | 'HIDE' | 'DELETE' | 'ASSIGN_ALBUM',
    trackIds: number[],
    albumId?: number | null
  ) => {
    try {
      const res = await studioApi.bulkTrackAction({ action, trackIds, albumId });
      showToast(`Đã xử lý hàng loạt ${res.affected} tác phẩm.`);
      await loadDashboard();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleSaveArtistProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await studioApi.updateArtistProfile({
        stageName,
        bio,
        bannerUrl,
        avatarUrl,
        socialLinks: { instagram, youtube },
      });
      updateUser(updated);
      showToast('Đã lưu hồ sơ Kênh Nghệ sĩ!');
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleSubmitAppeal = async (reportId: number) => {
    const note = appealDrafts[reportId];
    if (!note || !note.trim()) {
      showToast('Vui lòng nhập nội dung giải trình khiếu nại.');
      return;
    }
    try {
      await studioApi.submitAppeal(reportId, note.trim());
      showToast('Đã gửi khiếu nại tới Admin!');
      loadDashboard();
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      await musicApi.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      showToast('Đã xóa bình luận.');
    } catch (err) {
      showToast(getErrorMessage(err));
    }
  };

  const remainingMinutes = Math.max(0, Math.round(((3600 - usedSeconds) / 60) * 10) / 10);

  const albumsPager = usePagination(albums, 6, activeTab);
  const reportsPager = usePagination(reports, 5, activeTab);
  const commentsPager = usePagination(comments, 8, activeTab);

  const activeMeta = TAB_TITLES[activeTab] || TAB_TITLES.tracks;

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-md bg-[var(--canvas-surface)] text-[var(--ink)] border border-[var(--border-ink)] text-xs sm:text-sm placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors';

  return (
    <>
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
            {activeMeta.title}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">{activeMeta.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {isUnlimited && (
            <button
              onClick={() => {
                setActiveTab('playlists');
                setShowAlbumInline((prev) => !prev);
              }}
              className="streaming-btn-secondary px-4 py-2.5 flex items-center gap-1.5 cursor-pointer"
            >
              <Disc3 className="w-4 h-4 text-[#FF6B4A]" />
              <span>Tạo Album/EP</span>
            </button>
          )}
          <button
            onClick={() => setIsUploadDrawerOpen(true)}
            className="streaming-btn px-5 py-2.5 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Đăng tải bài hát</span>
          </button>
        </div>
      </header>

      {/* 5 Clickable Big-Number Stat Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {[
          {
            label: 'Lượt nghe',
            val: stats.plays.toLocaleString(),
            icon: Play,
            color: 'text-[#FF6B4A]',
            onClick: () => {
              setDefaultTrackSort('plays');
              setActiveTab('tracks');
            },
          },
          {
            label: 'Lượt thích',
            val: stats.likes.toLocaleString(),
            icon: Heart,
            color: 'text-rose-400',
            onClick: () => {
              setDefaultTrackSort('likes');
              setActiveTab('tracks');
            },
          },
          {
            label: 'Reposts',
            val: (stats.reposts || 0).toLocaleString(),
            icon: Repeat2,
            color: 'text-emerald-400',
            onClick: () => {
              setDefaultTrackSort('date');
              setActiveTab('tracks');
            },
          },
          {
            label: 'Bình luận',
            val: stats.comments.toLocaleString(),
            icon: MessageSquare,
            color: 'text-sky-400',
            onClick: () => handleTabChange('community'),
          },
          {
            label: 'Followers',
            val: stats.totalFollowers.toLocaleString(),
            icon: Users,
            color: 'text-amber-400',
            onClick: () => handleTabChange('profile'),
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="glass-card rounded-lg p-4 text-left space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-muted)]">
                <span>{card.label}</span>
                <Icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <div className="font-display font-bold font-mono tabular-nums text-2xl sm:text-3xl text-[var(--ink)]">
                {card.val}
              </div>
            </button>
          );
        })}
      </section>

      {loading ? (
        <div className="rounded-lg bg-[var(--canvas-card)] text-[var(--ink-muted)] border border-[var(--border-hairline)] p-12 text-center text-sm">
          Đang tải dữ liệu Studio...
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (() => {
            const latestTrack = tracks[0];
            const topTracks = [...tracks].sort((a, b) => b.plays - a.plays).slice(0, 5);
            const recent7Days = (dashboardData?.insights?.dailySeries || []).slice(-7);
            const max7Plays = Math.max(1, ...recent7Days.map((d) => d.plays));
            const playStudioTrack = (t: StudioTrack) => {
              playSong({
                id: Number(t.id),
                title: t.title,
                artist: t.artist,
                artistId: user?.id || 0,
                album: 'Artist Studio',
                albumId: t.albumId || 0,
                coverUrl: t.coverUrl,
                audioUrl: t.audioUrl || '',
                duration: t.durationSeconds || 180,
                releaseYear: new Date().getFullYear(),
                plays: t.plays,
                genre: t.genre,
                mood: '',
              });
            };

            return (
              <div className="space-y-6 animate-reveal">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left 7 Cols: Latest Release + 7-Day Activity + Recent Comments */}
                  <div className="lg:col-span-7 space-y-5">
                    {/* Latest Release Spotlight */}
                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#FF6B4A] flex items-center gap-1.5">
                          <Music className="w-3.5 h-3.5" /> Tác phẩm mới nhất
                        </span>
                        <button
                          onClick={() => setActiveTab('tracks')}
                          className="text-xs font-medium text-[var(--ink-muted)] hover:text-[#FF6B4A] cursor-pointer"
                        >
                          Xem tất cả bài hát →
                        </button>
                      </div>

                      {!latestTrack ? (
                        <div className="p-6 rounded-md border border-dashed border-[var(--border-hairline)] text-center space-y-3">
                          <p className="text-sm font-medium text-[var(--ink)]">Bạn chưa đăng tải tác phẩm nào</p>
                          <p className="text-xs text-[var(--ink-muted)]">
                            Tải lên bài hát đầu tiên để theo dõi lượt nghe và phản hồi từ cộng đồng.
                          </p>
                          <button
                            onClick={() => setIsUploadDrawerOpen(true)}
                            className="streaming-btn px-4 py-2 text-xs cursor-pointer"
                          >
                            + Đăng tải ngay
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                          <button
                            type="button"
                            onClick={() => playStudioTrack(latestTrack)}
                            className="relative group w-24 h-24 rounded-md overflow-hidden border border-[var(--border-hairline)] flex-shrink-0 cursor-pointer"
                          >
                            <img src={latestTrack.coverUrl} alt={latestTrack.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                              <Play className="w-6 h-6 fill-current ml-0.5" />
                            </div>
                          </button>
                          <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded bg-[var(--canvas-subtle)] text-[10px] font-semibold text-[var(--ink-muted)]">
                                {latestTrack.uploadType || 'ORIGINAL'}
                              </span>
                              <span className="text-[11px] text-[var(--ink-subtle)] font-mono">
                                {latestTrack.duration} · {latestTrack.uploadDate}
                              </span>
                            </div>
                            <h3 className="font-display font-bold text-lg text-[var(--ink)] truncate">
                              {latestTrack.title}
                            </h3>
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                              <span>{latestTrack.plays.toLocaleString()} lượt nghe</span>
                              <span>{latestTrack.likes} thích</span>
                              <span>{latestTrack.commentsCount} bình luận</span>
                            </div>
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                              <button
                                onClick={() => playStudioTrack(latestTrack)}
                                className="streaming-btn px-3.5 py-1.5 text-xs cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" /> Nghe thử
                              </button>
                              <button
                                onClick={() => setEditingTrack(latestTrack)}
                                className="streaming-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Chỉnh sửa
                              </button>
                              {isUnlimited && (
                                <button
                                  onClick={() => navigate(`/studio/tracks/${latestTrack.id}/insights`)}
                                  className="streaming-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
                                >
                                  <BarChart3 className="w-3.5 h-3.5 text-[#FF6B4A]" /> Chi tiết
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 7-Day Mini Stream Chart */}
                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-sm text-[var(--ink)] flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-[#FF5733]" />
                          <span>Lượt nghe 7 ngày gần nhất</span>
                        </h3>
                        <button
                          onClick={() => setActiveTab('insights')}
                          className="text-xs font-medium text-[#FF6B4A] hover:underline cursor-pointer"
                        >
                          Phân tích đầy đủ →
                        </button>
                      </div>
                      <div className="h-28 flex items-end gap-2 pt-2 px-2 rounded-md bg-[var(--canvas-surface)] border border-[var(--border-hairline)] pb-2">
                        {(recent7Days.length > 0 ? recent7Days : [{ date: 'Hôm nay', plays: 0, likes: 0, reposts: 0 }]).map((pt) => {
                          const hPct = Math.max(8, Math.round((pt.plays / max7Plays) * 100));
                          return (
                            <div key={pt.date} className="flex-1 h-full flex flex-col items-center justify-end gap-1 group" title={`${pt.date}: ${pt.plays} lượt nghe`}>
                              <div
                                className="w-full rounded-t-sm bg-[#FF5733]/65 group-hover:bg-[#FF5733] transition-colors"
                                style={{ height: `${hPct}%` }}
                              />
                              <span className="text-[9px] font-mono text-[var(--ink-subtle)] truncate max-w-full">
                                {pt.date}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Recent Audience Comments */}
                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-sm text-[var(--ink)] flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-[#FF5733]" />
                          <span>Phản hồi gần đây ({comments.length})</span>
                        </h3>
                        <button
                          onClick={() => setActiveTab('community')}
                          className="text-xs font-medium text-[#FF6B4A] hover:underline cursor-pointer"
                        >
                          Quản lý bình luận →
                        </button>
                      </div>
                      {comments.length === 0 ? (
                        <p className="text-xs text-[var(--ink-muted)] py-2">Chưa có bình luận mới từ thính giả.</p>
                      ) : (
                        <div className="divide-y divide-[var(--border-hairline)]">
                          {comments.slice(0, 3).map((c) => (
                            <div key={c.id} className="py-2.5 flex items-start gap-3">
                              <img src={c.avatar} alt={c.author} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs text-[var(--ink-muted)] truncate">
                                  <strong className="text-[var(--ink)]">{c.author}</strong> trên{' '}
                                  <span className="text-[#FF6B4A] font-medium">{c.trackTitle}</span>
                                </p>
                                <p className="text-xs text-[var(--ink)] mt-0.5 line-clamp-1">&ldquo;{c.content}&rdquo;</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right 5 Cols: Top Performing Tracks + Top Fans + Channel Quota */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-sm text-[var(--ink)]">
                          Top tác phẩm nổi bật
                        </h3>
                        <span className="text-[11px] text-[var(--ink-subtle)]">Theo lượt nghe</span>
                      </div>
                      {topTracks.length === 0 ? (
                        <p className="text-xs text-[var(--ink-muted)] py-4 text-center">Chưa có dữ liệu.</p>
                      ) : (
                        <div className="divide-y divide-[var(--border-hairline)]">
                          {topTracks.map((t, idx) => (
                            <div
                              key={t.id}
                              onClick={() => playStudioTrack(t)}
                              className="py-2.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--canvas-hover)] px-2 rounded-md transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className={`font-mono text-xs font-bold w-4 ${idx === 0 ? 'text-[#FF5733]' : 'text-[var(--ink-subtle)]'}`}>
                                  {idx + 1}
                                </span>
                                <img src={t.coverUrl} alt={t.title} className="w-9 h-9 rounded object-cover flex-shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[var(--ink)] truncate">{t.title}</p>
                                  <p className="text-[11px] text-[var(--ink-muted)] truncate">{t.genre}</p>
                                </div>
                              </div>
                              <span className="font-mono text-xs font-semibold text-[var(--ink)] tabular-nums flex-shrink-0">
                                {t.plays.toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-sm text-[var(--ink)]">
                          Người nghe tích cực
                        </h3>
                        {user && (
                          <NavLink to={`/artist/${user.id}`} className="text-xs font-medium text-[#FF6B4A] hover:underline flex items-center gap-1">
                            Kênh <ExternalLink className="w-3 h-3" />
                          </NavLink>
                        )}
                      </div>
                      {topListeners.length === 0 ? (
                        <p className="text-xs text-[var(--ink-muted)]">Chưa ghi nhận tương tác từ fan.</p>
                      ) : (
                        <div className="space-y-2.5">
                          {topListeners.slice(0, 4).map((fan) => (
                            <div key={fan.userId} className="flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img src={fan.avatar} alt={fan.name} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                                <span className="font-medium text-[var(--ink)] truncate">{fan.name}</span>
                              </div>
                              <span className="font-mono text-[11px] text-[#FF6B4A] font-semibold">
                                {fan.interactions} tương tác
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {!isUnlimited && (
                      <div className="rounded-lg border border-[#FF5733]/30 bg-[var(--canvas-card)] p-5 space-y-2.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[11px] font-semibold">
                          <Crown className="w-3.5 h-3.5" /> Artist Free · Còn {remainingMinutes} phút
                        </span>
                        <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                          Nâng cấp Artist Pro để đăng không giới hạn, tạo Album/EP, bật AI Mastering, Split Pay và Priority Support.
                        </p>
                        <button
                          onClick={() => navigate('/subscription')}
                          className="streaming-btn px-4 py-2 text-xs cursor-pointer"
                        >
                          Khám phá gói Pro →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === 'tracks' && (
            <div className="space-y-5">
              <StudioTrackList
                tracks={tracks}
                albums={isUnlimited ? albums : []}
                pinnedTrackId={pinnedTrackId}
                pinnedTrackIds={pinnedTrackIds}
                isUnlimited={isUnlimited}
                defaultSort={defaultTrackSort}
                onCopyDemoLink={(demoUrl) => {
                  navigator.clipboard?.writeText(demoUrl);
                  showToast('Đã sao chép liên kết Demo riêng tư!');
                }}
                onOpenProTools={(track) => setProToolsTrack(track)}
                onEditTrack={(track) => setEditingTrack(track)}
                onDeleteTrack={handleDeleteTrack}
                onTogglePrivacy={handleTogglePrivacy}
                onPinTrack={handlePinTrack}
                onBulkAction={handleBulkTrackAction}
              />

              {!isUnlimited && (
                <div className="rounded-lg bg-[var(--canvas-card)] border border-[#FF5733]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px] font-semibold">
                      <Crown className="w-3.5 h-3.5" /> Mở khóa Artist Pro
                    </span>
                    <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
                      Tài khoản Free còn <strong className="text-[var(--ink)] font-mono tabular-nums">{remainingMinutes} phút</strong> upload. Nâng cấp để mở Album/EP, AI Mastering, Split Pay &amp; Spotlight 5 bài.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/subscription')}
                    className="streaming-btn px-5 py-2.5 text-xs cursor-pointer flex-shrink-0"
                  >
                    Xem gói Pro →
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'insights' && (
            <StudioInsightsTab
              stats={stats}
              tracks={tracks}
              topListeners={topListeners}
              insights={dashboardData?.insights}
            />
          )}

          {isUnlimited && activeTab === 'playlists' && (
            <div className="space-y-5">
              {/* Inline Expand Panel for Create Album / EP */}
              {showAlbumInline && (
                <form
                  onSubmit={handleCreateAlbum}
                  className="rounded-lg bg-[var(--canvas-card)] text-[var(--ink)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-4 text-xs"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <span className="font-display font-bold text-base flex items-center gap-2">
                      <Disc3 className="w-4 h-4 text-[#FF6B4A]" /> Phát hành Album / EP mới
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAlbumInline(false)}
                      className="streaming-btn-secondary px-3 py-1 text-xs cursor-pointer"
                    >
                      Đóng
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Tên Album / EP *"
                      value={newAlbumTitle}
                      onChange={(e) => setNewAlbumTitle(e.target.value)}
                      className={`sm:col-span-2 ${inputCls}`}
                    />
                    <select
                      value={newAlbumType}
                      onChange={(e) => setNewAlbumType(e.target.value)}
                      className={inputCls}
                    >
                      <option value="ALBUM">ALBUM</option>
                      <option value="EP">EP</option>
                      <option value="SINGLE">SINGLE</option>
                    </select>
                  </div>
                  <ImageUploadField
                    label="Ảnh bìa Album / EP"
                    value={newAlbumCover}
                    onChange={setNewAlbumCover}
                    folder="covers"
                    shape="square"
                  />
                  <textarea
                    rows={2}
                    placeholder="Mô tả Album..."
                    value={newAlbumDesc}
                    onChange={(e) => setNewAlbumDesc(e.target.value)}
                    className={inputCls}
                  />
                  {tracks.length > 0 && (
                    <div className="space-y-1.5">
                      <label className="font-medium text-[var(--ink-muted)] block">Chọn bài hát đưa vào Album</label>
                      <div className="max-h-32 overflow-y-auto rounded-md border border-[var(--border-ink)] p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[var(--canvas-surface)]">
                        {tracks.map((t) => {
                          const tid = Number(t.id);
                          const checked = selectedTrackIds.includes(tid);
                          return (
                            <label key={t.id} className="flex items-center gap-2 cursor-pointer truncate">
                              <input
                                type="checkbox"
                                checked={checked}
                                className="accent-[#FF5733]"
                                onChange={() =>
                                  setSelectedTrackIds((prev) =>
                                    checked ? prev.filter((x) => x !== tid) : [...prev, tid]
                                  )
                                }
                              />
                              <span className="truncate">{t.title}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div className="flex justify-end gap-2.5 pt-2">
                    <button type="button" onClick={() => setShowAlbumInline(false)} className="streaming-btn-secondary px-4 py-2 text-xs cursor-pointer">
                      Hủy
                    </button>
                    <button type="submit" className="streaming-btn px-5 py-2 text-xs cursor-pointer">
                      Phát hành Album
                    </button>
                  </div>
                </form>
              )}

              {albums.length === 0 ? (
                <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] p-10 text-center text-sm text-[var(--ink-muted)]">
                  Bạn chưa tạo Album/EP nào. Hãy bấm nút <strong className="text-[var(--ink)]">Tạo Album/EP</strong> ở góc trên!
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {albumsPager.pagedItems.map((alb) => (
                      <div key={alb.id} className="glass-card rounded-lg p-4 flex flex-col justify-between gap-3 group">
                        <div>
                          <div className="overflow-hidden rounded-md border border-[var(--border-hairline)] mb-3">
                            <img src={alb.coverUrl} alt={alb.title} className="w-full aspect-square object-cover neo-img-zoom" />
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 text-[10px] font-semibold">
                              {alb.albumType}
                            </span>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                              alb.isPublished !== false
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)]'
                            }`}>
                              {alb.isPublished !== false ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                              {alb.isPublished !== false ? 'Công khai' : 'Đang ẩn'}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-base mt-1.5 truncate text-[var(--ink)]">{alb.title}</h4>
                          <p className="text-xs font-mono tabular-nums text-[var(--ink-muted)] mt-0.5">
                            {alb.trackCount} bài hát · {alb.releaseYear}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-[var(--border-hairline)] text-xs gap-2">
                          <NavLink to={`/album/${alb.id}`} className="font-semibold text-[#FF6B4A] hover:text-[#FF8566] transition-colors">
                            Xem Album →
                          </NavLink>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setEditingAlbum(alb)}
                              className="px-2.5 py-1.5 rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] hover:bg-[var(--canvas-hover)] text-[var(--ink)] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                              title="Chỉnh sửa Album & bài hát"
                            >
                              <Edit3 className="w-3 h-3" /> Sửa
                            </button>
                            <button
                              onClick={() => handleDeleteAlbum(alb.id)}
                              className="p-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                              title="Xóa Album"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Pagination
                    page={albumsPager.page}
                    totalItems={albumsPager.totalItems}
                    pageSize={albumsPager.pageSize}
                    onPageChange={albumsPager.setPage}
                  />
                </>
              )}
            </div>
          )}

          {isUnlimited && activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveArtistProfile}
                className="lg:col-span-7 rounded-lg bg-[var(--canvas-card)] text-[var(--ink)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 space-y-4 text-xs"
              >
                <h3 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3">
                  Thiết lập Kênh Nghệ sĩ Công khai
                </h3>
                <div className="space-y-1.5">
                  <label className="font-medium text-[var(--ink-muted)] block">Nghệ danh (Stage Name)</label>
                  <input
                    type="text"
                    value={stageName}
                    onChange={(e) => setStageName(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <ImageUploadField
                  label="Ảnh đại diện Kênh (Avatar)"
                  value={avatarUrl}
                  onChange={setAvatarUrl}
                  folder="images"
                  shape="circle"
                  fallbackText={stageName || 'A'}
                />
                <ImageUploadField
                  label="Ảnh Banner Kênh"
                  value={bannerUrl}
                  onChange={setBannerUrl}
                  folder="images"
                  shape="banner"
                />
                <div className="space-y-1.5">
                  <label className="font-medium text-[var(--ink-muted)] block">Tiểu sử Nghệ sĩ (Bio)</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="font-medium text-[var(--ink-muted)] block">Instagram URL</label>
                    <input type="text" value={instagram} onChange={(e) => setInstagram(e.target.value)} className={inputCls} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-medium text-[var(--ink-muted)] block">YouTube URL</label>
                    <input type="text" value={youtube} onChange={(e) => setYoutube(e.target.value)} className={inputCls} />
                  </div>
                </div>
                <button type="submit" className="streaming-btn px-5 py-2.5 text-xs cursor-pointer">
                  Lưu hồ sơ Nghệ sĩ
                </button>
              </form>

              <div className="lg:col-span-5 rounded-lg bg-[var(--canvas-card)] text-[var(--ink)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 space-y-4">
                <h3 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  <span>Cảnh báo &amp; Khiếu nại ({reports.length})</span>
                </h3>
                {reports.length === 0 ? (
                  <p className="text-xs text-[var(--ink-muted)]">Kênh của bạn hiện không có báo cáo vi phạm nào.</p>
                ) : (
                  <div className="space-y-3">
                    {reportsPager.pagedItems.map((r) => (
                      <div key={r.id} className="p-3.5 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)] space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--ink)]">{r.trackTitle || 'Tác phẩm'}</span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-semibold">{r.status}</span>
                        </div>
                        <p className="text-[var(--ink-muted)]">Lý do: {r.reason}</p>
                        {r.adminActionNote && <p className="text-rose-400">Admin: {r.adminActionNote}</p>}
                        {r.artistAppealNote ? (
                          <p className="text-emerald-400 bg-emerald-500/10 p-2.5 rounded-md border border-emerald-500/30">
                            Đã gửi khiếu nại: {r.artistAppealNote}
                          </p>
                        ) : (
                          <div className="flex gap-2 pt-1">
                            <input
                              type="text"
                              placeholder="Nhập giải trình..."
                              value={appealDrafts[r.id] || ''}
                              onChange={(e) => setAppealDrafts({ ...appealDrafts, [r.id]: e.target.value })}
                              className="flex-1 px-3 py-1.5 rounded-md bg-[var(--canvas-card)] text-[var(--ink)] border border-[var(--border-ink)] focus:outline-none focus:border-[#FF5733]"
                            />
                            <button
                              onClick={() => handleSubmitAppeal(r.id)}
                              className="streaming-btn px-3.5 py-1.5 text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <Send className="w-3 h-3" /> Gửi
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <Pagination
                  page={reportsPager.page}
                  totalItems={reportsPager.totalItems}
                  pageSize={reportsPager.pageSize}
                  onPageChange={reportsPager.setPage}
                />
              </div>

              {/* Priority Support 24/7 (Artist Pro) */}
              <div className="lg:col-span-12 rounded-lg bg-[var(--canvas-card)] text-[var(--ink)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h3 className="font-display font-bold text-lg flex items-center gap-2">
                    <Headphones className="w-5 h-5 text-[#FF6B4A]" />
                    <span>Priority Support 24/7 (Artist Pro)</span>
                  </h3>
                  <span className="px-3 py-1 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 text-[11px] font-semibold">
                    SLA Ưu tiên cao
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                  <form onSubmit={handleCreateSupportTicket} className="lg:col-span-5 space-y-3">
                    <input
                      type="text"
                      required
                      placeholder="Tiêu đề yêu cầu (VD: Xin cấp ISRC phân phối Spotify)"
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      className={inputCls}
                    />
                    <select
                      value={ticketCategory}
                      onChange={(e) => setTicketCategory(e.target.value)}
                      className={inputCls}
                    >
                      <option value="DISTRIBUTION">Music Distribution (Spotify / Apple)</option>
                      <option value="MONETIZATION">Monetization &amp; Split Pay</option>
                      <option value="COPYRIGHT">Bản quyền &amp; Chromaprint</option>
                      <option value="TECHNICAL">Kỹ thuật Studio / Mastering</option>
                    </select>
                    <textarea
                      rows={3}
                      required
                      placeholder="Mô tả chi tiết vấn đề cần đội ngũ Sonora hỗ trợ..."
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      className={inputCls}
                    />
                    <button type="submit" className="streaming-btn px-5 py-2.5 text-xs cursor-pointer">
                      Gửi Ticket Ưu Tiên
                    </button>
                  </form>
                  <div className="lg:col-span-7 space-y-3">
                    {supportTickets.length === 0 ? (
                      <p className="text-[var(--ink-muted)]">Bạn chưa có yêu cầu hỗ trợ ưu tiên nào.</p>
                    ) : (
                      supportTickets.slice(0, 5).map((tk) => (
                        <div key={tk.id} className="p-3.5 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)] space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <strong className="text-[var(--ink)]">
                              <span className="font-mono text-[#FF6B4A]">#{tk.id}</span> · {tk.subject}
                            </strong>
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold border ${
                                tk.status === 'RESOLVED'
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                  : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                              }`}
                            >
                              {tk.status}
                            </span>
                          </div>
                          <p className="text-[var(--ink-muted)]">{tk.message}</p>
                          {tk.adminReply && (
                            <p className="p-2.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium">
                              Admin phản hồi: {tk.adminReply}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'community' && (
            <div className="rounded-lg bg-[var(--canvas-card)] text-[var(--ink)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 space-y-4">
              <h3 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3">
                Bình luận mới nhất trên tác phẩm của bạn ({comments.length})
              </h3>
              {comments.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">Chưa có bình luận nào từ thính giả.</p>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)]">
                  {commentsPager.pagedItems.map((c) => (
                    <div key={c.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <img src={c.avatar} alt={c.author} className="w-9 h-9 rounded-full border border-[var(--border-hairline)] object-cover" />
                        <div>
                          <p className="text-xs text-[var(--ink-muted)]">
                            <strong className="text-[var(--ink)]">{c.author}</strong> bình luận trên{' '}
                            <NavLink to={`/track/${c.trackId}`} className="text-[#FF6B4A] font-semibold hover:text-[#FF8566]">
                              {c.trackTitle}
                            </NavLink>
                          </p>
                          <p className="text-sm text-[var(--ink)] mt-1">{c.content}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteComment(c.id)}
                        className="p-2 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer shrink-0"
                        title="Xóa bình luận"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <Pagination
                page={commentsPager.page}
                totalItems={commentsPager.totalItems}
                pageSize={commentsPager.pageSize}
                onPageChange={commentsPager.setPage}
              />
            </div>
          )}
        </>
      )}

      {/* Slide-over Drawers */}
      <StudioUploadModal
        isOpen={isUploadDrawerOpen}
        onClose={() => setIsUploadDrawerOpen(false)}
        onTrackUploaded={(created) => {
          if (created?.status === 'PENDING_REVIEW') {
            showToast(created.moderationNote || 'Bài hát đã chuyển sang hàng chờ Admin kiểm duyệt Chromaprint.');
          } else {
            showToast(created?.moderationNote ? `Đã đăng tải! ${created.moderationNote}` : 'Đã phát hành bài hát mới lên hệ thống!');
          }
          loadDashboard();
        }}
        categories={categories}
        albums={isUnlimited ? albums : []}
        isUnlimited={isUnlimited}
      />

      <StudioEditModal
        isOpen={!!editingTrack}
        track={editingTrack}
        onClose={() => setEditingTrack(null)}
        onSave={handleSaveTrack}
        categories={categories}
        albums={isUnlimited ? albums : []}
        isUnlimited={isUnlimited}
      />

      <StudioTrackProModal
        track={proToolsTrack}
        isOpen={!!proToolsTrack}
        onClose={() => setProToolsTrack(null)}
        onUpdated={(msg) => {
          showToast(msg);
          loadDashboard();
        }}
      />

      <StudioAlbumEditModal
        album={editingAlbum}
        tracks={tracks}
        isOpen={!!editingAlbum}
        onClose={() => setEditingAlbum(null)}
        onSave={handleUpdateAlbum}
      />
    </>
  );
};
