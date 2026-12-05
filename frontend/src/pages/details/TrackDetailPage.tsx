import React, { useEffect, useState } from 'react';
import { useParams, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Play,
  Pause,
  Heart,
  Share2,
  Flag,
  ListPlus,
  ArrowLeft,
  MessageSquare,
  Trash2,
  Send,
  Mic2,
  FolderPlus,
  Repeat2,
  Download,
  Clock,
  Link2,
  Crown,
  VolumeX,
  WifiOff
} from 'lucide-react';
import { AddToPlaylistModal } from '../../components/player/AddToPlaylistModal';
import { Pagination, usePagination } from '../../components/common/Pagination';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useAuthStore, hasGoPlus } from '../../store/useAuthStore';
import { getErrorMessage } from '../../api/axiosClient';
import { musicApi, type ApiComment, type ApiTrack } from '../../api/musicApi';
import { formatTime, toSong } from '../../utils/musicMapper';

export const TrackDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const demoToken = searchParams.get('demo') || undefined;
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const {
    currentSong,
    isPlaying,
    currentTime,
    seekTo,
    playSong,
    togglePlay,
    likedSongIds,
    toggleLikeSong,
    toggleLyrics,
    addToQueue
  } = usePlayerStore();

  const [track, setTrack] = useState<ApiTrack | null>(null);
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [attachTimestamp, setAttachTimestamp] = useState(false);
  const [isReposted, setIsReposted] = useState(false);
  const [isOfflineSaved, setIsOfflineSaved] = useState(false);
  const [repostsCount, setRepostsCount] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Vi phạm quyền sở hữu trí tuệ / Tác quyền');
  const [reportEvidence, setReportEvidence] = useState('');
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const commentsPager = usePagination(comments, 8, id);

  useEffect(() => {
    const trackId = Number(id);
    if (!trackId) return;
    setLoading(true);
    Promise.all([musicApi.getTrack(trackId, demoToken), musicApi.getComments(trackId)])
      .then(([t, c]) => {
        setTrack(t);
        setRepostsCount(t.repostsCount || 0);
        setComments(c);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    if (isAuthenticated) {
      musicApi
        .getLibrary()
        .then((lib) => {
          setIsReposted(!!lib.repostedTrackIds?.includes(trackId));
          setIsOfflineSaved(!!lib.offlineTrackIds?.includes(trackId));
        })
        .catch(() => {});
    }
  }, [id, demoToken, isAuthenticated]);

  if (loading) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-16 font-sans-ui text-sm text-[var(--ink-muted)] text-center">
        Đang tải thông tin tác phẩm...
      </div>
    );
  }

  if (!track) {
    return (
      <div className="max-w-[1240px] mx-auto px-6 py-16 text-center space-y-4">
        <p className="font-sans-ui text-sm text-[var(--ink-muted)]">Không tìm thấy bài hát.</p>
        <button onClick={() => navigate('/')} className="streaming-btn px-5 py-2.5 text-sm cursor-pointer">
          Về trang chủ
        </button>
      </div>
    );
  }

  const song = toSong(track);
  const isThisPlaying = isPlaying && currentSong?.id === song.id;
  const isLiked = likedSongIds.includes(song.id);
  const isOwner = !!(user && track.artistId === user.id);
  const userHasGoPlus = hasGoPlus(user);

  const handleDownloadTrack = async () => {
    if (!song.audioUrl || downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(song.audioUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const cleanTitle = song.title.replace(/[\\/:*?"<>|]/g, '_').trim() || 'track';
      const pathLower = song.audioUrl.split('?')[0].toLowerCase();
      const extMatch = pathLower.match(/\.(mp3|wav|ogg|flac|m4a)$/);
      const ext = extMatch ? extMatch[1] : 'mp3';

      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = `${cleanTitle}.${ext}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      setToast(`Đang tải xuống "${song.title}"...`);
      setTimeout(() => setToast(null), 2400);
    } catch {
      window.open(song.audioUrl, '_blank', 'noopener,noreferrer');
      setToast('Nguồn file chặn CORS tải trực tiếp — đã mở file ở tab mới.');
      setTimeout(() => setToast(null), 3000);
    } finally {
      setDownloading(false);
    }
  };

  const handleToggleOffline = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!userHasGoPlus) {
      navigate('/subscription');
      return;
    }
    try {
      const res = await musicApi.toggleOffline(track.id);
      setIsOfflineSaved(res.offlineSaved);
      if (res.offlineSaved && typeof window !== 'undefined' && 'caches' in window && song.audioUrl) {
        caches.open('sonora-offline-v1').then((cache) => cache.add(song.audioUrl).catch(() => {})).catch(() => {});
      }
      setToast(res.offlineSaved ? 'Đã lưu bài hát vào kho Offline Listening!' : 'Đã gỡ khỏi kho Offline.');
      setTimeout(() => setToast(null), 2600);
    } catch (err) {
      setToast(getErrorMessage(err));
    }
  };

  const handleToggleRepost = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await musicApi.toggleRepost(track.id);
      setIsReposted(res.reposted);
      setRepostsCount(res.repostsCount);
      setToast(res.reposted ? 'Đã Repost bài hát lên hồ sơ của bạn!' : 'Đã hủy Repost.');
      setTimeout(() => setToast(null), 2400);
    } catch (err) {
      setToast(getErrorMessage(err));
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!newComment.trim()) return;
    try {
      const atSec = attachTimestamp && currentSong?.id === song.id ? currentTime : undefined;
      const created = await musicApi.addComment(track.id, newComment.trim(), atSec);
      setComments([created, ...comments]);
      setNewComment('');
    } catch (err) {
      setToast(getErrorMessage(err));
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      await musicApi.deleteComment(commentId);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err) {
      setToast(getErrorMessage(err));
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await musicApi.submitReport({
        trackId: track.id,
        reason: reportReason,
        evidenceNote: reportEvidence,
      });
      setShowReportModal(false);
      setReportEvidence('');
      setToast('Đơn báo cáo đã được gửi tới Ban quản trị Admin!');
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setToast(getErrorMessage(err));
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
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

      {/* Ambient Main Track Hero Header */}
      <div className="relative overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-6 sm:p-8 shadow-xl">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={song.coverUrl}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover scale-110 blur-3xl opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--canvas-card)] via-[var(--canvas-card)]/75 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
          <div className="w-48 sm:w-56 h-48 sm:h-56 rounded-lg border border-[var(--border-hairline)] shadow-2xl flex-shrink-0 overflow-hidden bg-[var(--canvas-subtle)] group">
            <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover neo-img-zoom" />
          </div>

          <div className="space-y-3 flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="inline-flex items-center rounded-md px-3 py-1 text-[11px] font-mono tabular-nums bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border border-[var(--border-hairline)]">
                {song.catalogCode || `SNR-${song.id}`}
              </span>
              <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30">
                {song.genre}
              </span>
              <span className="inline-flex items-center rounded-md px-3 py-1 text-[11px] font-mono bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border border-[var(--border-hairline)]">
                {song.formatLabel || '24-bit / 96kHz'}
              </span>
              {track.isGoPlusOnly && (
                <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  Go+ Full Catalog
                </span>
              )}
              {track.isPromoted && (
                <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-[#FF5733]/20 text-[#FF8566] border border-[#FF5733]/40">
                  Promoted
                </span>
              )}
              {track.masteringPreset && track.masteringPreset !== 'NONE' && (
                <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-sky-500/15 text-sky-400 border border-sky-500/30">
                  AI Master: {track.masteringPreset}
                </span>
              )}
              {track.isrcCode && (
                <span className="inline-flex items-center rounded-md px-3 py-1 text-[11px] font-mono bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                  ISRC: {track.isrcCode}
                </span>
              )}
              {track.quietMode && (
                <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border border-[var(--border-ink)]">
                  Quiet Mode
                </span>
              )}
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[var(--ink)] tracking-tight leading-tight">
              {song.title}
            </h1>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-sm font-sans-ui text-[var(--ink-muted)]">
              <NavLink
                to={`/artist/${song.artistId}`}
                className="font-semibold text-[var(--ink)] hover:text-[#FF6B4A] transition-colors"
              >
                {song.artist}
              </NavLink>
              <span>·</span>
              {song.albumId > 0 ? (
                <NavLink to={`/album/${song.albumId}`} className="hover:text-[#FF6B4A] transition-colors text-[var(--ink)]">
                  {song.album} (<span className="font-mono tabular-nums">{song.releaseYear}</span>)
                </NavLink>
              ) : (
                <span>
                  Single (<span className="font-mono tabular-nums">{song.releaseYear}</span>)
                </span>
              )}
              <span>·</span>
              <span className="font-mono tabular-nums font-medium text-[var(--ink)]">
                {formatTime(song.duration)}
              </span>
              <span>·</span>
              {track.quietMode && !isOwner ? (
                <span className="italic text-[var(--ink-subtle)]">Số liệu ẩn (Quiet Mode)</span>
              ) : (
                <span>
                  <span className="font-mono tabular-nums">{song.plays.toLocaleString()}</span> lượt nghe
                </span>
              )}
            </div>

            {track.credits && (
              <p className="text-xs font-sans-ui text-[var(--ink-subtle)]">Credits: {track.credits}</p>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              {track.isGoPlusOnly && !userHasGoPlus && !isOwner ? (
                <button
                  onClick={() => navigate('/subscription')}
                  className="streaming-btn px-6 py-2.5 text-sm cursor-pointer"
                >
                  <Crown className="w-4 h-4" />
                  <span>Nâng cấp Go+ để nghe trọn vẹn</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (currentSong?.id === song.id) togglePlay();
                    else playSong(song);
                  }}
                  className="streaming-btn px-6 py-2.5 text-sm cursor-pointer"
                >
                  {isThisPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      <span>Tạm dừng</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                      <span>Lắng nghe tác phẩm</span>
                    </>
                  )}
                </button>
              )}

              <button
                onClick={handleToggleOffline}
                className={`rounded-md px-4 py-2.5 text-xs font-medium border flex items-center gap-1.5 transition-all cursor-pointer ${
                  isOfflineSaved
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                    : 'streaming-btn-secondary'
                }`}
                title={userHasGoPlus ? 'Lưu để nghe ngoại tuyến (Offline Listening)' : 'Nâng cấp Go+ để nghe ngoại tuyến'}
              >
                <WifiOff className="w-4 h-4" />
                <span>{isOfflineSaved ? 'Đã lưu Offline ✓' : 'Lưu Offline (Go+)'}</span>
              </button>

              <button
                onClick={() => toggleLikeSong(song.id)}
                className={`rounded-md p-2.5 border transition-all cursor-pointer ${
                  isLiked
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/35 hover:bg-rose-500/25'
                    : 'streaming-btn-secondary'
                }`}
                title="Yêu thích"
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </button>

              <button
                onClick={handleToggleRepost}
                className={`rounded-md px-4 py-2.5 text-xs font-medium border flex items-center gap-1.5 transition-all cursor-pointer ${
                  isReposted
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                    : 'streaming-btn-secondary'
                }`}
                title="Repost bài hát"
              >
                <Repeat2 className="w-4 h-4" />
                <span>{repostsCount > 0 ? `Repost (${repostsCount})` : 'Repost'}</span>
              </button>

              {track.allowDownload && song.audioUrl && (
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => void handleDownloadTrack()}
                  className="streaming-btn-secondary px-4 py-2.5 text-xs cursor-pointer disabled:opacity-60"
                  title="Tải xuống miễn phí"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>{downloading ? 'Đang tải...' : 'Tải miễn phí'}</span>
                </button>
              )}

              <button
                onClick={() => addToQueue(song)}
                className="streaming-btn-secondary px-4 py-2.5 text-xs cursor-pointer"
              >
                <ListPlus className="w-4 h-4" />
                <span>Hàng đợi</span>
              </button>

              <button
                onClick={() => setShowPlaylistModal(true)}
                className="streaming-btn-secondary px-4 py-2.5 text-xs cursor-pointer"
              >
                <FolderPlus className="w-4 h-4" />
                <span>+ Playlist</span>
              </button>

              <button
                onClick={() => {
                  if (currentSong?.id !== song.id) playSong(song);
                  toggleLyrics();
                }}
                className="streaming-btn-secondary px-4 py-2.5 text-xs cursor-pointer"
              >
                <Mic2 className="w-4 h-4" />
                <span>Lời bài hát</span>
              </button>

              {track.status === 'HIDDEN' && isOwner && track.demoToken && (
                <button
                  onClick={() => {
                    const demoUrl = `${window.location.origin}/track/${track.id}?demo=${track.demoToken}`;
                    navigator.clipboard?.writeText(demoUrl);
                    setToast('Đã sao chép liên kết Demo riêng tư!');
                    setTimeout(() => setToast(null), 2400);
                  }}
                  className="rounded-md px-4 py-2.5 text-xs font-medium border border-amber-500/30 bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Sao chép link Demo riêng tư"
                >
                  <Link2 className="w-4 h-4" />
                  <span>Link Demo</span>
                </button>
              )}

              <button
                onClick={handleShare}
                className="streaming-btn-secondary p-2.5 relative cursor-pointer"
                title="Sao chép liên kết chia sẻ"
              >
                <Share2 className="w-4 h-4" />
                {copyFeedback && (
                  <span className="absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[#FF5733] text-white text-[11px] font-medium whitespace-nowrap shadow-lg">
                    Đã sao chép!
                  </span>
                )}
              </button>

              <button
                onClick={() => setShowReportModal(true)}
                className="rounded-md p-2.5 border border-[var(--border-ink)] bg-[var(--canvas-subtle)] text-[var(--ink-muted)] hover:bg-rose-500/15 hover:text-rose-400 hover:border-rose-500/35 transition-colors cursor-pointer"
                title="Báo cáo vi phạm"
              >
                <Flag className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lyrics & Comments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-[var(--border-hairline)] pb-3">
            <MessageSquare className="w-5 h-5 text-[#FF6B4A]" />
            <h2 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
              Bình luận &amp; Cảm nhận{' '}
              <span className="font-mono tabular-nums text-base text-[var(--ink-muted)]">({comments.length})</span>
            </h2>
          </div>

          {track.quietMode && !isOwner ? (
            <div className="rounded-lg p-4 border border-[var(--border-hairline)] bg-[var(--canvas-subtle)] text-[var(--ink-muted)] text-sm flex items-center gap-2.5">
              <VolumeX className="w-4 h-4 text-[#FF6B4A] flex-shrink-0" />
              <span>
                Chủ tác phẩm đang bật <strong className="text-[var(--ink)]">Quiet Mode</strong> — bình luận công khai tạm thời đóng.
              </span>
            </div>
          ) : (
            <form onSubmit={handleAddComment} className="space-y-2.5">
              <div className="flex gap-2.5">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={isAuthenticated ? 'Viết cảm nhận của bạn...' : 'Đăng nhập để viết bình luận...'}
                  className="flex-1 rounded-md bg-[var(--canvas-card)] border border-[var(--border-ink)] px-4 py-2.5 text-sm font-sans-ui text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors"
                />
                <button type="submit" className="streaming-btn px-5 py-2.5 text-sm cursor-pointer">
                  <Send className="w-4 h-4" />
                  <span>Gửi</span>
                </button>
              </div>
              {isAuthenticated && currentSong?.id === song.id && (
                <label className="inline-flex items-center gap-2 text-xs font-sans-ui text-[var(--ink-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={attachTimestamp}
                    onChange={(e) => setAttachTimestamp(e.target.checked)}
                    className="accent-[#FF5733] w-3.5 h-3.5 rounded"
                  />
                  <Clock className="w-3.5 h-3.5 text-[#FF6B4A]" />
                  <span>
                    Gắn mốc thời gian đang phát (
                    <strong className="font-mono tabular-nums text-[#FF6B4A]">@{formatTime(currentTime)}</strong>)
                  </span>
                </label>
              )}
            </form>
          )}

          <div className="space-y-3 pt-1">
            {comments.length === 0 ? (
              <div className="p-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] font-sans-ui text-sm text-[var(--ink-muted)] text-center">
                Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ cảm nhận!
              </div>
            ) : (
              <>
                {commentsPager.pagedItems.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-4 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <img
                        src={c.avatar}
                        alt={c.author}
                        className="w-9 h-9 rounded-full border border-[var(--border-hairline)] object-cover flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-semibold text-sm text-[var(--ink)]">{c.author}</span>
                          {c.atSecond !== undefined && c.atSecond !== null && (
                            <button
                              type="button"
                              onClick={() => {
                                if (currentSong?.id !== song.id) playSong(song);
                                seekTo(c.atSecond!);
                              }}
                              className="rounded-md px-2.5 py-0.5 bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 font-mono tabular-nums text-[11px] font-medium hover:bg-[#FF5733] hover:text-white transition-colors cursor-pointer"
                              title="Tua nhanh tới đoạn nhạc này"
                            >
                              @{formatTime(c.atSecond)}
                            </button>
                          )}
                          <span className="font-mono tabular-nums text-[11px] text-[var(--ink-subtle)]">
                            {new Date(c.createdAt).toLocaleString('vi-VN')}
                          </span>
                        </div>
                        <p className="text-sm text-[var(--ink-muted)] mt-1 leading-relaxed font-sans-ui">
                          {c.content}
                        </p>
                      </div>
                    </div>

                    {c.canDelete && (
                      <button
                        onClick={() => handleDeleteComment(c.id)}
                        className="rounded-md p-1.5 text-[var(--ink-muted)] hover:bg-rose-500/15 hover:text-rose-400 transition-colors cursor-pointer flex-shrink-0"
                        title="Xóa bình luận"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <Pagination
                  page={commentsPager.page}
                  totalItems={commentsPager.totalItems}
                  pageSize={commentsPager.pageSize}
                  onPageChange={commentsPager.setPage}
                />
              </>
            )}
          </div>
        </section>

        {/* Lyrics Card */}
        <section className="lg:col-span-5 space-y-4">
          <div className="border-b border-[var(--border-hairline)] pb-3">
            <h2 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
              Lời bài hát (.LRC)
            </h2>
          </div>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-5 max-h-96 overflow-y-auto space-y-3">
            {track.lyrics && track.lyrics.length > 0 ? (
              track.lyrics.map((line, i) => (
                <div key={i} className="flex gap-3 text-sm">
                  <span className="text-[#FF6B4A] font-mono tabular-nums text-xs font-medium w-12 flex-shrink-0 pt-0.5">
                    [{formatTime(line.time)}]
                  </span>
                  <span className="text-[var(--ink)] font-sans-ui leading-relaxed">{line.text}</span>
                </div>
              ))
            ) : (
              <p className="text-sm font-sans-ui text-[var(--ink-muted)] text-center py-6">
                Tác phẩm chưa có lời đồng bộ.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReport}
            className="glass-panel rounded-lg shadow-2xl max-w-md w-full p-6 space-y-4 animate-modal-pop"
          >
            <h3 className="font-display font-bold text-xl text-[var(--ink)]">
              Báo cáo vi phạm tác phẩm
            </h3>
            <p className="text-xs font-sans-ui text-[var(--ink-muted)]">
              Đơn báo cáo sẽ được gửi tới Trung tâm Kiểm duyệt Admin.
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--ink-muted)] block">
                Lý do báo cáo
              </label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-ink)] px-3.5 py-2.5 text-sm font-sans-ui text-[var(--ink)] focus:outline-none focus:border-[#FF5733] transition-colors"
              >
                <option>Vi phạm quyền sở hữu trí tuệ / Tác quyền</option>
                <option>Nội dung mạo danh nghệ sĩ khác</option>
                <option>Chất lượng âm thanh hỏng / File rác spam</option>
                <option>Lời bài hát chứa nội dung phản cảm</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--ink-muted)] block">
                Dẫn chứng / Ghi chú
              </label>
              <textarea
                value={reportEvidence}
                onChange={(e) => setReportEvidence(e.target.value)}
                placeholder="Link tác phẩm gốc hoặc mô tả chi tiết vi phạm..."
                rows={3}
                className="w-full rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-ink)] p-3.5 text-sm font-sans-ui text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors"
              />
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="streaming-btn-secondary px-4 py-2 text-xs cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="rounded-md px-5 py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold transition-colors shadow-lg shadow-rose-500/25 cursor-pointer"
              >
                Gửi báo cáo
              </button>
            </div>
          </form>
        </div>
      )}

      <AddToPlaylistModal
        song={song}
        isOpen={showPlaylistModal}
        onClose={() => setShowPlaylistModal(false)}
      />
    </div>
  );
};

export default TrackDetailPage;
