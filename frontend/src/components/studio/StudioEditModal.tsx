import React, { useState, useEffect } from 'react';
import { X, Check, Edit3, Globe, Lock } from 'lucide-react';
import { ImageUploadField } from '../common/ImageUploadField';
import type { StudioTrack } from './types';
import type { ApiAlbum, ApiCategory } from '../../api/musicApi';

interface StudioEditModalProps {
  track: StudioTrack | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, payload: Record<string, unknown>) => Promise<void>;
  categories?: ApiCategory[];
  albums?: ApiAlbum[];
  isUnlimited?: boolean;
}

export const StudioEditModal: React.FC<StudioEditModalProps> = ({
  track,
  isOpen,
  onClose,
  onSave,
  categories = [],
  albums = [],
  isUnlimited = true,
}) => {
  const genres = categories.filter((c) => c.type === 'GENRE');
  const [title, setTitle] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [genreId, setGenreId] = useState('');
  const [albumId, setAlbumId] = useState('');
  const [credits, setCredits] = useState('');
  const [lyricsText, setLyricsText] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [allowDownload, setAllowDownload] = useState(false);
  const [quietMode, setQuietMode] = useState(false);
  const [scheduledPublishAt, setScheduledPublishAt] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (track) {
      setTitle(track.title);
      setCoverUrl(track.coverUrl || '');
      setGenreId(track.genreId ? String(track.genreId) : '');
      setAlbumId(track.albumId ? String(track.albumId) : '');
      setCredits(track.credits || '');
      setLyricsText(track.lyricsText || '');
      setIsPublic(track.isPublic);
      setAllowDownload(!!track.allowDownload);
      setQuietMode(!!track.quietMode);
      setScheduledPublishAt(track.scheduledPublishAt ? track.scheduledPublishAt.slice(0, 16) : '');
    }
  }, [track]);

  if (!isOpen || !track) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(track.id, {
        title: title.trim(),
        coverUrl: coverUrl.trim(),
        genreId: genreId ? Number(genreId) : null,
        albumId: isUnlimited && albumId ? Number(albumId) : null,
        credits,
        lyricsText,
        isPublic,
        allowDownload,
        ...(isUnlimited ? { quietMode, scheduledPublishAt: scheduledPublishAt || null } : {}),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-md bg-[var(--canvas-surface)] text-[var(--ink)] border border-[var(--border-ink)] text-xs sm:text-sm placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <aside className="relative w-full sm:w-[80vw] md:w-[46vw] lg:w-[42vw] max-w-[640px] h-full bg-[var(--canvas)] text-[var(--ink)] border-l border-[var(--border-hairline)] shadow-2xl flex flex-col animate-drawer-in">
        <div className="bg-[var(--canvas-surface)] border-b border-[var(--border-hairline)] px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 flex items-center justify-center">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)] tracking-tight">
                Chỉnh sửa tác phẩm
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">Cập nhật nhanh thông tin &amp; lời đồng bộ .LRC</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          <ImageUploadField
            label="Ảnh bìa tác phẩm"
            value={coverUrl}
            onChange={setCoverUrl}
            folder="covers"
            shape="square"
            placeholder="https://..."
          />

          <div className="space-y-1.5">
            <label className="font-medium text-[var(--ink-muted)] block">Tiêu đề bài hát</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-medium text-[var(--ink-muted)] block">Thể loại</label>
              <select
                value={genreId}
                onChange={(e) => setGenreId(e.target.value)}
                className={inputCls}
              >
                <option value="">-- Giữ nguyên --</option>
                {genres.map((g) => (
                  <option key={g.id} value={g.id}>{g.vietnameseName}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-medium text-[var(--ink-muted)] block">Album / EP {!isUnlimited && '(Pro)'}</label>
              <select
                value={albumId}
                disabled={!isUnlimited}
                onChange={(e) => setAlbumId(e.target.value)}
                className={`${inputCls} disabled:opacity-50`}
              >
                <option value="">-- Single --</option>
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>{a.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-[var(--ink-muted)] block">Credits</label>
            <input
              type="text"
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-[var(--ink-muted)] block">Lời bài hát (.LRC)</label>
            <textarea
              rows={5}
              value={lyricsText}
              onChange={(e) => setLyricsText(e.target.value)}
              placeholder="[00:05.00] ..."
              className={`${inputCls} font-mono text-xs`}
            />
          </div>

          <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] space-y-3">
            <label className="font-medium text-[var(--ink-muted)] block">Chế độ hiển thị &amp; Tải xuống</label>
            <div className="flex flex-wrap items-center justify-between gap-4 font-medium">
              <div className="flex items-center gap-5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={isPublic} onChange={() => setIsPublic(true)} className="accent-[#FF5733]" />
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Public</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={!isPublic} onChange={() => setIsPublic(false)} className="accent-[#FF5733]" />
                  <Lock className="w-3.5 h-3.5 text-[var(--ink-subtle)]" />
                  <span>Private (Demo link)</span>
                </label>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowDownload}
                  onChange={(e) => setAllowDownload(e.target.checked)}
                  className="accent-[#FF5733] w-4 h-4"
                />
                <span>Cho phép tải xuống miễn phí</span>
              </label>
            </div>
            {isUnlimited && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--border-hairline)]">
                <div className="space-y-1">
                  <label className="font-medium text-[11px] text-[var(--ink-muted)] block">Lên lịch phát hành (Pro)</label>
                  <input
                    type="datetime-local"
                    value={scheduledPublishAt}
                    onChange={(e) => setScheduledPublishAt(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-medium self-end pb-2">
                  <input
                    type="checkbox"
                    checked={quietMode}
                    onChange={(e) => setQuietMode(e.target.checked)}
                    className="accent-[#FF5733] w-4 h-4"
                  />
                  <span>Quiet Mode (Ẩn đếm công khai)</span>
                </label>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-hairline)]">
            <button type="button" onClick={onClose} className="streaming-btn-secondary px-4 py-2 text-xs cursor-pointer">
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="streaming-btn px-5 py-2 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Check className="w-4 h-4" />
              <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
};
