import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowUpDown,
  Heart,
  MessageSquare,
  Play,
  Pause,
  Lock,
  Globe,
  Trash2,
  Edit3,
  Pin,
  Download,
  Link2,
  Repeat2,
  Sparkles,
  Calendar,
  MoreHorizontal,
  BarChart3
} from 'lucide-react';
import type { StudioTrack } from './types';
import type { ApiAlbum } from '../../api/musicApi';
import { usePlayerStore } from '../../store/usePlayerStore';
import { Pagination, usePagination } from '../common/Pagination';

interface StudioTrackListProps {
  tracks: StudioTrack[];
  albums?: ApiAlbum[];
  pinnedTrackId?: string | null;
  pinnedTrackIds?: number[];
  isUnlimited?: boolean;
  defaultSort?: 'date' | 'plays' | 'likes';
  onCopyDemoLink?: (demoUrl: string) => void;
  onOpenProTools?: (track: StudioTrack) => void;
  onEditTrack: (track: StudioTrack) => void;
  onDeleteTrack: (trackId: string) => void;
  onTogglePrivacy: (trackId: string) => void;
  onPinTrack: (trackId: string) => void;
  onBulkAction?: (action: 'PUBLISH' | 'HIDE' | 'DELETE' | 'ASSIGN_ALBUM', trackIds: number[], albumId?: number | null) => Promise<void>;
}

export const StudioTrackList: React.FC<StudioTrackListProps> = ({
  tracks,
  albums = [],
  pinnedTrackId,
  pinnedTrackIds = [],
  isUnlimited = true,
  defaultSort = 'date',
  onCopyDemoLink,
  onOpenProTools,
  onEditTrack,
  onDeleteTrack,
  onTogglePrivacy,
  onPinTrack,
  onBulkAction,
}) => {
  const navigate = useNavigate();
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayerStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'private'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'plays' | 'likes'>(defaultSort);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkAlbumId, setBulkAlbumId] = useState<string>('');
  const [bulkBusy, setBulkBusy] = useState(false);

  useEffect(() => {
    setSortBy(defaultSort);
  }, [defaultSort]);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  const filteredTracks = tracks.filter((track) => {
    const matchesSearch =
      track.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      track.genre.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVisibility =
      visibilityFilter === 'all'
        ? true
        : visibilityFilter === 'public'
        ? track.isPublic
        : !track.isPublic;
    return matchesSearch && matchesVisibility;
  });

  const sortedTracks = [...filteredTracks].sort((a, b) => {
    if (sortBy === 'plays') return b.plays - a.plays;
    if (sortBy === 'likes') return b.likes - a.likes;
    return Number(b.id) - Number(a.id);
  });

  const tracksPager = usePagination(sortedTracks, 8, `${searchTerm}|${visibilityFilter}|${sortBy}`);

  const visiblePageIds = tracksPager.pagedItems.map((t) => Number(t.id));
  const allVisibleSelected =
    visiblePageIds.length > 0 && visiblePageIds.every((id) => selectedIds.includes(id));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visiblePageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visiblePageIds])));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const runBulk = async (action: 'PUBLISH' | 'HIDE' | 'DELETE' | 'ASSIGN_ALBUM', albumId?: number | null) => {
    if (!onBulkAction || selectedIds.length === 0) return;
    if (action === 'DELETE' && !window.confirm(`Xóa vĩnh viễn ${selectedIds.length} bài hát đã chọn?`)) {
      return;
    }
    setBulkBusy(true);
    try {
      await onBulkAction(action, selectedIds, albumId);
      setSelectedIds([]);
      setBulkAlbumId('');
    } finally {
      setBulkBusy(false);
    }
  };

  const handlePlayRow = (track: StudioTrack) => {
    const numericId = Number(track.id);
    if (currentSong?.id === numericId) {
      togglePlay();
      return;
    }
    playSong({
      id: numericId,
      title: track.title,
      artist: track.artist,
      artistId: 0,
      album: 'Artist Studio',
      albumId: track.albumId || 0,
      coverUrl: track.coverUrl,
      audioUrl: track.audioUrl || 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
      duration: track.durationSeconds || 180,
      releaseYear: new Date().getFullYear(),
      plays: track.plays,
      genre: track.genre,
      mood: '',
    });
  };

  return (
    <div className="space-y-4">
      {/* Unified Single Toolbar */}
      <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] p-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-[var(--shadow-card)]">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-subtle)]" />
          <input
            type="text"
            placeholder="Tìm bài hát hoặc thể loại..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 rounded-md bg-[var(--canvas-surface)] border border-[var(--border-ink)] text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)]">
            {[
              { key: 'all', label: 'Tất cả' },
              { key: 'public', label: 'Công khai' },
              { key: 'private', label: 'Đang ẩn' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setVisibilityFilter(item.key as 'all' | 'public' | 'private')}
                className={`px-3.5 py-1.5 rounded-md font-medium cursor-pointer transition-all ${
                  visibilityFilter === item.key
                    ? 'bg-[#FF5733]/20 text-[#FF6B4A] border border-[#FF5733]/30'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)] border border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] px-3 py-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'plays' | 'likes')}
              className="bg-transparent font-medium text-[var(--ink)] focus:outline-none cursor-pointer"
            >
              <option value="date" className="bg-[var(--canvas-card)] text-[var(--ink)]">Mới nhất</option>
              <option value="plays" className="bg-[var(--canvas-card)] text-[var(--ink)]">Nghe nhiều nhất</option>
              <option value="likes" className="bg-[var(--canvas-card)] text-[var(--ink)]">Yêu thích nhiều</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Actions Toolbar */}
      {selectedIds.length > 0 && onBulkAction && (
        <div className="rounded-lg border border-[#FF5733]/35 bg-[#FF5733]/10 p-3 flex flex-wrap items-center justify-between gap-3 text-xs animate-modal-pop">
          <div className="flex items-center gap-2.5">
            <span className="px-2 py-0.5 rounded bg-[#FF5733] text-white font-semibold">
              {selectedIds.length} đã chọn
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-[var(--ink-muted)] hover:text-[var(--ink)] underline cursor-pointer"
            >
              Bỏ chọn
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => void runBulk('PUBLISH')}
              className="px-3 py-1.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 font-semibold cursor-pointer disabled:opacity-50"
            >
              Công khai
            </button>
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => void runBulk('HIDE')}
              className="px-3 py-1.5 rounded-md bg-[var(--canvas-card)] text-[var(--ink)] border border-[var(--border-ink)] hover:bg-[var(--canvas-hover)] font-semibold cursor-pointer disabled:opacity-50"
            >
              Ẩn
            </button>
            {isUnlimited && albums.length > 0 && (
              <div className="flex items-center gap-1.5">
                <select
                  value={bulkAlbumId}
                  onChange={(e) => setBulkAlbumId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md bg-[var(--canvas-card)] border border-[var(--border-ink)] text-[var(--ink)] text-xs focus:outline-none"
                >
                  <option value="">Chọn Album/EP...</option>
                  {albums.map((a) => (
                    <option key={a.id} value={a.id}>{a.title}</option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={bulkBusy || !bulkAlbumId}
                  onClick={() => void runBulk('ASSIGN_ALBUM', Number(bulkAlbumId))}
                  className="streaming-btn px-3 py-1.5 text-xs cursor-pointer disabled:opacity-50"
                >
                  Gắn Album
                </button>
              </div>
            )}
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => void runBulk('DELETE')}
              className="px-3 py-1.5 rounded-md bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 font-semibold cursor-pointer disabled:opacity-50"
            >
              Xóa ({selectedIds.length})
            </button>
          </div>
        </div>
      )}

      {/* Main Track Table */}
      <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--canvas-surface)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="py-3.5 pl-4 pr-2 w-9">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAllVisible}
                    className="accent-[#FF5733] cursor-pointer"
                    title="Chọn tất cả trang này"
                  />
                </th>
                <th className="py-3.5 px-3">Tác phẩm</th>
                <th className="py-3.5 px-3">Thời lượng</th>
                <th className="py-3.5 px-3">Trạng thái</th>
                <th className="py-3.5 px-3">Tương tác</th>
                <th className="py-3.5 px-3 text-right">Lượt nghe</th>
                <th className="py-3.5 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
              {sortedTracks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-xs text-[var(--ink-muted)]">
                    Chưa có bài hát nào phù hợp. Hãy bấm nút <strong className="text-[var(--ink)]">Đăng tải bài hát</strong> ở góc trên!
                  </td>
                </tr>
              ) : (
                tracksPager.pagedItems.map((track, idx) => {
                  const isPinned =
                    (pinnedTrackIds.length > 0 && pinnedTrackIds.includes(Number(track.id))) ||
                    pinnedTrackId === track.id;
                  const isTrackPlaying = isPlaying && currentSong?.id === Number(track.id);
                  const menuOpen = openMenuId === track.id;
                  const openUpward = idx >= Math.max(1, tracksPager.pagedItems.length - 2);
                  const isChecked = selectedIds.includes(Number(track.id));
                  return (
                    <tr key={track.id} className={`hover:bg-[var(--canvas-hover)] transition-colors ${isChecked ? 'bg-[#FF5733]/5' : ''}`}>
                      <td className="py-3.5 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectOne(Number(track.id))}
                          className="accent-[#FF5733] cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3.5">
                          <button
                            onClick={() => handlePlayRow(track)}
                            className="relative w-12 h-12 rounded-md border border-[var(--border-hairline)] overflow-hidden bg-black flex-shrink-0 group cursor-pointer"
                            title="Nghe thử"
                          >
                            <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover neo-img-zoom" />
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                              {isTrackPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                            </div>
                          </button>
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-display font-semibold text-sm text-[var(--ink)] truncate max-w-[260px]">
                                {track.title}
                              </span>
                              {isPinned && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 text-[10px] font-semibold">
                                  <Pin className="w-2.5 h-2.5" /> Spotlight
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1.5 flex-wrap">
                              <span>{track.uploadType || 'ORIGINAL'} · {track.genre} · <span className="font-mono">{track.audioQuality}</span></span>
                              {track.allowDownload && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-medium">
                                  <Download className="w-2.5 h-2.5" /> Free DL
                                </span>
                              )}
                              {track.isPromoted && (
                                <span className="px-2 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 text-[10px] font-semibold">Promoted</span>
                              )}
                              {track.monetizationEnabled && (
                                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-semibold">$$$</span>
                              )}
                              {track.masteringPreset && track.masteringPreset !== 'NONE' && (
                                <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-400 border border-sky-500/30 text-[10px] font-medium">AI Master</span>
                              )}
                              {track.distributionStatus === 'DISTRIBUTED' && (
                                <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 text-[10px] font-medium">DSP</span>
                              )}
                              {track.quietMode && (
                                <span className="px-2 py-0.5 rounded-md bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border border-[var(--border-hairline)] text-[10px] font-medium">Quiet</span>
                              )}
                              {track.isGoPlusOnly && (
                                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-semibold">Go+</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                        {track.duration}
                      </td>

                      <td className="py-3.5 px-3 text-xs">
                        {track.status === 'REMOVED' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-rose-500/15 text-rose-400 border border-rose-500/30 font-medium text-[11px]">
                            Bị gỡ vi phạm
                          </span>
                        ) : track.status === 'PENDING_REVIEW' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 font-medium text-[11px]">
                            Chờ duyệt
                          </span>
                        ) : track.status === 'SCHEDULED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-sky-500/15 text-sky-400 border border-sky-500/30 font-medium text-[11px]">
                            <Calendar className="w-3 h-3" />{' '}
                            {track.scheduledPublishAt ? new Date(track.scheduledPublishAt).toLocaleString('vi-VN') : 'Hẹn giờ'}
                          </span>
                        ) : track.isPublic ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-medium text-[11px]">
                            <Globe className="w-3 h-3" /> Công khai
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border border-[var(--border-hairline)] font-medium text-[11px]">
                            <Lock className="w-3 h-3" /> Đang ẩn
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1" title="Lượt thích">
                            <Heart className="w-3.5 h-3.5 text-rose-400" /> {track.likes}
                          </span>
                          <span className="inline-flex items-center gap-1" title="Reposts">
                            <Repeat2 className="w-3.5 h-3.5 text-emerald-400" /> {track.reposts}
                          </span>
                          <span className="inline-flex items-center gap-1" title="Bình luận">
                            <MessageSquare className="w-3.5 h-3.5 text-sky-400" /> {track.commentsCount}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-xs font-semibold text-[var(--ink)]">
                        {track.plays.toLocaleString()}
                      </td>

                      <td className="py-3.5 px-4 text-right relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(menuOpen ? null : track.id);
                          }}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)] hover:border-[#FF5733]/30 transition-all cursor-pointer"
                          title="Mở menu thao tác"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {menuOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className={`absolute right-4 ${
                              openUpward ? 'bottom-full mb-1.5' : 'top-12'
                            } z-30 w-60 rounded-lg glass-panel border border-[var(--border-ink)] shadow-2xl p-1.5 space-y-0.5 text-xs text-left animate-modal-pop`}
                          >
                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                onEditTrack(track);
                              }}
                              className="w-full px-3 py-2 rounded-md hover:bg-[var(--canvas-hover)] text-[var(--ink)] flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-[var(--ink-muted)]" /> Sửa thông tin &amp; Lời .LRC
                            </button>

                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                onTogglePrivacy(track.id);
                              }}
                              className="w-full px-3 py-2 rounded-md hover:bg-[var(--canvas-hover)] text-[var(--ink)] flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                            >
                              {track.isPublic ? <Lock className="w-3.5 h-3.5 text-[var(--ink-muted)]" /> : <Globe className="w-3.5 h-3.5 text-emerald-400" />}
                              <span>{track.isPublic ? 'Chuyển sang Đang ẩn' : 'Mở Công khai'}</span>
                            </button>

                            {!track.isPublic && track.status !== 'REMOVED' && track.demoToken && onCopyDemoLink && (
                              <button
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onCopyDemoLink(`${window.location.origin}/track/${track.id}?demo=${track.demoToken}`);
                                }}
                                className="w-full px-3 py-2 rounded-md bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                              >
                                <Link2 className="w-3.5 h-3.5" /> Sao chép link Demo riêng tư
                              </button>
                            )}

                            <button
                              disabled={!isUnlimited}
                              onClick={() => {
                                setOpenMenuId(null);
                                if (isUnlimited) onPinTrack(track.id);
                              }}
                              className={`w-full px-3 py-2 rounded-md flex items-center gap-2.5 font-medium transition-colors ${
                                isUnlimited ? 'hover:bg-[var(--canvas-hover)] text-[var(--ink)] cursor-pointer' : 'text-[var(--ink-subtle)] cursor-not-allowed'
                              }`}
                            >
                              <Pin className="w-3.5 h-3.5 text-[#FF6B4A]" />
                              <span>{isPinned ? 'Bỏ ghim Spotlight' : 'Ghim Spotlight (Pro)'}</span>
                            </button>

                            {isUnlimited && onOpenProTools && (
                              <button
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onOpenProTools(track);
                                }}
                                className="w-full px-3 py-2 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] hover:bg-[#FF5733]/25 flex items-center gap-2.5 font-semibold transition-colors cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" /> Mở Công cụ Artist Pro
                              </button>
                            )}

                            {isUnlimited && (
                              <button
                                onClick={() => {
                                  setOpenMenuId(null);
                                  navigate(`/studio/tracks/${track.id}/insights`);
                                }}
                                className="w-full px-3 py-2 rounded-md hover:bg-[var(--canvas-hover)] text-[var(--ink)] flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                              >
                                <BarChart3 className="w-3.5 h-3.5 text-[#FF6B4A]" /> Thống kê chi tiết bài hát
                              </button>
                            )}

                            <div className="my-1 border-t border-[var(--border-hairline)]" />

                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                if (window.confirm(`Xóa vĩnh viễn "${track.title}"?`)) {
                                  onDeleteTrack(track.id);
                                }
                              }}
                              className="w-full px-3 py-2 rounded-md text-rose-400 hover:bg-rose-500/15 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Xóa tác phẩm
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        page={tracksPager.page}
        totalItems={tracksPager.totalItems}
        pageSize={tracksPager.pageSize}
        onPageChange={tracksPager.setPage}
      />
    </div>
  );
};
