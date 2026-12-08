import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Megaphone,
  DollarSign,
  Globe2,
  Sliders,
  Users,
  VolumeX,
  Crown,
  Plus,
  Trash2,
  Check
} from 'lucide-react';
import type { StudioTrack } from './types';
import { studioApi } from '../../api/studioApi';
import { getErrorMessage } from '../../api/axiosClient';

interface StudioTrackProModalProps {
  track: StudioTrack | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (msg: string) => void;
}

const DSP_OPTIONS = ['Spotify', 'Apple Music', 'TikTok', 'YouTube Music', 'Deezer'];
const MASTERING_PRESETS = [
  { id: 'NONE', label: 'Mặc định (Không qua AI Mastering)' },
  { id: 'WARM_ANALOG', label: 'Warm Analog Tape (+Bass, Smooth Highs)' },
  { id: 'CLUB_PUNCH', label: 'Club Punch (Sub Bass & EDM Presence)' },
  { id: 'VOCAL_CLARITY', label: 'Vocal Clarity (Acoustic / Ballad Focus)' },
  { id: 'LOSSLESS_WIDE', label: 'Lossless Wide Studio (Balanced Hi-Res)' },
];

export const StudioTrackProModal: React.FC<StudioTrackProModalProps> = ({
  track,
  isOpen,
  onClose,
  onUpdated,
}) => {
  const [localTrack, setLocalTrack] = useState<StudioTrack | null>(track);
  const [masteringPreset, setMasteringPreset] = useState('NONE');
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [splits, setSplits] = useState<{ name: string; role: string; sharePercent: number }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (track) {
      setLocalTrack(track);
      setMasteringPreset(track.masteringPreset || 'NONE');
      setPlatforms(track.distributionPlatforms || []);
      setSplits(
        track.splitPay && track.splitPay.length > 0
          ? track.splitPay
          : [{ name: track.artist || 'Primary Artist', role: 'Lead Artist', sharePercent: 100 }]
      );
      setError(null);
    }
  }, [track]);

  if (!isOpen || !localTrack) return null;

  const trackId = Number(localTrack.id);

  const runAction = async (fn: () => Promise<import('../../api/musicApi').ApiTrack>, successMsg: string) => {
    setBusy(true);
    setError(null);
    try {
      const updated = await fn();
      setLocalTrack({
        ...localTrack,
        isPromoted: !!updated.isPromoted,
        monetizationEnabled: !!updated.monetizationEnabled,
        masteringPreset: updated.masteringPreset || 'NONE',
        distributionStatus: updated.distributionStatus || 'NONE',
        distributionPlatforms: updated.distributionPlatforms || [],
        isrcCode: updated.isrcCode,
        splitPay: updated.splitPay || [],
        quietMode: !!updated.quietMode,
        isGoPlusOnly: !!updated.isGoPlusOnly,
      });
      onUpdated(successMsg);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const togglePlatform = (p: string) => {
    setPlatforms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  const totalSplit = splits.reduce((sum, s) => sum + Number(s.sharePercent || 0), 0);

  const inputCls =
    'px-3 py-2 rounded-md bg-[var(--canvas-surface)] text-[var(--ink)] border border-[var(--border-ink)] text-xs placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <aside className="relative w-full sm:w-[82vw] md:w-[48vw] lg:w-[44vw] max-w-[660px] h-full bg-[var(--canvas)] text-[var(--ink)] border-l border-[var(--border-hairline)] shadow-2xl overflow-y-auto p-6 space-y-5 text-xs animate-drawer-in">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--canvas-surface)] -mx-6 -mt-6 px-6 py-4 sticky top-0 z-10">
          <div className="min-w-0 pr-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 text-[10px] font-semibold">
              <Sparkles className="w-3 h-3" /> Artist Pro Suite
            </span>
            <h3 className="font-display font-bold text-base text-[var(--ink)] mt-1 truncate max-w-md">
              {localTrack.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 font-medium">
            {error}
          </div>
        )}

        {/* Quick Toggles: Promotion, Monetization, Quiet Mode, Go+ Exclusive */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            disabled={busy}
            onClick={() =>
              runAction(
                () => studioApi.togglePromote(trackId),
                localTrack.isPromoted ? 'Đã tắt Quảng bá bài hát.' : 'Đã bật Track Promotion (Ưu tiên hiển thị Home)!'
              )
            }
            className={`p-3.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
              localTrack.isPromoted
                ? 'bg-[#FF5733]/15 border-[#FF5733]/40 text-[#FF8566]'
                : 'bg-[var(--canvas-card)] border-[var(--border-hairline)] text-[var(--ink)] hover:bg-[var(--canvas-hover)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Megaphone className={`w-4 h-4 ${localTrack.isPromoted ? 'text-[#FF6B4A]' : 'text-[var(--ink-muted)]'}`} />
              <div>
                <div className="font-semibold">Track Promotion</div>
                <div className="text-[11px] opacity-75">Đẩy nổi bật lên Discovery</div>
              </div>
            </div>
            <span className="font-mono text-[11px] font-bold">{localTrack.isPromoted ? 'ON ✓' : 'OFF'}</span>
          </button>

          <button
            disabled={busy}
            onClick={() =>
              runAction(
                () => studioApi.toggleMonetize(trackId),
                localTrack.monetizationEnabled ? 'Đã tắt Kiếm tiền.' : 'Đã bật Unlimited Monetization!'
              )
            }
            className={`p-3.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
              localTrack.monetizationEnabled
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-[var(--canvas-card)] border-[var(--border-hairline)] text-[var(--ink)] hover:bg-[var(--canvas-hover)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <DollarSign className={`w-4 h-4 ${localTrack.monetizationEnabled ? 'text-emerald-400' : 'text-[var(--ink-muted)]'}`} />
              <div>
                <div className="font-semibold">Monetization</div>
                <div className="text-[11px] opacity-75">45₫/lượt nghe + 150₫/repost</div>
              </div>
            </div>
            <span className="font-mono text-[11px] font-bold">{localTrack.monetizationEnabled ? 'BẬT ✓' : 'TẮT'}</span>
          </button>

          <button
            disabled={busy}
            onClick={() =>
              runAction(
                () => studioApi.toggleQuietMode(trackId),
                localTrack.quietMode ? 'Đã tắt Quiet Mode.' : 'Đã bật Quiet Mode (Ẩn số liệu & khóa comment công khai)!'
              )
            }
            className={`p-3.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
              localTrack.quietMode
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-[var(--canvas-card)] border-[var(--border-hairline)] text-[var(--ink)] hover:bg-[var(--canvas-hover)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <VolumeX className={`w-4 h-4 ${localTrack.quietMode ? 'text-sky-400' : 'text-[var(--ink-muted)]'}`} />
              <div>
                <div className="font-semibold">Quiet Mode</div>
                <div className="text-[11px] opacity-75">Ẩn đếm công khai &amp; bình luận</div>
              </div>
            </div>
            <span className="font-mono text-[11px] font-bold">{localTrack.quietMode ? 'BẬT ✓' : 'TẮT'}</span>
          </button>

          <button
            disabled={busy}
            onClick={() =>
              runAction(
                () => studioApi.toggleGoPlusOnly(trackId),
                localTrack.isGoPlusOnly ? 'Đã mở lại cho mọi người.' : 'Đã đặt độc quyền cho gói Sonora Go+ (Full Catalog)!'
              )
            }
            className={`p-3.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
              localTrack.isGoPlusOnly
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-[var(--canvas-card)] border-[var(--border-hairline)] text-[var(--ink)] hover:bg-[var(--canvas-hover)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Crown className={`w-4 h-4 ${localTrack.isGoPlusOnly ? 'text-amber-400' : 'text-[var(--ink-muted)]'}`} />
              <div>
                <div className="font-semibold">Go+ Exclusive</div>
                <div className="text-[11px] opacity-75">Chỉ thành viên Go+ / Pro nghe</div>
              </div>
            </div>
            <span className="font-mono text-[11px] font-bold">{localTrack.isGoPlusOnly ? 'GO+ ONLY' : 'PUBLIC'}</span>
          </button>
        </div>

        {/* AI Mastering */}
        <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#FF6B4A]" /> AI Mastering DSP
            </span>
            <span className="text-[11px] font-mono text-[var(--ink-muted)]">Hiện tại: {localTrack.masteringPreset || 'NONE'}</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={masteringPreset}
              onChange={(e) => setMasteringPreset(e.target.value)}
              className={`flex-1 ${inputCls}`}
            >
              {MASTERING_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              disabled={busy}
              onClick={() =>
                runAction(
                  () => studioApi.applyMastering(trackId, masteringPreset),
                  `Đã áp dụng AI Mastering: ${masteringPreset}`
                )
              }
              className="streaming-btn px-4 py-2 text-xs cursor-pointer disabled:opacity-60"
            >
              Master ngay
            </button>
          </div>
        </div>

        {/* Music Distribution */}
        <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="font-display font-bold text-sm flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-[#FF6B4A]" /> Music Distribution (DSP Stores)
            </span>
            {localTrack.isrcCode && (
              <span className="px-2.5 py-0.5 rounded-md bg-[var(--canvas-subtle)] text-[var(--ink)] font-mono text-[10px] border border-[var(--border-hairline)]">
                ISRC: {localTrack.isrcCode}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {DSP_OPTIONS.map((p) => {
              const active = platforms.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={`px-3.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition-all ${
                    active
                      ? 'bg-[#FF5733]/20 text-[#FF8566] border-[#FF5733]/40'
                      : 'bg-[var(--canvas-surface)] text-[var(--ink-muted)] border-[var(--border-hairline)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {p}
                </button>
              );
            })}
          </div>
          <button
            disabled={busy}
            onClick={() =>
              runAction(
                () => studioApi.distributeTrack(trackId, platforms),
                platforms.length > 0
                  ? `Đã phát hành tới ${platforms.join(', ')}!`
                  : 'Đã rút tác phẩm khỏi các kênh phân phối ngoài.'
              )
            }
            className="streaming-btn px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Lưu &amp; Phân phối đa nền tảng</span>
          </button>
        </div>

        {/* Split Pay */}
        <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-[#FF6B4A]" /> Split Pay (Chia doanh thu)
            </span>
            <span className={`font-mono tabular-nums font-semibold ${Math.abs(totalSplit - 100) < 0.1 ? 'text-emerald-400' : 'text-rose-400'}`}>
              Tổng: {totalSplit}% / 100%
            </span>
          </div>
          <div className="space-y-2">
            {splits.map((s, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Tên nghệ sĩ / Producer"
                  value={s.name}
                  onChange={(e) => {
                    const next = [...splits];
                    next[idx] = { ...s, name: e.target.value };
                    setSplits(next);
                  }}
                  className={`col-span-5 ${inputCls}`}
                />
                <input
                  type="text"
                  placeholder="Vai trò (Beat, Mix...)"
                  value={s.role}
                  onChange={(e) => {
                    const next = [...splits];
                    next[idx] = { ...s, role: e.target.value };
                    setSplits(next);
                  }}
                  className={`col-span-4 ${inputCls}`}
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={s.sharePercent}
                  onChange={(e) => {
                    const next = [...splits];
                    next[idx] = { ...s, sharePercent: Number(e.target.value) };
                    setSplits(next);
                  }}
                  className={`col-span-2 ${inputCls} text-right font-mono tabular-nums font-semibold`}
                />
                <button
                  type="button"
                  onClick={() => setSplits(splits.filter((_, i) => i !== idx))}
                  className="col-span-1 p-2 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer flex justify-center transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setSplits([...splits, { name: '', role: 'Producer', sharePercent: 0 }])}
              className="streaming-btn-secondary px-3.5 py-1.5 text-xs flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm cộng tác viên
            </button>
            <button
              disabled={busy}
              onClick={() =>
                runAction(() => studioApi.updateSplits(trackId, splits), 'Đã lưu cơ cấu Split Pay!')
              }
              className="streaming-btn px-4 py-1.5 text-xs flex items-center gap-1 cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" /> Lưu Split Pay
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
