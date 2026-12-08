import React, { useEffect, useState } from 'react';
import { Disc3, X, Globe, Lock } from 'lucide-react';
import { ImageUploadField } from '../common/ImageUploadField';
import type { ApiAlbum } from '../../api/musicApi';
import type { StudioTrack } from './types';

interface StudioAlbumEditModalProps {
  album: ApiAlbum | null;
  tracks: StudioTrack[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    albumId: number,
    payload: {
      title: string;
      albumType: string;
      coverUrl: string;
      description: string;
      isPublished: boolean;
      trackIds: number[];
    }
  ) => Promise<void>;
}

export const StudioAlbumEditModal: React.FC<StudioAlbumEditModalProps> = ({
  album,
  tracks,
  isOpen,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [albumType, setAlbumType] = useState('ALBUM');
  const [coverUrl, setCoverUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [selectedTrackIds, setSelectedTrackIds] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!album || !isOpen) return;
    setTitle(album.title || '');
    setAlbumType(album.albumType || 'ALBUM');
    setCoverUrl(album.coverUrl || '');
    setDescription(album.description || '');
    setIsPublished(album.isPublished !== false);

    const attachedIds = new Set<number>();
    (album.tracks || []).forEach((t) => attachedIds.add(t.id));
    tracks.forEach((t) => {
      if (t.albumId === album.id) attachedIds.add(Number(t.id));
    });
    setSelectedTrackIds(Array.from(attachedIds));
  }, [album, tracks, isOpen]);

  if (!isOpen || !album) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave(album.id, {
        title: title.trim(),
        albumType,
        coverUrl: coverUrl.trim(),
        description: description.trim(),
        isPublished,
        trackIds: selectedTrackIds,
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
      <aside className="relative w-full sm:w-[75vw] md:w-[46vw] max-w-[600px] h-full bg-[var(--canvas)] text-[var(--ink)] border-l border-[var(--border-hairline)] shadow-2xl flex flex-col animate-drawer-in">
        {/* Header */}
        <div className="bg-[var(--canvas-surface)] border-b border-[var(--border-hairline)] px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#FF5733] text-white flex items-center justify-center">
              <Disc3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)]">
                Chỉnh sửa Album / EP
              </h3>
              <p className="text-xs text-[var(--ink-muted)] truncate max-w-[260px]">
                {album.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="font-medium text-[var(--ink-muted)] block">Tên Album / EP *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-medium text-[var(--ink-muted)] block">Loại</label>
              <select
                value={albumType}
                onChange={(e) => setAlbumType(e.target.value)}
                className={inputCls}
              >
                <option value="ALBUM">ALBUM</option>
                <option value="EP">EP</option>
                <option value="SINGLE">SINGLE</option>
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Ảnh bìa Album / EP"
            value={coverUrl}
            onChange={setCoverUrl}
            folder="covers"
            shape="square"
            placeholder="https://..."
          />

          <div className="space-y-1.5">
            <label className="font-medium text-[var(--ink-muted)] block">Mô tả Album</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-card)]">
            <div className="flex items-center gap-2.5">
              {isPublished ? (
                <Globe className="w-4 h-4 text-emerald-400" />
              ) : (
                <Lock className="w-4 h-4 text-[var(--ink-muted)]" />
              )}
              <div>
                <p className="font-semibold text-[var(--ink)]">
                  {isPublished ? 'Đang phát hành công khai' : 'Đang ẩn (Nháp)'}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Hiển thị Album này trên trang chủ và hồ sơ nghệ sĩ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPublished(!isPublished)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                isPublished
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)]'
              }`}
            >
              {isPublished ? 'Công khai' : 'Đang ẩn'}
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-medium text-[var(--ink-muted)]">
                Bài hát thuộc Album ({selectedTrackIds.length} đã chọn)
              </label>
            </div>
            <div className="max-h-56 overflow-y-auto rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] divide-y divide-[var(--border-hairline)]">
              {tracks.length === 0 ? (
                <p className="p-4 text-center text-[var(--ink-muted)]">Chưa có bài hát nào để gắn.</p>
              ) : (
                tracks.map((t) => {
                  const tid = Number(t.id);
                  const checked = selectedTrackIds.includes(tid);
                  return (
                    <label
                      key={t.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-[var(--canvas-hover)] cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedTrackIds((prev) =>
                              checked ? prev.filter((x) => x !== tid) : [...prev, tid]
                            )
                          }
                          className="accent-[#FF5733] cursor-pointer"
                        />
                        <img src={t.coverUrl} alt={t.title} className="w-8 h-8 rounded object-cover flex-shrink-0" />
                        <span className="font-medium text-[var(--ink)] truncate">{t.title}</span>
                      </div>
                      <span className="font-mono text-[11px] text-[var(--ink-subtle)] flex-shrink-0">
                        {t.duration}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-hairline)] flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="streaming-btn-secondary px-4 py-2 text-xs cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="streaming-btn px-5 py-2 text-xs cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
};
