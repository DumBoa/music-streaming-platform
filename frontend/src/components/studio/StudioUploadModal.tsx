import React, { useEffect, useState } from 'react';
import {
  X,
  Upload,
  Music,
  Check,
  Lock,
  Globe,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Disc3
} from 'lucide-react';
import { fileApi } from '../../api/fileApi';
import { studioApi } from '../../api/studioApi';
import { ImageUploadField } from '../common/ImageUploadField';
import { getErrorMessage } from '../../api/axiosClient';
import type { ApiAlbum, ApiCategory } from '../../api/musicApi';

interface StudioUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTrackUploaded: (created?: import('../../api/musicApi').ApiTrack) => void;
  categories: ApiCategory[];
  albums: ApiAlbum[];
  isUnlimited?: boolean;
}

const STEPS = [
  { id: 1, label: '1. File Audio' },
  { id: 2, label: '2. Thông tin' },
  { id: 3, label: '3. Bìa & Tùy chọn' },
  { id: 4, label: '4. Xem lại & Đăng' },
];

const DEFAULT_LYRICS =
  '[00:00.00] ♪ Giai điệu mở đầu...\n[00:08.00] Lời bài hát đồng bộ theo thời gian thực';
const DEFAULT_COVER_URL =
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop';

export const StudioUploadModal: React.FC<StudioUploadModalProps> = ({
  isOpen,
  onClose,
  onTrackUploaded,
  categories,
  albums,
  isUnlimited = false,
}) => {
  const genres = categories.filter((c) => c.type === 'GENRE');
  const moods = categories.filter((c) => c.type === 'MOOD');

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [genreId, setGenreId] = useState<string>('');
  const [moodId, setMoodId] = useState<string>('');
  const [albumId, setAlbumId] = useState<string>('');
  const [uploadType, setUploadType] = useState<'ORIGINAL' | 'REMIX' | 'MIXSET' | 'COVER' | 'BEAT' | 'PODCAST'>('ORIGINAL');
  const [formatLabel, setFormatLabel] = useState('FLAC 24-bit / 96kHz');
  const [credits, setCredits] = useState('');
  const [lyricsText, setLyricsText] = useState(DEFAULT_LYRICS);
  const [isPublic, setIsPublic] = useState(true);
  const [allowDownload, setAllowDownload] = useState(false);
  const [masteringPreset, setMasteringPreset] = useState('NONE');
  const [scheduledPublishAt, setScheduledPublishAt] = useState('');
  const [quietMode, setQuietMode] = useState(false);
  const [isGoPlusOnly, setIsGoPlusOnly] = useState(false);

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [coverUrlInput, setCoverUrlInput] = useState(DEFAULT_COVER_URL);
  const [durationSec, setDurationSec] = useState(180);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, [audioPreviewUrl]);

  if (!isOpen) return null;

  const resetForm = () => {
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
    }
    setStep(1);
    setTitle('');
    setGenreId('');
    setMoodId('');
    setAlbumId('');
    setUploadType('ORIGINAL');
    setFormatLabel('FLAC 24-bit / 96kHz');
    setCredits('');
    setLyricsText(DEFAULT_LYRICS);
    setIsPublic(true);
    setAllowDownload(false);
    setMasteringPreset('NONE');
    setScheduledPublishAt('');
    setQuietMode(false);
    setIsGoPlusOnly(false);
    setAudioFile(null);
    setAudioPreviewUrl(null);
    setCoverUrlInput(DEFAULT_COVER_URL);
    setDurationSec(180);
    setError(null);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const handleAudioChange = (file: File | null) => {
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
    }
    setAudioFile(file);
    if (!file) {
      setAudioPreviewUrl(null);
      return;
    }
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    const objUrl = URL.createObjectURL(file);
    setAudioPreviewUrl(objUrl);
    const audio = new Audio(objUrl);
    audio.addEventListener('loadedmetadata', () => {
      if (!isNaN(audio.duration) && audio.duration > 0) {
        setDurationSec(Math.round(audio.duration));
      }
    });
  };

  const handleLrcFile = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setLyricsText(ev.target.result);
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) {
      setError('Vui lòng nhập tên bài hát ở Bước 2.');
      setStep(2);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      let audioUrl = 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg';
      if (audioFile) {
        const uploadedAudio = await fileApi.upload(audioFile, 'audio');
        audioUrl = uploadedAudio.url;
      }

      const finalCover = coverUrlInput.trim() || DEFAULT_COVER_URL;

      let scheduledIso: string | null = null;
      if (isUnlimited && scheduledPublishAt) {
        const parsedDate = new Date(scheduledPublishAt);
        if (!isNaN(parsedDate.getTime())) {
          scheduledIso = parsedDate.toISOString();
        }
      }

      const created = await studioApi.createTrack({
        title: title.trim(),
        audioUrl,
        coverUrl: finalCover,
        duration: durationSec,
        genreId: genreId ? Number(genreId) : genres[0]?.id || null,
        moodId: moodId ? Number(moodId) : moods[0]?.id || null,
        albumId: albumId ? Number(albumId) : null,
        formatLabel,
        credits: credits.trim(),
        lyricsText,
        isPublic,
        allowDownload,
        uploadType,
        ...(isUnlimited
          ? {
              masteringPreset,
              quietMode,
              isGoPlusOnly,
              scheduledPublishAt: scheduledIso,
            }
          : {}),
      });

      resetForm();
      onTrackUploaded(created);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedGenreLabel =
    genres.find((g) => String(g.id) === genreId)?.vietnameseName || genres[0]?.vietnameseName || 'Independent';
  const activeCover = coverUrlInput;

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-md bg-[var(--canvas-surface)] text-[var(--ink)] border border-[var(--border-ink)] text-xs sm:text-sm placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div
        className="flex-1"
        onClick={handleClose}
        aria-hidden="true"
      />
      <aside className="relative w-full sm:w-[82vw] md:w-[50vw] lg:w-[44vw] max-w-[680px] h-full bg-[var(--canvas)] text-[var(--ink)] border-l border-[var(--border-hairline)] shadow-2xl flex flex-col animate-drawer-in">
        {/* Drawer Header */}
        <div className="bg-[var(--canvas-surface)] border-b border-[var(--border-hairline)] px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#FF5733] text-white shadow-md shadow-[#FF5733]/20 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[var(--ink)] tracking-tight">
                Đăng tải tác phẩm mới
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Slide-over Wizard · Danh sách bài hát vẫn hiển thị bên trái
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="bg-[var(--canvas-surface)]/70 border-b border-[var(--border-hairline)] px-6 py-3 grid grid-cols-4 gap-2 text-[11px] font-medium flex-shrink-0">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`py-1.5 px-2.5 rounded-md text-center truncate cursor-pointer transition-all border ${
                step === s.id
                  ? 'bg-[#FF5733] text-white border-[#FF5733] shadow-sm shadow-[#FF5733]/25'
                  : step > s.id
                  ? 'bg-[#FF5733]/15 text-[#FF6B4A] border-[#FF5733]/30'
                  : 'bg-[var(--canvas-card)] text-[var(--ink-muted)] border-[var(--border-hairline)] hover:text-[var(--ink)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {error && (
            <div className="p-3.5 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 font-medium">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="rounded-lg border border-dashed border-[#FF5733]/40 bg-[#FF5733]/5 p-7 text-center space-y-3">
                <div className="w-12 h-12 rounded-lg bg-[#FF5733]/15 text-[#FF6B4A] flex items-center justify-center mx-auto">
                  <Music className="w-6 h-6" />
                </div>
                <div className="font-display font-semibold text-sm text-[var(--ink)]">
                  {audioFile
                    ? `Đã chọn: ${audioFile.name} (${durationSec}s)`
                    : 'Chọn file âm thanh (MP3, WAV, OGG, FLAC) hoặc bỏ trống để dùng mẫu'}
                </div>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  id="audio-upload-input"
                  onChange={(e) => handleAudioChange(e.target.files?.[0] || null)}
                />
                <label
                  htmlFor="audio-upload-input"
                  className="streaming-btn inline-flex px-5 py-2 text-xs cursor-pointer"
                >
                  Chọn file Audio từ máy
                </label>
              </div>

              {audioFile && audioPreviewUrl && (
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--ink)] truncate">
                      Nghe kiểm tra trước khi đăng · {audioFile.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#FF6B4A] flex-shrink-0">
                      {(audioFile.size / (1024 * 1024)).toFixed(2)} MB · {Math.floor(durationSec / 60)}:{String(durationSec % 60).padStart(2, '0')}
                    </span>
                  </div>
                  <audio controls src={audioPreviewUrl} className="w-full h-9" />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="font-medium text-[var(--ink-muted)] block">Loại nội dung (Kiểm duyệt Chromaprint)</label>
                <select
                  value={uploadType}
                  onChange={(e) => setUploadType(e.target.value as typeof uploadType)}
                  className={inputCls}
                >
                  <option value="ORIGINAL">ORIGINAL — Tác phẩm gốc / Sáng tác riêng</option>
                  <option value="REMIX">REMIX / MASHUP — Bản phối lại sáng tạo</option>
                  <option value="MIXSET">MIXSET / DJ SET — Chuỗi nhạc Mixtape</option>
                  <option value="COVER">COVER / ACOUSTIC — Bản hát lại</option>
                  <option value="BEAT">BEAT / INSTRUMENTAL — Nhạc nền / Beat</option>
                  <option value="PODCAST">PODCAST / RADIO — Talkshow / Podcast</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-[var(--ink-muted)] block">Định dạng Master</label>
                <input
                  type="text"
                  value={formatLabel}
                  onChange={(e) => setFormatLabel(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="font-medium text-[var(--ink-muted)] block">Tên bài hát *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Đêm Hà Nội Analog"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-medium text-[var(--ink-muted)] block">Thể loại (Genre)</label>
                  <select
                    value={genreId}
                    onChange={(e) => setGenreId(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">-- Mặc định --</option>
                    {genres.map((g) => (
                      <option key={g.id} value={g.id}>{g.vietnameseName}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-medium text-[var(--ink-muted)] block">Tâm trạng (Mood)</label>
                  <select
                    value={moodId}
                    onChange={(e) => setMoodId(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">-- Mặc định --</option>
                    {moods.map((m) => (
                      <option key={m.id} value={m.id}>{m.vietnameseName}</option>
                    ))}
                  </select>
                </div>
              </div>

              {isUnlimited && (
                <div className="space-y-1.5">
                  <label className="font-medium text-[var(--ink-muted)] block">Gắn vào Album / EP</label>
                  <select
                    value={albumId}
                    onChange={(e) => setAlbumId(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">-- Phát hành Single --</option>
                    {albums.map((a) => (
                      <option key={a.id} value={a.id}>{a.title} ({a.albumType})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-medium text-[var(--ink-muted)]">Lời bài hát đồng bộ (.LRC)</label>
                  <label htmlFor="lrc-upload-input" className="text-[#FF6B4A] hover:text-[#FF8566] font-medium cursor-pointer">
                    Nhập từ file .lrc
                  </label>
                  <input
                    id="lrc-upload-input"
                    type="file"
                    accept=".lrc,.txt"
                    className="hidden"
                    onChange={(e) => handleLrcFile(e.target.files?.[0] || null)}
                  />
                </div>
                <textarea
                  rows={5}
                  value={lyricsText}
                  onChange={(e) => setLyricsText(e.target.value)}
                  placeholder="[00:05.00] Câu hát..."
                  className={`${inputCls} font-mono text-xs`}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <ImageUploadField
                label="Ảnh bìa tác phẩm"
                value={coverUrlInput}
                onChange={setCoverUrlInput}
                folder="covers"
                shape="square"
                helperText="Kéo thả ảnh từ máy hoặc dán URL ảnh bìa vuông (JPG, PNG, WebP)"
              />

              <div className="space-y-1.5">
                <label className="font-medium text-[var(--ink-muted)] block">Thông tin Credit (Sáng tác / Hòa âm / Mastering)</label>
                <input
                  type="text"
                  value={credits}
                  onChange={(e) => setCredits(e.target.value)}
                  placeholder="VD: Sáng tác: An Vũ · Mastering: Sonora Lab"
                  className={inputCls}
                />
              </div>

              <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] space-y-3 font-medium">
                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={isPublic} onChange={() => setIsPublic(true)} className="accent-[#FF5733]" />
                    <Globe className="w-4 h-4 text-emerald-400" />
                    <span>Công khai (Public)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={!isPublic} onChange={() => setIsPublic(false)} className="accent-[#FF5733]" />
                    <Lock className="w-4 h-4 text-[var(--ink-subtle)]" />
                    <span>Tạm ẩn (Demo riêng tư)</span>
                  </label>
                </div>
                <label className="flex items-center gap-2 cursor-pointer text-[var(--ink)] pt-2.5 border-t border-[var(--border-hairline)]">
                  <input
                    type="checkbox"
                    checked={allowDownload}
                    onChange={(e) => setAllowDownload(e.target.checked)}
                    className="accent-[#FF5733] w-4 h-4"
                  />
                  <span>Cho phép tải xuống miễn phí (Free Download)</span>
                </label>
              </div>

              {isUnlimited && (
                <div className="p-4 rounded-lg border border-[#FF5733]/30 bg-[#FF5733]/10 space-y-3.5">
                  <div className="font-semibold text-[#FF6B4A] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Tùy chọn nâng cao Artist Pro
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-medium text-[11px] text-[var(--ink-muted)] block">Lên lịch phát hành</label>
                      <input
                        type="datetime-local"
                        value={scheduledPublishAt}
                        onChange={(e) => setScheduledPublishAt(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-medium text-[11px] text-[var(--ink-muted)] block">AI Mastering DSP</label>
                      <select
                        value={masteringPreset}
                        onChange={(e) => setMasteringPreset(e.target.value)}
                        className={inputCls}
                      >
                        <option value="NONE">Mặc định (None)</option>
                        <option value="WARM_ANALOG">Warm Analog Tape</option>
                        <option value="CLUB_PUNCH">Club Punch</option>
                        <option value="VOCAL_CLARITY">Vocal Clarity</option>
                        <option value="LOSSLESS_WIDE">Lossless Wide Studio</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-5 pt-1 font-medium">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={quietMode} onChange={(e) => setQuietMode(e.target.checked)} className="accent-[#FF5733]" />
                      <span>Quiet Mode</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={isGoPlusOnly} onChange={(e) => setIsGoPlusOnly(e.target.checked)} className="accent-[#FF5733]" />
                      <span>Độc quyền Go+</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="text-xs font-medium text-[var(--ink-muted)]">
                Xem trước thẻ tác phẩm theo thời gian thực (Live Preview)
              </div>
              <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-4 flex items-center gap-4">
                <img
                  src={activeCover}
                  alt="Preview"
                  className="w-20 h-20 rounded-md object-cover border border-[var(--border-hairline)] flex-shrink-0 bg-black"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 text-[10px] font-semibold">{uploadType}</span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--canvas-subtle)] text-[var(--ink-muted)] text-[10px] font-medium">{selectedGenreLabel}</span>
                    {allowDownload && <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-medium">Free DL</span>}
                  </div>
                  <h4 className="font-display font-bold text-lg text-[var(--ink)] truncate">
                    {title.trim() || 'Chưa đặt tên bài hát'}
                  </h4>
                  <p className="text-xs text-[var(--ink-muted)] truncate">
                    {credits.trim() || 'Chưa nhập credits'} · <span className="font-mono tabular-nums">{durationSec}s</span> · {formatLabel}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">File âm thanh:</span>
                  <strong className="text-[var(--ink)]">{audioFile ? audioFile.name : 'Audio mẫu hệ thống'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">Trạng thái:</span>
                  <strong className="text-[var(--ink)]">{scheduledPublishAt ? `Hẹn giờ: ${scheduledPublishAt}` : isPublic ? 'Công khai ngay' : 'Tạm ẩn (Demo)'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">AI Mastering:</span>
                  <strong className="font-mono text-[#FF6B4A]">{masteringPreset}</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="bg-[var(--canvas-surface)] border-t border-[var(--border-hairline)] px-6 py-4 flex items-center justify-between gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={() => (step > 1 ? setStep(step - 1) : handleClose())}
            className="streaming-btn-secondary px-4 py-2 text-xs flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{step > 1 ? 'Quay lại' : 'Đóng'}</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="streaming-btn px-5 py-2 text-xs flex items-center gap-1 cursor-pointer"
            >
              <span>Tiếp theo</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleSubmit()}
              className="streaming-btn px-5 py-2 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? <Disc3 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>{isSubmitting ? 'Đang tải lên...' : 'Đăng tải & Phát hành'}</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};
