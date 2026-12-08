import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  TrendingUp,
  Clock,
  Users,
  MapPin,
  Radio,
  DollarSign,
  ExternalLink,
  Crown
} from 'lucide-react';
import { studioApi, type TrackInsightsResponse } from '../../api/studioApi';
import { getErrorMessage } from '../../api/axiosClient';
import { hasArtistPro, useAuthStore } from '../../store/useAuthStore';

const formatSec = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export const TrackInsightsPage: React.FC = () => {
  const { trackId } = useParams<{ trackId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isPro = hasArtistPro(user);

  const [days, setDays] = useState<7 | 14 | 30>(14);
  const [data, setData] = useState<TrackInsightsResponse | null>(null);
  const [loading, setLoading] = useState(isPro);
  const [error, setError] = useState<string | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!isPro) {
      setLoading(false);
      return;
    }
    const idNum = Number(trackId);
    if (!idNum) return;
    setLoading(true);
    setError(null);
    studioApi
      .getTrackInsights(idNum, days)
      .then(setData)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [trackId, days, isPro]);

  if (!isPro) {
    return (
      <div className="max-w-2xl mx-auto py-8 space-y-5 text-xs">
        <div className="rounded-lg bg-[var(--canvas-card)] text-[var(--ink)] border border-[#FF5733]/30 shadow-[var(--shadow-soft)] p-7 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 text-xs font-semibold">
            <Crown className="w-3.5 h-3.5" /> Tính năng Artist Pro
          </span>
          <h1 className="font-display font-bold text-2xl text-[var(--ink)] tracking-tight">
            Thống kê chuyên sâu từng tác phẩm (Track Insights)
          </h1>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            Biểu đồ lượt nghe theo ngày, dòng thời gian Timed Comments, nguồn truy cập, khu vực thính giả và phân bổ doanh thu Split Pay chỉ mở khóa cho tài khoản <strong className="text-[var(--ink)]">Artist Pro</strong>.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => navigate('/subscription')}
              className="streaming-btn px-5 py-2.5 text-xs cursor-pointer"
            >
              Nâng cấp Artist Pro →
            </button>
            <button
              onClick={() => navigate('/studio')}
              className="streaming-btn-secondary px-4 py-2.5 text-xs cursor-pointer"
            >
              ← Quay lại Creator Studio
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rounded-lg bg-[var(--canvas-card)] text-[var(--ink-muted)] border border-[var(--border-hairline)] p-10 text-sm text-center">
        Đang tải thống kê chuyên sâu tác phẩm...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 text-xs">
        <div className="p-4 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 font-medium">
          {error || 'Không thể tải thống kê bài hát.'}
        </div>
        <button
          onClick={() => navigate('/studio')}
          className="streaming-btn-secondary px-4 py-2 text-xs cursor-pointer"
        >
          ← Quay lại Creator Studio
        </button>
      </div>
    );
  }

  const { track, dailySeries, comments, splitBreakdown, topFans, trafficSources, topLocations } = data;
  const maxPlays = Math.max(1, ...dailySeries.map((d) => d.plays));
  const timedComments = comments.filter((c) => c.atSecond !== null && c.atSecond !== undefined);
  const duration = Math.max(1, track.duration || 180);

  return (
    <div className="text-[var(--ink)] text-xs pb-10 space-y-6">
      {/* Top Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate('/studio')}
          className="streaming-btn-secondary px-4 py-2 text-xs flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Creator Studio</span>
        </button>

        <NavLink
          to={`/track/${track.id}`}
          className="streaming-btn-secondary px-4 py-2 text-xs flex items-center gap-1.5 hover:text-[#FF6B4A]"
        >
          <span>Trang bài hát công khai</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </NavLink>
      </div>

      {/* Track Identity Header */}
      <header className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
        <img
          src={track.coverUrl}
          alt={track.title}
          className="w-24 h-24 rounded-lg border border-[var(--border-hairline)] object-cover flex-shrink-0 shadow-md"
        />
        <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 text-[11px] font-semibold">
              Track Insights · Pro
            </span>
            {track.isrcCode && (
              <span className="px-2.5 py-0.5 rounded-md bg-[var(--canvas-subtle)] text-[var(--ink-muted)] font-mono text-[11px] border border-[var(--border-hairline)]">
                ISRC: {track.isrcCode}
              </span>
            )}
            {track.masteringPreset && track.masteringPreset !== 'NONE' && (
              <span className="px-2.5 py-0.5 rounded-md bg-sky-500/15 text-sky-400 border border-sky-500/30 text-[11px] font-medium">
                AI Master: {track.masteringPreset}
              </span>
            )}
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight truncate">
            {track.title}
          </h1>
          <p className="text-xs text-[var(--ink-muted)]">
            {track.genre} · <span className="font-mono tabular-nums">{formatSec(track.duration)}</span> · Trạng thái: <strong className="text-[var(--ink)]">{track.status}</strong>
          </p>
        </div>
      </header>

      {/* Single Compact Metrics Strip */}
      <section className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)]">
        {[
          { label: 'Lượt nghe', val: data.plays.toLocaleString() },
          { label: 'Lượt thích', val: data.likes.toLocaleString() },
          { label: 'Reposts', val: data.reposts.toLocaleString() },
          { label: 'Bình luận', val: data.commentsCount.toLocaleString() },
          { label: 'Tỷ lệ tương tác', val: `${data.engagementRate}%` },
          { label: 'Doanh thu', val: `${data.estimatedRevenueVnd.toLocaleString('vi-VN')}₫`, accent: true },
        ].map((m) => (
          <div key={m.label} className="p-4 space-y-1">
            <span className="text-[11px] font-medium text-[var(--ink-muted)] block">{m.label}</span>
            <span className={`font-display font-bold font-mono tabular-nums text-2xl block ${m.accent ? 'text-emerald-400' : 'text-[var(--ink)]'}`}>
              {m.val}
            </span>
          </div>
        ))}
      </section>

      {/* Chart 1: Daily Plays & Engagement */}
      <section className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <h2 className="font-display font-bold text-lg text-[var(--ink)] flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#FF6B4A]" />
            <span>Biểu đồ Lượt nghe &amp; Tương tác ({days} ngày)</span>
          </h2>
          <div className="flex items-center p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)]">
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-3.5 py-1 rounded-md font-medium cursor-pointer transition-all ${
                  days === d
                    ? 'bg-[#FF5733]/20 text-[#FF6B4A] border border-[#FF5733]/30'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)] border border-transparent'
                }`}
              >
                {d} ngày
              </button>
            ))}
          </div>
        </div>

        {hoverIdx !== null && dailySeries[hoverIdx] && (
          <div className="px-3.5 py-2 rounded-md border border-[#FF5733]/30 bg-[#FF5733]/10 text-[var(--ink)] inline-flex flex-wrap gap-4 text-xs font-mono tabular-nums">
            <strong className="text-[#FF6B4A]">Ngày {dailySeries[hoverIdx].date}</strong>
            <span>Plays: <strong>{dailySeries[hoverIdx].plays}</strong></span>
            <span>Likes: <strong>{dailySeries[hoverIdx].likes}</strong></span>
            <span>Reposts: <strong>{dailySeries[hoverIdx].reposts}</strong></span>
          </div>
        )}

        <div className="h-56 flex items-end gap-1.5 rounded-md border border-[var(--border-hairline)] px-3 pt-4 pb-2 bg-[var(--canvas-surface)]">
          {dailySeries.map((pt, idx) => {
            const hPct = Math.max(6, Math.round((pt.plays / maxPlays) * 100));
            return (
              <div
                key={pt.date}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                className="flex-1 h-full flex flex-col justify-end group cursor-pointer"
              >
                <div
                  className={`w-full rounded-t-sm transition-all ${
                    hoverIdx === idx
                      ? 'bg-[#FF5733] shadow-lg shadow-[#FF5733]/30'
                      : 'bg-[#FF5733]/45 group-hover:bg-[#FF5733]'
                  }`}
                  style={{ height: `${hPct}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between font-mono tabular-nums text-[11px] text-[var(--ink-subtle)] px-2">
          <span>{dailySeries[0]?.date}</span>
          <span>{dailySeries[Math.floor(dailySeries.length / 2)]?.date}</span>
          <span>{dailySeries[dailySeries.length - 1]?.date}</span>
        </div>
      </section>

      {/* Chart 2: Timed-Comment Timeline Heatmap */}
      <section className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
          <h2 className="font-display font-bold text-lg text-[var(--ink)] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#FF6B4A]" />
            <span>Phản ứng thính giả trên dòng thời gian (Timed Comments)</span>
          </h2>
          <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)]">{timedComments.length} mốc bình luận</span>
        </div>

        <div className="relative h-16 rounded-md bg-[var(--canvas-surface)] border border-[var(--border-hairline)] flex items-center px-3">
          <div className="w-full h-1.5 rounded-md bg-[var(--canvas-subtle)]" />
          {timedComments.map((c) => {
            const leftPct = Math.min(98, Math.max(2, Math.round(((c.atSecond || 0) / duration) * 100)));
            return (
              <div
                key={c.id}
                style={{ left: `${leftPct}%` }}
                className="absolute -translate-x-1/2 top-2 flex flex-col items-center group"
                title={`@${formatSec(c.atSecond || 0)} — ${c.author}: ${c.content}`}
              >
                <img
                  src={c.avatar}
                  alt={c.author}
                  className="w-6 h-6 rounded-full border-2 border-[#FF6B4A] object-cover bg-[var(--canvas-card)] shadow-md"
                />
                <span className="mt-1 px-1.5 py-0.2 rounded-md bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[var(--ink)] font-mono tabular-nums text-[9px] font-semibold">
                  @{formatSec(c.atSecond || 0)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between font-mono tabular-nums text-[11px] text-[var(--ink-subtle)]">
          <span>0:00</span>
          <span>{formatSec(Math.round(duration / 2))}</span>
          <span>{formatSec(duration)}</span>
        </div>
      </section>

      {/* Bottom 3-Column Deep Breakdown: Traffic, Locations, Split Pay & Top Fans */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 space-y-4">
          <h3 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#FF6B4A]" /> Nguồn nghe bài hát
          </h3>
          {trafficSources.length === 0 ? (
            <p className="text-[var(--ink-muted)] py-3">Chưa có lượt phát được ghi nhận trong khoảng thời gian này.</p>
          ) : (
            <div className="space-y-3">
              {trafficSources.map((s) => (
                <div key={s.source} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--ink)]">{s.source}</span>
                    <strong className="font-mono tabular-nums text-[#FF6B4A]">{s.percent}%</strong>
                  </div>
                  <div className="h-2 rounded-md bg-[var(--canvas-subtle)] overflow-hidden">
                    <div className="h-full rounded-full bg-[#FF5733]" style={{ width: `${s.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 space-y-4">
          <h3 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#FF6B4A]" /> Địa điểm nghe nhiều nhất
          </h3>
          {topLocations.length === 0 ? (
            <p className="text-[var(--ink-muted)] py-3">Chưa có dữ liệu địa điểm trong khoảng thời gian này.</p>
          ) : (
            <div className="space-y-2.5">
              {topLocations.map((l) => (
                <div key={l.city} className="flex justify-between items-center border-b border-[var(--border-hairline)] pb-2 last:border-b-0">
                  <span>{l.city}</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[var(--canvas-subtle)] font-mono tabular-nums font-semibold text-[#FF6B4A]">
                    {l.percent}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 space-y-5">
          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" /> Split Pay (Chia doanh thu)
            </h3>
            {splitBreakdown.map((sp, i) => (
              <div key={i} className="flex justify-between text-xs">
                <span className="text-[var(--ink-muted)]">{sp.name} (<span className="font-mono tabular-nums">{sp.sharePercent}%</span>)</span>
                <strong className="font-mono tabular-nums text-emerald-400">{sp.earnedVnd.toLocaleString('vi-VN')}₫</strong>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-3 border-t border-[var(--border-hairline)]">
            <h3 className="font-display font-bold text-sm text-[var(--ink)] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#FF6B4A]" /> Top Fans trên bài hát
            </h3>
            {topFans.length === 0 ? (
              <p className="text-[var(--ink-muted)]">Chưa có tương tác chi tiết.</p>
            ) : (
              <div className="space-y-2.5">
                {topFans.map((f) => (
                  <div key={f.userId} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 truncate">
                      <img src={f.avatar} alt={f.name} className="w-7 h-7 rounded-full border border-[var(--border-hairline)] object-cover" />
                      <span className="font-medium truncate">{f.name}</span>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-[var(--ink-muted)] shrink-0">{f.count} {f.action}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
