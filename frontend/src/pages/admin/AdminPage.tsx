import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowLeft,
  AlertTriangle,
  Users,
  Layers,
  Activity,
  Trash2,
  Plus,
  CheckCircle2,
  Ban,
  RotateCcw,
  Search,
  Globe2,
  Play,
  Pause,
  Bell,
  BadgeCheck,
  Edit3,
  MessageSquare,
  Disc3,
  Music2,
  Fingerprint
} from 'lucide-react';
import { adminApi, type AdminOverviewResponse } from '../../api/adminApi';
import type { UserProfileResponse } from '../../api/authApi';
import type { ApiAlbum, ApiBanner, ApiCategory, ApiComment, ApiPlaylist, ApiTrack, ApiTransaction } from '../../api/musicApi';
import type { ModerationReportItem, SupportTicketItem } from '../../api/studioApi';
import { getErrorMessage } from '../../api/axiosClient';
import { usePlayerStore } from '../../store/usePlayerStore';
import { toSong } from '../../utils/musicMapper';
import { Pagination, usePagination } from '../../components/common/Pagination';
import { ImageUploadField } from '../../components/common/ImageUploadField';

type AdminTab = 'overview' | 'moderation' | 'users' | 'content';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayerStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [reports, setReports] = useState<ModerationReportItem[]>([]);
  const [allTracks, setAllTracks] = useState<ApiTrack[]>([]);
  const [albums, setAlbums] = useState<ApiAlbum[]>([]);
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [users, setUsers] = useState<UserProfileResponse[]>([]);
  const [transactions, setTransactions] = useState<ApiTransaction[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [banners, setBanners] = useState<ApiBanner[]>([]);
  const [playlists, setPlaylists] = useState<ApiPlaylist[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicketItem[]>([]);
  const [ticketReplies, setTicketReplies] = useState<Record<number, string>>({});

  // Filters & search
  const [reportFilter, setReportFilter] = useState<'ALL' | 'OPEN' | 'DONE'>('ALL');
  const [trackSearch, setTrackSearch] = useState('');
  const [trackStatusFilter, setTrackStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'PENDING_REVIEW' | 'HIDDEN' | 'REMOVED'>('ALL');
  const [indexingFp, setIndexingFp] = useState(false);
  const [scanningTrackId, setScanningTrackId] = useState<number | null>(null);
  const [albumSearch, setAlbumSearch] = useState('');
  const [commentSearch, setCommentSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<'ALL' | 'USER' | 'ARTIST' | 'ADMIN' | 'PRO' | 'LOCKED'>('ALL');
  const [txSearch, setTxSearch] = useState('');

  // Moderation notes map
  const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});

  // Broadcast notification state
  const [notifTargetUserId, setNotifTargetUserId] = useState<string>('');
  const [notifType, setNotifType] = useState<'SYSTEM' | 'EVENT' | 'MODERATION'>('SYSTEM');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifLink, setNotifLink] = useState('/');
  const [sendingNotif, setSendingNotif] = useState(false);

  // Content Tab forms (Category Create / Edit)
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [catType, setCatType] = useState<'GENRE' | 'MOOD'>('GENRE');
  const [catName, setCatName] = useState('');
  const [catVnName, setCatVnName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Banner Create / Edit
  const [editingBannerId, setEditingBannerId] = useState<number | null>(null);
  const [banTitle, setBanTitle] = useState('');
  const [banSubtitle, setBanSubtitle] = useState('');
  const [banImg, setBanImg] = useState('/sanctuary_turntable.jpg');
  const [banUrl, setBanUrl] = useState('/search');
  const [banOrder, setBanOrder] = useState(1);

  // Official Playlist Create / Edit
  const [editingPlaylistId, setEditingPlaylistId] = useState<number | null>(null);
  const [plTitle, setPlTitle] = useState('');
  const [plDesc, setPlDesc] = useState('');
  const [plCoverUrl, setPlCoverUrl] = useState('');
  const [plTrackIds, setPlTrackIds] = useState<number[]>([]);
  const [plTrackPickerSearch, setPlTrackPickerSearch] = useState('');

  // Jamendo + iTunes Importers
  const [jamTag, setJamTag] = useState('jazz');
  const [jamSearch, setJamSearch] = useState('');
  const [jamLimit, setJamLimit] = useState(10);
  const [importingJam, setImportingJam] = useState(false);

  const [itunesTerm, setItunesTerm] = useState('Sơn Tùng M-TP');
  const [itunesLimit, setItunesLimit] = useState(10);
  const [importingItunes, setImportingItunes] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, reps, trks, albs, cmts, usrs, txs, cats, bans, pls, tickets] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getReports(),
        adminApi.getTracks(),
        adminApi.getAlbums(),
        adminApi.getComments(),
        adminApi.getUsers(),
        adminApi.getTransactions(),
        adminApi.getCategories(),
        adminApi.getBanners(),
        adminApi.getOfficialPlaylists(),
        adminApi.getSupportTickets(),
      ]);
      setOverview(ov);
      setReports(reps);
      setAllTracks(trks);
      setAlbums(albs);
      setComments(cmts);
      setUsers(usrs);
      setTransactions(txs);
      setCategories(cats);
      setBanners(bans);
      setPlaylists(pls);
      setSupportTickets(tickets);
    } catch (err) {
      notify(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResolveReport = async (
    reportId: number,
    action: 'REMOVE_TRACK' | 'DISMISS' | 'RESTORE_TRACK' | 'REVOKE_ARTIST'
  ) => {
    try {
      await adminApi.resolveReport(reportId, action, adminNotes[reportId] || '');
      notify(`Đã xử lý báo cáo (${action})!`);
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleSetTrackStatus = async (trackId: number, status: 'PUBLISHED' | 'HIDDEN' | 'REMOVED' | 'PENDING_REVIEW') => {
    try {
      await adminApi.setTrackStatus(trackId, status);
      notify(`Đã chuyển trạng thái bài hát sang ${status}.`);
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleReplySupport = async (ticketId: number) => {
    try {
      await adminApi.replySupportTicket(ticketId, {
        status: 'RESOLVED',
        adminReply: ticketReplies[ticketId] || 'Đội ngũ Sonora đã xử lý xong yêu cầu của bạn.',
      });
      notify(`Đã phản hồi Ticket #${ticketId}!`);
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleIndexAllFingerprints = async () => {
    setIndexingFp(true);
    try {
      const res = await adminApi.indexAllFingerprints();
      notify(`Chromaprint: Đã lập chỉ mục thêm ${res.indexedCount} bài (${res.alreadyIndexedCount} đã có sẵn, ${res.failedCount} URL ngoài lỗi).`);
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    } finally {
      setIndexingFp(false);
    }
  };

  const handleScanSingleTrack = async (trackId: number) => {
    setScanningTrackId(trackId);
    try {
      const updated = await adminApi.scanTrack(trackId);
      notify(updated.moderationNote || 'Đã quét xong Chromaprint!');
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    } finally {
      setScanningTrackId(null);
    }
  };

  const handleDeleteTrackPermanently = async (trackId: number, title: string) => {
    if (!window.confirm(`Xóa vĩnh viễn bài hát "${title}" khỏi PostgreSQL?`)) return;
    try {
      await adminApi.deleteTrack(trackId);
      notify(`Đã xóa vĩnh viễn "${title}".`);
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleToggleAlbum = async (albumId: number) => {
    try {
      await adminApi.toggleAlbum(albumId);
      notify('Đã cập nhật trạng thái Album.');
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleDeleteAlbum = async (albumId: number, title: string) => {
    if (!window.confirm(`Xóa Album "${title}"?`)) return;
    try {
      await adminApi.deleteAlbum(albumId);
      notify(`Đã xóa Album "${title}".`);
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      await adminApi.deleteComment(commentId);
      notify('Đã xóa bình luận.');
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleUpdateUser = async (
    userId: number,
    payload: { role?: string; enabled?: boolean; isVerified?: boolean; subscriptionTier?: string }
  ) => {
    try {
      await adminApi.updateUser(userId, payload);
      notify('Đã cập nhật tài khoản.');
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifMessage.trim()) return;
    setSendingNotif(true);
    try {
      const res = await adminApi.sendNotification({
        targetUserId: notifTargetUserId ? Number(notifTargetUserId) : null,
        title: notifTitle.trim(),
        message: notifMessage.trim(),
        type: notifType,
        linkUrl: notifLink.trim() || '/',
      });
      setNotifTitle('');
      setNotifMessage('');
      notify(res.message);
    } catch (err) {
      notify(getErrorMessage(err));
    } finally {
      setSendingNotif(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      if (editingCategoryId) {
        await adminApi.updateCategory(editingCategoryId, {
          type: catType,
          name: catName.trim(),
          vietnameseName: catVnName.trim() || catName.trim(),
          description: catDesc.trim(),
        });
        notify('Đã cập nhật danh mục!');
      } else {
        await adminApi.createCategory({
          type: catType,
          name: catName.trim(),
          vietnameseName: catVnName.trim() || catName.trim(),
          description: catDesc.trim(),
        });
        notify('Đã thêm danh mục mới!');
      }
      setEditingCategoryId(null);
      setCatName('');
      setCatVnName('');
      setCatDesc('');
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banTitle.trim()) return;
    try {
      const payload = {
        title: banTitle.trim(),
        subtitle: banSubtitle.trim(),
        imageUrl: banImg.trim(),
        targetUrl: banUrl.trim(),
        displayOrder: banOrder,
      };
      if (editingBannerId) {
        await adminApi.updateBanner(editingBannerId, payload);
        notify('Đã cập nhật Banner!');
      } else {
        await adminApi.createBanner(payload);
        notify('Đã thêm Banner trang chủ!');
      }
      setEditingBannerId(null);
      setBanTitle('');
      setBanSubtitle('');
      setBanOrder(1);
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleSaveOfficialPlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plTitle.trim()) return;
    try {
      const payload = {
        title: plTitle.trim(),
        description: plDesc.trim(),
        coverUrl: plCoverUrl.trim() || undefined,
        trackIds: plTrackIds,
      };
      if (editingPlaylistId) {
        await adminApi.updateOfficialPlaylist(editingPlaylistId, payload);
        notify('Đã cập nhật Playlist chính thức!');
      } else {
        await adminApi.createOfficialPlaylist(payload);
        notify('Đã tạo Playlist tuyển chọn chính thức!');
      }
      setEditingPlaylistId(null);
      setPlTitle('');
      setPlDesc('');
      setPlCoverUrl('');
      setPlTrackIds([]);
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    }
  };

  const handleImportJamendo = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportingJam(true);
    try {
      const res = await adminApi.importFromJamendo({
        tag: jamTag.trim() || undefined,
        search: jamSearch.trim() || undefined,
        limit: jamLimit,
      });
      notify(
        `Jamendo: Đã nhập ${res.importedCount} bài mới` +
          (res.refreshedCount > 0 ? ` (làm mới link ${res.refreshedCount} bài)` : '') +
          '!'
      );
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    } finally {
      setImportingJam(false);
    }
  };

  const handleImportItunes = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportingItunes(true);
    try {
      const res = await adminApi.importFromItunes({
        term: itunesTerm.trim() || 'v-pop',
        limit: itunesLimit,
      });
      notify(`iTunes VN: Đã nhập ${res.importedCount} bài mới (${res.existingCount} bài đã có sẵn)!`);
      loadAll();
    } catch (err) {
      notify(getErrorMessage(err));
    } finally {
      setImportingItunes(false);
    }
  };

  // Filtered datasets
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (reportFilter === 'OPEN') return r.status === 'PENDING' || r.status === 'APPEALED';
      if (reportFilter === 'DONE') return r.status !== 'PENDING' && r.status !== 'APPEALED';
      return true;
    });
  }, [reports, reportFilter]);

  const filteredTracks = useMemo(() => {
    const q = trackSearch.trim().toLowerCase();
    return allTracks.filter((t) => {
      const matchQ = !q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q);
      const matchStatus = trackStatusFilter === 'ALL' || t.status === trackStatusFilter;
      return matchQ && matchStatus;
    });
  }, [allTracks, trackSearch, trackStatusFilter]);

  const filteredAlbums = useMemo(() => {
    const q = albumSearch.trim().toLowerCase();
    return albums.filter((a) => !q || a.title.toLowerCase().includes(q) || a.artist.toLowerCase().includes(q));
  }, [albums, albumSearch]);

  const filteredComments = useMemo(() => {
    const q = commentSearch.trim().toLowerCase();
    return comments.filter(
      (c) =>
        !q ||
        c.content.toLowerCase().includes(q) ||
        c.author.toLowerCase().includes(q) ||
        (c.trackTitle || '').toLowerCase().includes(q)
    );
  }, [comments, commentSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      const matchQ =
        !q ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.fullName || '').toLowerCase().includes(q);
      const matchRole =
        userFilter === 'ALL' ||
        (userFilter === 'LOCKED' && !u.enabled) ||
        (userFilter === 'PRO' && (u.subscriptionTier === 'ARTIST_PRO' || u.role === 'ARTIST')) ||
        u.role === userFilter;
      return matchQ && matchRole;
    });
  }, [users, userSearch, userFilter]);

  const filteredTx = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return transactions.filter(
      (tx) => !q || tx.orderCode.toLowerCase().includes(q) || tx.username.toLowerCase().includes(q)
    );
  }, [transactions, txSearch]);

  const filteredPickerTracks = useMemo(() => {
    const q = plTrackPickerSearch.trim().toLowerCase();
    return allTracks.filter((t) => !q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q));
  }, [allTracks, plTrackPickerSearch]);

  // Paginations for EVERY list
  const recentTxPager = usePagination(overview?.recentTransactions || [], 5, activeTab);
  const reportsPager = usePagination(filteredReports, 5, reportFilter);
  const tracksPager = usePagination(filteredTracks, 8, `${trackSearch}|${trackStatusFilter}`);
  const albumsPager = usePagination(filteredAlbums, 6, albumSearch);
  const commentsPager = usePagination(filteredComments, 8, commentSearch);
  const usersPager = usePagination(filteredUsers, 8, `${userSearch}|${userFilter}`);
  const txPager = usePagination(filteredTx, 8, txSearch);
  const categoriesPager = usePagination(categories, 6, categories.length);
  const bannersPager = usePagination(banners, 5, banners.length);
  const playlistsPager = usePagination(playlists, 6, playlists.length);
  const pickerPager = usePagination(filteredPickerTracks, 8, plTrackPickerSearch);

  const handleQuickPlay = (t: ApiTrack) => {
    if (currentSong?.id === t.id) {
      togglePlay();
      return;
    }
    playSong(toSong(t));
  };

  const cardCls = 'rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 space-y-4';
  const inputCls =
    'px-3.5 py-2 rounded-md bg-[var(--canvas-surface)] text-[var(--ink)] border border-[var(--border-ink)] text-xs placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors';

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] p-4 sm:p-8 font-sans-ui select-none pb-24">
      <div className="max-w-[1320px] mx-auto space-y-7">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-[#FF5733] text-white shadow-md shadow-[#FF5733]/20 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 text-[11px] font-semibold">
                  Admin Portal
                </span>
                <span className="text-xs text-[var(--ink-muted)]">Moderation &amp; System HQ</span>
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight mt-0.5">
                Sonora Admin Control Center
              </h1>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="streaming-btn-secondary px-4 py-2 text-xs flex items-center gap-2 self-start cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về trang nghe nhạc</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 p-1.5 rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-xs font-medium">
          {[
            { id: 'overview', label: 'Dashboard KPI & BXH', icon: Activity },
            {
              id: 'moderation',
              label: `Kiểm duyệt, Kho nhạc & Bình luận (${reports.filter((r) => r.status === 'PENDING' || r.status === 'APPEALED').length})`,
              icon: AlertTriangle,
            },
            { id: 'users', label: `Người dùng, Giao dịch & Thông báo (${users.length})`, icon: Users },
            { id: 'content', label: 'Danh mục, Banner, Playlist & Import', icon: Layers },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`px-4 py-2 rounded-md flex items-center gap-2 cursor-pointer transition-all border ${
                  active
                    ? 'bg-[#FF5733]/15 text-[#FF6B4A] border-[#FF5733]/35'
                    : 'bg-transparent text-[var(--ink-muted)] border-transparent hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#FF6B4A]' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="rounded-lg p-12 bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-center text-sm text-[var(--ink-muted)]">
            Đang tải dữ liệu quản trị...
          </div>
        ) : (
          <>
            {/* ─── TAB 1: OVERVIEW KPI & INSIGHTS ─────────────────────────────── */}
            {activeTab === 'overview' && overview && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: 'Tổng người dùng',
                      val: overview.totalUsers,
                      sub: `${overview.proUsersCount} Pro · ${overview.goPlusUsersCount || 0} Go+ · ${overview.freeUsersCount} Free`,
                    },
                    { label: 'Tác phẩm & Album', val: overview.totalTracks, sub: `${overview.totalAlbums} Albums/EP` },
                    { label: 'Tổng lượt stream', val: overview.totalPlays.toLocaleString(), sub: 'Tích lũy toàn hệ thống' },
                    {
                      label: 'Doanh thu gói Pro',
                      val: `${Number(overview.totalRevenue || 0).toLocaleString('vi-VN')}₫`,
                      sub: `${overview.pendingReports} báo cáo chờ duyệt`,
                    },
                  ].map((kpi) => (
                    <div key={kpi.label} className="glass-card rounded-lg p-5 space-y-1.5">
                      <span className="text-xs font-medium text-[var(--ink-muted)]">{kpi.label}</span>
                      <p className="font-display font-bold font-mono tabular-nums text-2xl sm:text-3xl text-[var(--ink)]">{kpi.val}</p>
                      <p className="text-xs text-[#FF6B4A] font-medium">{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                {/* Top Tracks & Top Artists */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className={cardCls}>
                    <h2 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
                      <Music2 className="w-5 h-5 text-[#FF6B4A]" /> Top 5 Bài hát nhiều lượt nghe
                    </h2>
                    <div className="divide-y divide-[var(--border-hairline)] text-xs">
                      {(overview.topTracks || []).map((t, i) => (
                        <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono tabular-nums font-bold text-[#FF6B4A] w-5">#{i + 1}</span>
                            <img src={t.coverUrl} alt={t.title} className="w-10 h-10 rounded-md object-cover border border-[var(--border-hairline)]" />
                            <div className="min-w-0">
                              <p className="font-semibold text-[var(--ink)] truncate">{t.title}</p>
                              <p className="text-[var(--ink-muted)] truncate">{t.artist}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5 flex-shrink-0">
                            <span className="font-mono tabular-nums font-medium text-[var(--ink-muted)]">{t.plays.toLocaleString()} plays</span>
                            <button
                              onClick={() => handleQuickPlay(t)}
                              className="w-8 h-8 rounded-full border border-[var(--border-hairline)] bg-[var(--canvas-surface)] hover:bg-[#FF5733] hover:text-white hover:border-[#FF5733] flex items-center justify-center transition-colors cursor-pointer"
                              title="Nghe thử"
                            >
                              {isPlaying && currentSong?.id === t.id ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={cardCls}>
                    <h2 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
                      <BadgeCheck className="w-5 h-5 text-[#FF6B4A]" /> Top 5 Nghệ sĩ nổi bật
                    </h2>
                    <div className="divide-y divide-[var(--border-hairline)] text-xs">
                      {(overview.topArtists || []).map((art, i) => (
                        <div key={art.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono tabular-nums font-bold text-[#FF6B4A] w-5">#{i + 1}</span>
                            <img
                              src={art.avatarUrl || 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=200&auto=format&fit=crop'}
                              alt={art.name}
                              className="w-10 h-10 rounded-full object-cover border border-[var(--border-hairline)]"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[var(--ink)] truncate flex items-center gap-1">
                                <span>{art.name}</span>
                                {art.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-[#FF6B4A]" />}
                              </p>
                              <p className="text-[var(--ink-muted)]">@{art.username}</p>
                            </div>
                          </div>
                          <span className="font-mono tabular-nums font-medium text-[var(--ink-muted)]">{art.followers.toLocaleString()} followers</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Genre Breakdown & Revenue By Plan */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className={cardCls}>
                    <h2 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3">
                      Phân bổ Kho nhạc theo Thể loại
                    </h2>
                    <div className="space-y-3.5 text-xs">
                      {(overview.genreBreakdown || []).slice(0, 8).map((g) => {
                        const maxCount = Math.max(1, ...(overview.genreBreakdown || []).map((x) => x.count));
                        const pct = Math.max(6, Math.round((g.count / maxCount) * 100));
                        return (
                          <div key={g.name} className="space-y-1.5">
                            <div className="flex justify-between">
                              <strong className="text-[var(--ink)]">{g.name}</strong>
                              <span className="text-[var(--ink-muted)] font-mono tabular-nums">
                                {g.count} bài · {g.plays.toLocaleString()} lượt nghe
                              </span>
                            </div>
                            <div className="h-2 rounded-md bg-[var(--canvas-subtle)] overflow-hidden">
                              <div className="h-full rounded-full bg-[#FF5733]" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className={cardCls}>
                    <h2 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3">
                      Doanh thu theo Gói Artist Pro
                    </h2>
                    {(overview.revenueByPlan || []).length === 0 ? (
                      <p className="text-xs text-[var(--ink-muted)]">Chưa có giao dịch thành công.</p>
                    ) : (
                      <div className="divide-y divide-[var(--border-hairline)] text-xs">
                        {overview.revenueByPlan.map((rp) => (
                          <div key={rp.planName} className="py-3 flex items-center justify-between">
                            <div>
                              <span className="px-2.5 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 font-semibold">{rp.planName}</span>
                              <span className="ml-2.5 text-[var(--ink-muted)] font-mono tabular-nums">{rp.count} đơn</span>
                            </div>
                            <strong className="font-mono tabular-nums text-sm text-emerald-400">{Number(rp.amount).toLocaleString('vi-VN')}₫</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Transactions (Paginated) */}
                <div className={cardCls}>
                  <h2 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3">
                    Giao dịch Nâng cấp Artist Pro Gần đây ({overview.recentTransactions.length})
                  </h2>
                  {overview.recentTransactions.length === 0 ? (
                    <p className="text-xs text-[var(--ink-muted)]">Chưa có giao dịch nào.</p>
                  ) : (
                    <>
                      <div className="divide-y divide-[var(--border-hairline)] text-xs">
                        {recentTxPager.pagedItems.map((tx) => (
                          <div key={tx.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-[#FF6B4A]">#{tx.orderCode}</span>
                            <span className="text-[var(--ink-muted)]">
                              User: <strong className="text-[var(--ink)]">{tx.username}</strong>
                            </span>
                            <span className="text-[var(--ink-muted)]">
                              {tx.planName} ({tx.paymentMethod})
                            </span>
                            <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-medium">{tx.status}</span>
                            <span className="font-mono tabular-nums font-semibold">{Number(tx.amount).toLocaleString('vi-VN')}₫</span>
                          </div>
                        ))}
                      </div>
                      <Pagination
                        page={recentTxPager.page}
                        totalItems={recentTxPager.totalItems}
                        pageSize={recentTxPager.pageSize}
                        onPageChange={recentTxPager.setPage}
                      />
                    </>
                  )}
                </div>
              </div>
            )}

            {/* ─── TAB 2: MODERATION, TRACKS, ALBUMS & COMMENTS ───────────────── */}
            {activeTab === 'moderation' && (
              <div className="space-y-6">
                {/* Reports & Appeals */}
                <div className={cardCls}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="font-display font-bold text-lg">
                      Hồ sơ Báo cáo Vi phạm &amp; Khiếu nại ({filteredReports.length})
                    </h2>
                    <div className="flex gap-1.5 p-1 rounded-md bg-[var(--canvas-surface)] border border-[var(--border-hairline)] text-xs font-medium">
                      {[
                        { id: 'ALL', label: 'Tất cả' },
                        { id: 'OPEN', label: 'Chờ duyệt / Khiếu nại' },
                        { id: 'DONE', label: 'Đã xử lý' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setReportFilter(f.id as typeof reportFilter)}
                          className={`px-3 py-1 rounded-md cursor-pointer transition-all ${
                            reportFilter === f.id
                              ? 'bg-[#FF5733]/20 text-[#FF6B4A] border border-[#FF5733]/30'
                              : 'text-[var(--ink-muted)] hover:text-[var(--ink)] border border-transparent'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {filteredReports.length === 0 ? (
                    <p className="text-xs text-[var(--ink-muted)]">Không có báo cáo phù hợp.</p>
                  ) : (
                    <>
                      <div className="space-y-4">
                        {reportsPager.pagedItems.map((r) => (
                          <div key={r.id} className="p-4 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)] space-y-3 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="font-semibold text-sm text-[var(--ink)]">{r.trackTitle || 'Tác phẩm đã xóa'}</span>
                                <span className="text-[var(--ink-muted)] ml-2">
                                  · Nghệ sĩ: <strong className="text-[var(--ink)]">{r.artistName}</strong>
                                </span>
                                <span className="text-[var(--ink-muted)] ml-2">· Người báo cáo: {r.reporterUsername}</span>
                              </div>
                              <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px] font-semibold">{r.status}</span>
                            </div>
                            <p className="text-[var(--ink-muted)]">
                              <strong className="text-[var(--ink)]">Lý do:</strong> {r.reason}
                            </p>
                            {r.evidenceNote && (
                              <p className="text-[var(--ink-muted)]">
                                <strong className="text-[var(--ink)]">Dẫn chứng:</strong> {r.evidenceNote}
                              </p>
                            )}
                            {r.artistAppealNote && (
                              <p className="p-3 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300">
                                <strong>Khiếu nại của Artist:</strong> {r.artistAppealNote}
                              </p>
                            )}
                            <div className="flex flex-col sm:flex-row gap-2 pt-1">
                              <input
                                type="text"
                                placeholder="Ghi chú kiểm duyệt của Admin..."
                                value={adminNotes[r.id] ?? r.adminActionNote ?? ''}
                                onChange={(e) => setAdminNotes({ ...adminNotes, [r.id]: e.target.value })}
                                className={`flex-1 ${inputCls}`}
                              />
                              <div className="flex flex-wrap gap-2">
                                <button
                                  onClick={() => handleResolveReport(r.id, 'REMOVE_TRACK')}
                                  className="px-3.5 py-1.5 rounded-md bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 font-medium cursor-pointer transition-colors"
                                >
                                  Gỡ bài
                                </button>
                                <button
                                  onClick={() => handleResolveReport(r.id, 'RESTORE_TRACK')}
                                  className="px-3.5 py-1.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 font-medium cursor-pointer transition-colors"
                                >
                                  Khôi phục bài
                                </button>
                                <button
                                  onClick={() => handleResolveReport(r.id, 'DISMISS')}
                                  className="streaming-btn-secondary px-3.5 py-1.5 text-xs cursor-pointer"
                                >
                                  Bác bỏ đơn
                                </button>
                                <button
                                  onClick={() => handleResolveReport(r.id, 'REVOKE_ARTIST')}
                                  className="px-3.5 py-1.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 font-medium cursor-pointer transition-colors"
                                >
                                  Tước quyền Artist
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <Pagination
                        page={reportsPager.page}
                        totalItems={reportsPager.totalItems}
                        pageSize={reportsPager.pageSize}
                        onPageChange={reportsPager.setPage}
                      />
                    </>
                  )}
                </div>

                {/* Chromaprint Audio Fingerprint Bar */}
                <div className="rounded-lg bg-[var(--canvas-card)] border border-[#FF5733]/30 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#FF5733]/20 text-[#FF8566] border border-[#FF5733]/35 font-semibold text-[11px]">
                        <Fingerprint className="w-3.5 h-3.5" /> Chromaprint Audio ID
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${
                        overview?.fpcalcAvailable
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      }`}>
                        {overview?.fpcalcAvailable ? 'fpcalc.exe READY' : 'fpcalc.exe MISSING'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Đã lập chỉ mục vân tay: <strong className="font-mono tabular-nums text-[var(--ink)]">{overview?.fingerprintedTracksCount || 0} / {overview?.totalTracks || allTracks.length}</strong> bài hát · Chờ duyệt tự động: <strong className="font-mono tabular-nums text-amber-400">{overview?.pendingReviewTracksCount || 0}</strong> bài
                    </p>
                  </div>
                  <button
                    onClick={handleIndexAllFingerprints}
                    disabled={indexingFp}
                    className="streaming-btn px-4 py-2.5 text-xs cursor-pointer disabled:opacity-60 flex items-center gap-2 self-start md:self-auto"
                  >
                    <Fingerprint className="w-4 h-4" />
                    <span>{indexingFp ? 'Đang tạo vân tay...' : 'Index toàn bộ kho nhạc DB'}</span>
                  </button>
                </div>

                {/* All Tracks Control */}
                <div className={cardCls}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="font-display font-bold text-lg">
                      Kiểm soát toàn bộ Kho Bài hát ({filteredTracks.length})
                    </h2>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-subtle)]" />
                        <input
                          type="text"
                          placeholder="Tìm bài hát / nghệ sĩ..."
                          value={trackSearch}
                          onChange={(e) => setTrackSearch(e.target.value)}
                          className={`pl-9 pr-3 ${inputCls}`}
                        />
                      </div>
                      <select
                        value={trackStatusFilter}
                        onChange={(e) => setTrackStatusFilter(e.target.value as typeof trackStatusFilter)}
                        className={inputCls}
                      >
                        <option value="ALL">Tất cả trạng thái</option>
                        <option value="PENDING_REVIEW">PENDING_REVIEW (Chờ duyệt)</option>
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="HIDDEN">HIDDEN</option>
                        <option value="REMOVED">REMOVED</option>
                      </select>
                    </div>
                  </div>
                  <div className="divide-y divide-[var(--border-hairline)] text-xs">
                    {tracksPager.pagedItems.map((t) => (
                      <div key={t.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <button
                            onClick={() => handleQuickPlay(t)}
                            className="w-8 h-8 rounded-full border border-[var(--border-hairline)] bg-[var(--canvas-surface)] hover:bg-[#FF5733] hover:text-white hover:border-[#FF5733] flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
                            title="Nghe thử"
                          >
                            {isPlaying && currentSong?.id === t.id ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          </button>
                          <img src={t.coverUrl} alt={t.title} className="w-10 h-10 rounded-md object-cover border border-[var(--border-hairline)] flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-[var(--ink)] truncate">{t.title}</span>
                              <span className="px-2 py-0.5 rounded-md bg-[var(--canvas-subtle)] text-[var(--ink-muted)] text-[10px]">
                                {t.uploadType || 'ORIGINAL'}
                              </span>
                              {t.hasFingerprint && (
                                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-medium">
                                  FP OK
                                </span>
                              )}
                              {typeof t.similarityScore === 'number' && t.similarityScore >= 50 && (
                                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-semibold">
                                  Trùng {t.similarityScore}%
                                </span>
                              )}
                            </div>
                            <span className="text-[var(--ink-muted)] block mt-0.5">
                              {t.artist} · <span className="font-mono tabular-nums">{t.plays.toLocaleString()}</span> plays
                              {t.matchedTrackTitle ? ` · Khớp: ${t.matchedTrackTitle}` : ''}
                            </span>
                            {t.moderationNote && (
                              <span className="text-[11px] text-amber-400 block truncate">{t.moderationNote}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium border ${
                            t.status === 'PENDING_REVIEW'
                              ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                              : t.status === 'REMOVED'
                              ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                              : t.status === 'PUBLISHED'
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)]'
                          }`}>{t.status}</span>
                          <button
                            onClick={() => handleScanSingleTrack(t.id)}
                            disabled={scanningTrackId === t.id}
                            className="streaming-btn-secondary px-3 py-1 text-xs cursor-pointer disabled:opacity-60 inline-flex items-center gap-1"
                            title="Quét / đối chiếu Chromaprint lại"
                          >
                            <Fingerprint className="w-3 h-3 text-[#FF6B4A]" />
                            <span>{scanningTrackId === t.id ? 'Đang quét...' : 'Quét FP'}</span>
                          </button>
                          {t.status !== 'PUBLISHED' && (
                            <button
                              onClick={() => handleSetTrackStatus(t.id, 'PUBLISHED')}
                              className="px-3 py-1 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 font-medium cursor-pointer transition-colors"
                            >
                              {t.status === 'PENDING_REVIEW' ? 'Duyệt công khai' : 'Mở lại'}
                            </button>
                          )}
                          {t.status !== 'HIDDEN' && (
                            <button
                              onClick={() => handleSetTrackStatus(t.id, 'HIDDEN')}
                              className="px-3 py-1 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 font-medium cursor-pointer transition-colors"
                            >
                              Ẩn
                            </button>
                          )}
                          {t.status !== 'REMOVED' && (
                            <button
                              onClick={() => handleSetTrackStatus(t.id, 'REMOVED')}
                              className="px-3 py-1 rounded-md bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 font-medium cursor-pointer transition-colors"
                            >
                              Gỡ bài
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteTrackPermanently(t.id, t.title)}
                            className="p-2 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                            title="Xóa vĩnh viễn khỏi DB"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Pagination
                    page={tracksPager.page}
                    totalItems={tracksPager.totalItems}
                    pageSize={tracksPager.pageSize}
                    onPageChange={tracksPager.setPage}
                  />
                </div>

                {/* Albums Management & Comments Moderation */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Albums */}
                  <div className={cardCls}>
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                      <h2 className="font-display font-bold text-base flex items-center gap-2">
                        <Disc3 className="w-4 h-4 text-[#FF6B4A]" /> Album &amp; EP ({filteredAlbums.length})
                      </h2>
                      <input
                        type="text"
                        placeholder="Tìm album..."
                        value={albumSearch}
                        onChange={(e) => setAlbumSearch(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div className="divide-y divide-[var(--border-hairline)] text-xs">
                      {albumsPager.pagedItems.map((alb) => (
                        <div key={alb.id} className="py-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img src={alb.coverUrl} alt={alb.title} className="w-10 h-10 rounded-md object-cover border border-[var(--border-hairline)]" />
                            <div className="min-w-0">
                              <p className="font-semibold text-[var(--ink)] truncate">{alb.title}</p>
                              <p className="text-[var(--ink-muted)] truncate">
                                {alb.artist} · {alb.trackCount} bài
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                              onClick={() => handleToggleAlbum(alb.id)}
                              className={`px-2.5 py-1 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                                alb.isPublished !== false
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                  : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)]'
                              }`}
                            >
                              {alb.isPublished !== false ? 'Công khai' : 'Đang ẩn'}
                            </button>
                            <button
                              onClick={() => handleDeleteAlbum(alb.id, alb.title)}
                              className="p-2 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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
                  </div>

                  {/* Comments Moderation */}
                  <div className={cardCls}>
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                      <h2 className="font-display font-bold text-base flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-[#FF6B4A]" /> Kiểm duyệt Bình luận ({filteredComments.length})
                      </h2>
                      <input
                        type="text"
                        placeholder="Lọc bình luận..."
                        value={commentSearch}
                        onChange={(e) => setCommentSearch(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    {filteredComments.length === 0 ? (
                      <p className="text-xs text-[var(--ink-muted)]">Chưa có bình luận nào.</p>
                    ) : (
                      <>
                        <div className="divide-y divide-[var(--border-hairline)] text-xs">
                          {commentsPager.pagedItems.map((c) => (
                            <div key={c.id} className="py-3 flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[var(--ink-muted)]">
                                  <strong className="text-[var(--ink)]">{c.author}</strong> trên{' '}
                                  <span className="text-[#FF6B4A] font-semibold">{c.trackTitle}</span>
                                </p>
                                <p className="mt-1 text-[var(--ink)] line-clamp-2">{c.content}</p>
                              </div>
                              <button
                                onClick={() => handleDeleteComment(c.id)}
                                className="p-2 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer flex-shrink-0 transition-colors"
                                title="Xóa bình luận"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                        <Pagination
                          page={commentsPager.page}
                          totalItems={commentsPager.totalItems}
                          pageSize={commentsPager.pageSize}
                          onPageChange={commentsPager.setPage}
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ─── TAB 3: USERS, TRANSACTIONS & BROADCAST NOTIFICATIONS ──────── */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                {/* Users Management */}
                <div className={cardCls}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="font-display font-bold text-lg">
                      Quản lý Tài khoản, Xác thực &amp; Gói Pro ({filteredUsers.length})
                    </h2>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-subtle)]" />
                        <input
                          type="text"
                          placeholder="Tìm tên, username, email..."
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                          className={`pl-9 pr-3 ${inputCls}`}
                        />
                      </div>
                      <select
                        value={userFilter}
                        onChange={(e) => setUserFilter(e.target.value as typeof userFilter)}
                        className={inputCls}
                      >
                        <option value="ALL">Tất cả Role</option>
                        <option value="USER">USER</option>
                        <option value="ARTIST">ARTIST</option>
                        <option value="PRO">ARTIST PRO</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="LOCKED">Đang khóa</option>
                      </select>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--border-hairline)] bg-[var(--canvas-surface)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                          <th className="p-3">Tài khoản</th>
                          <th className="p-3">Nhạc đã đăng</th>
                          <th className="p-3">Role</th>
                          <th className="p-3">Gói / Xác thực</th>
                          <th className="p-3">Trạng thái</th>
                          <th className="p-3 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-hairline)]">
                        {usersPager.pagedItems.map((u) => {
                          const mins = Math.round(((u.usedSeconds || 0) / 60) * 10) / 10;
                          const isPro = u.subscriptionTier === 'ARTIST_PRO' || u.role === 'ARTIST' || u.role === 'ADMIN';
                          return (
                            <tr key={u.id} className="hover:bg-[var(--canvas-hover)] transition-colors">
                              <td className="p-3">
                                <div className="font-semibold text-[var(--ink)] flex items-center gap-1">
                                  <span>{u.fullName || u.username}</span>
                                  {u.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-[#FF6B4A]" />}
                                </div>
                                <div className="text-[var(--ink-muted)]">@{u.username} · {u.email}</div>
                              </td>
                              <td className="p-3 font-mono tabular-nums">
                                <span className="font-semibold text-[var(--ink)]">{u.trackCount || 0} bài</span>
                                <span className="block text-[11px] text-[var(--ink-muted)]">
                                  {mins} phút {u.role === 'USER' ? '/ 60p' : '(Không GH)'}
                                </span>
                              </td>
                              <td className="p-3">
                                <select
                                  value={u.role}
                                  onChange={(e) => handleUpdateUser(u.id, { role: e.target.value })}
                                  className="px-2.5 py-1 rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] text-[var(--ink)] font-medium focus:outline-none focus:border-[#FF5733]"
                                >
                                  <option value="USER">USER</option>
                                  <option value="ARTIST">ARTIST</option>
                                  <option value="ADMIN">ADMIN</option>
                                </select>
                              </td>
                              <td className="p-3">
                                <div className="flex flex-wrap gap-1.5">
                                  <select
                                    value={u.subscriptionTier || 'FREE'}
                                    onChange={(e) => handleUpdateUser(u.id, { subscriptionTier: e.target.value })}
                                    className={`px-2.5 py-1 rounded-md border font-semibold text-[10px] cursor-pointer focus:outline-none ${
                                      isPro
                                        ? 'bg-[#FF5733]/15 text-[#FF6B4A] border-[#FF5733]/30'
                                        : u.subscriptionTier === 'GO_PLUS'
                                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                        : 'bg-[var(--canvas-surface)] text-[var(--ink-muted)] border-[var(--border-hairline)]'
                                    }`}
                                    title="Đổi gói Subscription (FREE / GO_PLUS / ARTIST_PRO)"
                                  >
                                    <option value="FREE" className="bg-[var(--canvas-card)] text-[var(--ink)]">FREE</option>
                                    <option value="GO_PLUS" className="bg-[var(--canvas-card)] text-[var(--ink)]">GO_PLUS</option>
                                    <option value="ARTIST_PRO" className="bg-[var(--canvas-card)] text-[var(--ink)]">ARTIST_PRO</option>
                                  </select>
                                  <button
                                    onClick={() => handleUpdateUser(u.id, { isVerified: !u.isVerified })}
                                    className={`px-2.5 py-1 rounded-md border font-medium text-[10px] inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                      u.isVerified
                                        ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                                        : 'bg-[var(--canvas-surface)] text-[var(--ink-muted)] border-[var(--border-hairline)] hover:text-[var(--ink)]'
                                    }`}
                                    title="Bật / Tắt Tích Xác Thực"
                                  >
                                    <BadgeCheck className="w-3 h-3" />
                                    <span>{u.isVerified ? 'Verified' : 'Verify'}</span>
                                  </button>
                                </div>
                              </td>
                              <td className="p-3">
                                {u.enabled ? (
                                  <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Hoạt động
                                  </span>
                                ) : (
                                  <span className="text-rose-400 font-medium inline-flex items-center gap-1">
                                    <Ban className="w-3.5 h-3.5" /> Đã khóa
                                  </span>
                                )}
                              </td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => handleUpdateUser(u.id, { enabled: !u.enabled })}
                                  className={`px-3.5 py-1 rounded-md border font-medium cursor-pointer transition-colors ${
                                    u.enabled
                                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                                  }`}
                                >
                                  {u.enabled ? 'Khóa TK' : 'Mở khóa'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <Pagination
                    page={usersPager.page}
                    totalItems={usersPager.totalItems}
                    pageSize={usersPager.pageSize}
                    onPageChange={usersPager.setPage}
                  />
                </div>

                {/* System Notification Broadcast */}
                <form onSubmit={handleSendNotification} className={`${cardCls} text-xs`}>
                  <h2 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-[#FF6B4A]" /> Gửi Thông báo Hệ thống / Broadcast
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={notifTargetUserId}
                      onChange={(e) => setNotifTargetUserId(e.target.value)}
                      className={inputCls}
                    >
                      <option value="">Toàn bộ người dùng (Broadcast)</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          Chỉ gửi cho: @{u.username} ({u.role})
                        </option>
                      ))}
                    </select>
                    <select
                      value={notifType}
                      onChange={(e) => setNotifType(e.target.value as typeof notifType)}
                      className={inputCls}
                    >
                      <option value="SYSTEM">SYSTEM (Hệ thống)</option>
                      <option value="EVENT">EVENT (Sự kiện)</option>
                      <option value="MODERATION">MODERATION (Cảnh báo)</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Link điều hướng (VD: /subscription)"
                      value={notifLink}
                      onChange={(e) => setNotifLink(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Tiêu đề thông báo *"
                    value={notifTitle}
                    onChange={(e) => setNotifTitle(e.target.value)}
                    className={`w-full ${inputCls}`}
                  />
                  <textarea
                    rows={2}
                    required
                    placeholder="Nội dung thông báo gửi tới người dùng *"
                    value={notifMessage}
                    onChange={(e) => setNotifMessage(e.target.value)}
                    className={`w-full ${inputCls}`}
                  />
                  <button
                    type="submit"
                    disabled={sendingNotif}
                    className="streaming-btn px-5 py-2.5 text-xs cursor-pointer disabled:opacity-60"
                  >
                    {sendingNotif ? 'Đang phát thông báo...' : 'Gửi Thông báo Ngay'}
                  </button>
                </form>

                {/* All Transactions (Search + Paginated) */}
                <div className={cardCls}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="font-display font-bold text-lg">
                      Toàn bộ Lịch sử Giao dịch ({filteredTx.length})
                    </h2>
                    <input
                      type="text"
                      placeholder="Tìm mã đơn SNR-... hoặc username"
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="divide-y divide-[var(--border-hairline)] text-xs">
                    {filteredTx.length === 0 ? (
                      <p className="text-[var(--ink-muted)]">Chưa có giao dịch phù hợp.</p>
                    ) : (
                      txPager.pagedItems.map((tx) => (
                        <div key={tx.id} className="py-3 flex flex-wrap justify-between items-center gap-2">
                          <span className="font-mono font-semibold text-[#FF6B4A]">#{tx.orderCode}</span>
                          <span className="font-medium text-[var(--ink)]">{tx.username}</span>
                          <span className="text-[var(--ink-muted)]">
                            {tx.planName} ({tx.paymentMethod})
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-medium">{tx.status}</span>
                          <span className="font-mono tabular-nums font-semibold">{Number(tx.amount).toLocaleString('vi-VN')}₫</span>
                        </div>
                      ))
                    )}
                  </div>
                  <Pagination
                    page={txPager.page}
                    totalItems={txPager.totalItems}
                    pageSize={txPager.pageSize}
                    onPageChange={txPager.setPage}
                  />
                </div>

                {/* Priority Support Tickets Queue */}
                <div className={cardCls}>
                  <h2 className="font-display font-bold text-lg border-b border-[var(--border-hairline)] pb-3">
                    Priority Support Tickets (Artist Pro) ({supportTickets.length})
                  </h2>
                  {supportTickets.length === 0 ? (
                    <p className="text-xs text-[var(--ink-muted)]">Chưa có yêu cầu hỗ trợ ưu tiên nào.</p>
                  ) : (
                    <div className="space-y-3 text-xs">
                      {supportTickets.slice(0, 8).map((tk) => (
                        <div key={tk.id} className="p-4 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)] space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <strong className="text-[var(--ink)]">
                              <span className="font-mono text-[#FF6B4A]">#{tk.id}</span> · {tk.subject} (@{tk.username})
                            </strong>
                            <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold border ${
                              tk.status === 'RESOLVED'
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                            }`}>
                              {tk.priority} · {tk.status}
                            </span>
                          </div>
                          <p className="text-[var(--ink-muted)]">{tk.message}</p>
                          {tk.adminReply ? (
                            <p className="p-2.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium">
                              Đã trả lời: {tk.adminReply}
                            </p>
                          ) : (
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Nhập phản hồi cho Nghệ sĩ..."
                                value={ticketReplies[tk.id] || ''}
                                onChange={(e) => setTicketReplies({ ...ticketReplies, [tk.id]: e.target.value })}
                                className={`flex-1 ${inputCls}`}
                              />
                              <button
                                onClick={() => handleReplySupport(tk.id)}
                                className="streaming-btn px-4 py-1.5 text-xs cursor-pointer"
                              >
                                Trả lời &amp; Đóng
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ─── TAB 4: CONTENT (IMPORTERS, CATEGORIES, BANNERS, PLAYLISTS) ─ */}
            {activeTab === 'content' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Jamendo Importer */}
                <div className="rounded-lg bg-[var(--canvas-card)] border border-[#FF5733]/30 shadow-[var(--shadow-card)] p-6 space-y-4">
                  <div className="border-b border-[var(--border-hairline)] pb-3">
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#FF5733]/20 text-[#FF8566] border border-[#FF5733]/35 text-[10px] font-semibold">
                      Jamendo CC · Full Tracks
                    </span>
                    <h2 className="font-display font-bold text-lg text-[var(--ink)] mt-1.5 flex items-center gap-2">
                      <Globe2 className="w-5 h-5 text-[#FF6B4A]" /> Nhập nhạc Jamendo vào DB
                    </h2>
                  </div>
                  <form onSubmit={handleImportJamendo} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <select
                      value={jamTag}
                      onChange={(e) => setJamTag(e.target.value)}
                      className={inputCls}
                    >
                      <option value="jazz">Jazz</option>
                      <option value="lofi">Lo-Fi</option>
                      <option value="indie">Indie</option>
                      <option value="acoustic">Acoustic</option>
                      <option value="piano">Piano</option>
                      <option value="electronic">Electronic</option>
                      <option value="ambient">Ambient</option>
                      <option value="pop">Pop</option>
                      <option value="">Tất cả</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Từ khóa..."
                      value={jamSearch}
                      onChange={(e) => setJamSearch(e.target.value)}
                      className={inputCls}
                    />
                    <select
                      value={jamLimit}
                      onChange={(e) => setJamLimit(Number(e.target.value))}
                      className={inputCls}
                    >
                      <option value={5}>5 bài</option>
                      <option value={10}>10 bài</option>
                      <option value={20}>20 bài</option>
                    </select>
                    <button
                      type="submit"
                      disabled={importingJam}
                      className="sm:col-span-3 streaming-btn py-2.5 px-4 text-xs cursor-pointer disabled:opacity-60"
                    >
                      {importingJam ? 'Đang nhập từ Jamendo...' : '+ Nhập nhạc Jamendo'}
                    </button>
                  </form>
                </div>

                {/* iTunes VN Importer */}
                <div className="rounded-lg bg-[var(--canvas-card)] border border-indigo-500/30 shadow-[var(--shadow-card)] p-6 space-y-4">
                  <div className="border-b border-[var(--border-hairline)] pb-3">
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/35 text-[10px] font-semibold">
                      iTunes VN · Nhạc Việt 30s Preview
                    </span>
                    <h2 className="font-display font-bold text-lg text-[var(--ink)] mt-1.5 flex items-center gap-2">
                      <Music2 className="w-5 h-5 text-indigo-400" /> Nhập nhạc Việt từ iTunes Search API
                    </h2>
                  </div>
                  <form onSubmit={handleImportItunes} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <input
                      type="text"
                      placeholder="VD: Sơn Tùng, Hoàng Dũng, V-Pop..."
                      value={itunesTerm}
                      onChange={(e) => setItunesTerm(e.target.value)}
                      className={`sm:col-span-2 ${inputCls}`}
                    />
                    <select
                      value={itunesLimit}
                      onChange={(e) => setItunesLimit(Number(e.target.value))}
                      className={inputCls}
                    >
                      <option value={5}>5 bài</option>
                      <option value={10}>10 bài</option>
                      <option value={20}>20 bài</option>
                    </select>
                    <button
                      type="submit"
                      disabled={importingItunes}
                      className="sm:col-span-3 streaming-btn py-2.5 px-4 text-xs cursor-pointer disabled:opacity-60"
                    >
                      {importingItunes ? 'Đang nhập từ iTunes VN...' : '+ Nhập Nhạc Việt vào Database'}
                    </button>
                  </form>
                </div>

                {/* Categories CRUD + Edit + Pagination */}
                <div className={cardCls}>
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="font-display font-bold text-lg">
                      Quản lý Thể loại &amp; Tâm trạng ({categories.length})
                    </h2>
                    {editingCategoryId && (
                      <button
                        onClick={() => {
                          setEditingCategoryId(null);
                          setCatName('');
                          setCatVnName('');
                          setCatDesc('');
                        }}
                        className="text-xs font-medium text-[#FF6B4A] hover:text-[#FF8566] cursor-pointer"
                      >
                        Hủy sửa
                      </button>
                    )}
                  </div>
                  <form onSubmit={handleSaveCategory} className="grid grid-cols-3 gap-2.5 text-xs">
                    <select
                      value={catType}
                      onChange={(e) => setCatType(e.target.value as 'GENRE' | 'MOOD')}
                      className={inputCls}
                    >
                      <option value="GENRE">GENRE</option>
                      <option value="MOOD">MOOD</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Tên EN *"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      className={inputCls}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Tên Tiếng Việt"
                      value={catVnName}
                      onChange={(e) => setCatVnName(e.target.value)}
                      className={inputCls}
                    />
                    <input
                      type="text"
                      placeholder="Mô tả ngắn (tùy chọn)"
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      className={`col-span-3 ${inputCls}`}
                    />
                    <button type="submit" className="col-span-3 streaming-btn py-2 text-xs flex items-center justify-center gap-1 cursor-pointer">
                      <Plus className="w-4 h-4" /> {editingCategoryId ? 'Lưu cập nhật Danh mục' : 'Thêm Danh mục'}
                    </button>
                  </form>
                  <div className="divide-y divide-[var(--border-hairline)] text-xs">
                    {categoriesPager.pagedItems.map((c) => (
                      <div key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="px-2 py-0.5 rounded-md bg-[var(--canvas-subtle)] text-[var(--ink-muted)] text-[10px] mr-2">{c.type}</span>
                          <strong className="text-[var(--ink)]">{c.vietnameseName}</strong> <span className="text-[var(--ink-muted)]">({c.name})</span>
                        </div>
                        <div className="flex items-center gap-2.5 flex-shrink-0">
                          <button
                            onClick={() => {
                              setEditingCategoryId(c.id);
                              setCatType(c.type as 'GENRE' | 'MOOD');
                              setCatName(c.name);
                              setCatVnName(c.vietnameseName);
                              setCatDesc(c.description || '');
                            }}
                            className="text-[var(--ink-muted)] hover:text-[#FF6B4A] transition-colors cursor-pointer"
                            title="Sửa danh mục"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => adminApi.deleteCategory(c.id).then(loadAll)}
                            className="text-rose-400 hover:text-rose-300 font-medium cursor-pointer"
                          >
                            Xóa
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Pagination
                    page={categoriesPager.page}
                    totalItems={categoriesPager.totalItems}
                    pageSize={categoriesPager.pageSize}
                    onPageChange={categoriesPager.setPage}
                  />
                </div>

                {/* Banners CRUD + Edit + Pagination */}
                <div className={cardCls}>
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="font-display font-bold text-lg">
                      Quản lý Banner Trang chủ ({banners.length})
                    </h2>
                    {editingBannerId && (
                      <button
                        onClick={() => {
                          setEditingBannerId(null);
                          setBanTitle('');
                          setBanSubtitle('');
                        }}
                        className="text-xs font-medium text-[#FF6B4A] hover:text-[#FF8566] cursor-pointer"
                      >
                        Hủy sửa
                      </button>
                    )}
                  </div>
                  <form onSubmit={handleSaveBanner} className="space-y-2.5 text-xs">
                    <input
                      type="text"
                      placeholder="Tiêu đề Banner *"
                      value={banTitle}
                      onChange={(e) => setBanTitle(e.target.value)}
                      className={`w-full ${inputCls}`}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Mô tả phụ"
                      value={banSubtitle}
                      onChange={(e) => setBanSubtitle(e.target.value)}
                      className={`w-full ${inputCls}`}
                    />
                    <ImageUploadField
                      label="Ảnh Banner"
                      value={banImg}
                      onChange={setBanImg}
                      folder="images"
                      shape="banner"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Target URL"
                        value={banUrl}
                        onChange={(e) => setBanUrl(e.target.value)}
                        className={inputCls}
                      />
                      <input
                        type="number"
                        placeholder="Thứ tự"
                        value={banOrder}
                        onChange={(e) => setBanOrder(Number(e.target.value))}
                        className={inputCls}
                      />
                    </div>
                    <button type="submit" className="w-full streaming-btn py-2 text-xs cursor-pointer">
                      {editingBannerId ? 'Lưu cập nhật Banner' : '+ Thêm Banner'}
                    </button>
                  </form>
                  <div className="divide-y divide-[var(--border-hairline)] text-xs">
                    {bannersPager.pagedItems.map((b) => (
                      <div key={b.id} className="py-2.5 flex items-center justify-between gap-2">
                        <span className="truncate font-medium text-[var(--ink)]">
                          <span className="font-mono text-[#FF6B4A] mr-1">#{b.displayOrder}</span> {b.title}
                        </span>
                        <div className="flex gap-2 flex-shrink-0 items-center">
                          <button
                            onClick={() => {
                              setEditingBannerId(b.id);
                              setBanTitle(b.title);
                              setBanSubtitle(b.subtitle || '');
                              setBanImg(b.imageUrl || '/sanctuary_turntable.jpg');
                              setBanUrl(b.targetUrl || '/search');
                              setBanOrder(b.displayOrder || 1);
                            }}
                            className="p-1 text-[var(--ink-muted)] hover:text-[#FF6B4A] transition-colors cursor-pointer"
                            title="Sửa Banner"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => adminApi.toggleBanner(b.id).then(loadAll)}
                            className={`px-2.5 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                              b.isActive
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)]'
                            }`}
                          >
                            {b.isActive ? 'Đang bật' : 'Đang tắt'}
                          </button>
                          <button onClick={() => adminApi.deleteBanner(b.id).then(loadAll)} className="text-rose-400 hover:text-rose-300 cursor-pointer">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Pagination
                    page={bannersPager.page}
                    totalItems={bannersPager.totalItems}
                    pageSize={bannersPager.pageSize}
                    onPageChange={bannersPager.setPage}
                  />
                </div>

                {/* Official Playlists CRUD + Edit + Paginated Track Picker */}
                <div className={`lg:col-span-2 ${cardCls}`}>
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="font-display font-bold text-lg">
                      Quản lý Playlist Tuyển chọn Hệ thống ({playlists.length})
                    </h2>
                    {editingPlaylistId && (
                      <button
                        onClick={() => {
                          setEditingPlaylistId(null);
                          setPlTitle('');
                          setPlDesc('');
                          setPlCoverUrl('');
                          setPlTrackIds([]);
                        }}
                        className="text-xs font-medium text-[#FF6B4A] hover:text-[#FF8566] cursor-pointer"
                      >
                        Hủy chỉnh sửa playlist
                      </button>
                    )}
                  </div>
                  <form onSubmit={handleSaveOfficialPlaylist} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <input
                      type="text"
                      placeholder="Tên Playlist hệ thống *"
                      value={plTitle}
                      onChange={(e) => setPlTitle(e.target.value)}
                      className={inputCls}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Mô tả ngắn"
                      value={plDesc}
                      onChange={(e) => setPlDesc(e.target.value)}
                      className={inputCls}
                    />
                    <div className="sm:col-span-2">
                      <ImageUploadField
                        label="Ảnh bìa Playlist chính thức (tùy chọn)"
                        value={plCoverUrl}
                        onChange={setPlCoverUrl}
                        folder="covers"
                        shape="square"
                      />
                    </div>
                    <div className="sm:col-span-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-surface)] p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--ink)]">
                          Chọn bài hát đưa vào Playlist (<span className="font-mono text-[#FF6B4A]">{plTrackIds.length}</span> đã chọn)
                        </span>
                        <input
                          type="text"
                          placeholder="Tìm bài hát..."
                          value={plTrackPickerSearch}
                          onChange={(e) => setPlTrackPickerSearch(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {pickerPager.pagedItems.map((t) => {
                          const checked = plTrackIds.includes(t.id);
                          return (
                            <label
                              key={t.id}
                              className={`flex items-center gap-2 cursor-pointer p-2 rounded-md border transition-colors ${
                                checked
                                  ? 'bg-[#FF5733]/15 border-[#FF5733]/35 text-[#FF8566]'
                                  : 'bg-[var(--canvas-card)] border-[var(--border-hairline)] text-[var(--ink)] hover:bg-[var(--canvas-hover)]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                className="accent-[#FF5733]"
                                onChange={() =>
                                  setPlTrackIds((prev) =>
                                    checked ? prev.filter((id) => id !== t.id) : [...prev, t.id]
                                  )
                                }
                              />
                              <span className="truncate">{t.title}</span>
                            </label>
                          );
                        })}
                      </div>
                      <Pagination
                        page={pickerPager.page}
                        totalItems={pickerPager.totalItems}
                        pageSize={pickerPager.pageSize}
                        onPageChange={pickerPager.setPage}
                      />
                    </div>
                    <button type="submit" className="sm:col-span-2 streaming-btn py-2.5 text-xs cursor-pointer">
                      {editingPlaylistId ? 'Lưu cập nhật Playlist Chính thức' : '+ Tạo Playlist Chính thức'}
                    </button>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    {playlistsPager.pagedItems.map((pl) => (
                      <div key={pl.id} className="p-3.5 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)] flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-[var(--ink)] truncate">{pl.title}</p>
                          <p className="text-[var(--ink-muted)] font-mono tabular-nums">{pl.trackCount} bài hát</p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => {
                              setEditingPlaylistId(pl.id);
                              setPlTitle(pl.title);
                              setPlDesc(pl.description || '');
                              setPlCoverUrl(pl.coverUrl || '');
                              setPlTrackIds((pl.tracks || []).map((t) => t.id));
                            }}
                            className="p-2 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-[var(--ink-muted)] hover:text-[#FF6B4A] hover:border-[#FF5733]/30 cursor-pointer transition-colors"
                            title="Sửa Playlist & chọn bài"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => adminApi.deleteOfficialPlaylist(pl.id).then(loadAll)}
                            className="p-2 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer transition-colors"
                            title="Xóa Playlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Pagination
                    page={playlistsPager.page}
                    totalItems={playlistsPager.totalItems}
                    pageSize={playlistsPager.pageSize}
                    onPageChange={playlistsPager.setPage}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 glass-panel rounded-lg border border-[#FF5733]/35 shadow-2xl px-4 py-3 text-xs font-medium text-[var(--ink)] flex items-center gap-2.5 animate-modal-pop">
          <RotateCcw className="w-4 h-4 text-[#FF6B4A]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
