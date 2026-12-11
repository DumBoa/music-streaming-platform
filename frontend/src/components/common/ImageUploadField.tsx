import React, { useId, useState } from 'react';
import { Image as ImageIcon, Link2, Loader2, Trash2, Upload } from 'lucide-react';
import { fileApi } from '../../api/fileApi';
import { getErrorMessage } from '../../api/axiosClient';

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: 'images' | 'covers' | 'general';
  shape?: 'square' | 'circle' | 'banner';
  placeholder?: string;
  fallbackText?: string;
  helperText?: string;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  folder = 'images',
  shape = 'square',
  placeholder = 'https://...',
  fallbackText = 'S',
  helperText = 'Hỗ trợ JPG, PNG, WebP (tối đa 10MB)',
}) => {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setError(null);
    if (!ACCEPTED_TYPES.includes(file.type.toLowerCase())) {
      setError('Chỉ hỗ trợ định dạng ảnh JPG, PNG hoặc WebP.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('Ảnh vượt quá giới hạn 10MB.');
      return;
    }

    setUploading(true);
    try {
      const res = await fileApi.upload(file, folder);
      onChange(res.url);
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tải ảnh lên máy chủ.'));
    } finally {
      setUploading(false);
    }
  };

  const previewCls =
    shape === 'circle'
      ? 'w-16 h-16 rounded-full'
      : shape === 'banner'
      ? 'w-full sm:w-44 h-20 rounded-md'
      : 'w-16 h-16 rounded-md';

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-medium text-[var(--ink-muted)]">{label}</label>
          <button
            type="button"
            onClick={() => setShowUrlInput((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-subtle)] hover:text-[#FF6B4A] transition-colors cursor-pointer"
          >
            <Link2 className="w-3 h-3" />
            <span>{showUrlInput ? 'Ẩn ô URL' : 'Dùng URL ngoài'}</span>
          </button>
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const dropped = e.dataTransfer.files?.[0] || null;
          void handleFile(dropped);
        }}
        className={`rounded-md border border-dashed p-3 flex flex-col sm:flex-row sm:items-center gap-3.5 transition-colors ${
          dragOver
            ? 'border-[#FF5733] bg-[#FF5733]/10'
            : 'border-[var(--border-ink)] bg-[var(--canvas-surface)]'
        }`}
      >
        {/* Preview */}
        <div
          className={`${previewCls} border border-[var(--border-hairline)] bg-[var(--canvas-subtle)] overflow-hidden flex-shrink-0 flex items-center justify-center relative`}
        >
          {value ? (
            <img src={value} alt={label || 'preview'} className="w-full h-full object-cover" />
          ) : (
            <div className="flex flex-col items-center justify-center text-[var(--ink-subtle)]">
              {shape === 'circle' ? (
                <span className="font-display font-bold text-lg text-[#FF6B4A]">
                  {fallbackText.slice(0, 1).toUpperCase()}
                </span>
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0] || null);
                e.target.value = '';
              }}
            />
            <label
              htmlFor={inputId}
              className={`streaming-btn-secondary px-3 py-1.5 text-xs cursor-pointer ${
                uploading ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF5733]" />
                  <span>Đang tải lên...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5 text-[#FF5733]" />
                  <span>Chọn ảnh từ máy</span>
                </>
              )}
            </label>

            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="px-2.5 py-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                title="Xóa ảnh hiện tại"
              >
                <Trash2 className="w-3 h-3" />
                <span>Xóa</span>
              </button>
            )}
          </div>

          <p className="text-[11px] text-[var(--ink-subtle)]">
            Kéo thả ảnh vào khung hoặc bấm chọn từ thiết bị · {helperText}
          </p>
        </div>
      </div>

      {showUrlInput && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-md bg-[var(--canvas-surface)] border border-[var(--border-ink)] px-3.5 py-2 text-xs font-mono text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors"
        />
      )}

      {error && (
        <p className="text-xs font-medium text-rose-400">{error}</p>
      )}
    </div>
  );
};
