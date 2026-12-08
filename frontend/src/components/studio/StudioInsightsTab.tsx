import React, { useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Globe2,
  MapPin,
  Users,
  ArrowUpRight,
  BarChart3,
  Radio
} from 'lucide-react';
import type { StudioStats, StudioTrack } from './types';

interface StudioInsightsTabProps {
  stats: StudioStats;
  tracks: StudioTrack[];
  topListeners?: { userId: number; name: string; avatar: string; interactions: number }[];
  insights?: {
    dailySeries: { date: string; plays: number; likes: number; reposts: number }[];
    trafficSources: { source: string; count?: number; percent: number }[];
    topLocations: { region: string; count?: number; percent: number }[];
  };
}

export const StudioInsightsTab: React.FC<StudioInsightsTabProps> = ({
  stats,
  tracks,
  topListeners = [],
  insights,
}) => {
  const navigate = useNavigate();
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(14);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const topTracks = useMemo(() => [...tracks].sort((a, b) => b.plays - a.plays), [tracks]);

  const chartSeries = useMemo(() => {
    const raw = insights?.dailySeries || [];
    if (raw.length > 0) {
      return raw.slice(-rangeDays).map((pt) => ({
        label: pt.date,
        plays: pt.plays,
        likes: pt.likes,
        reposts: pt.reposts,
      }));
    }
    const emptySeries: { label: string; plays: number; likes: number; reposts: number }[] = [];
    const now = new Date();
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      emptySeries.push({
        label: `${d.getDate()}/${d.getMonth() + 1}`,
        plays: 0,
        likes: 0,
        reposts: 0,
      });
    }
    return emptySeries;
  }, [insights, rangeDays]);

  const maxChartPlays = Math.max(1, ...chartSeries.map((d) => d.plays));

  const engagementRate =
    stats.plays > 0
      ? (((stats.likes + (stats.reposts || 0) + stats.comments) / stats.plays) * 100).toFixed(1)
      : '0.0';

  const trafficSources = (insights?.trafficSources || []).map((s) => ({
    source: s.source,
    pct: s.percent,
  }));

  const topLocations = (insights?.topLocations || []).map((l) => ({
    region: l.region,
    pct: l.percent,
  }));

  const genreTotals = tracks.reduce<Record<string, { count: number; plays: number }>>((acc, t) => {
    const g = t.genre || 'Khác';
    if (!acc[g]) acc[g] = { count: 0, plays: 0 };
    acc[g].count += 1;
    acc[g].plays += t.plays;
    return acc;
  }, {});
  const genreEntries = Object.entries(genreTotals).sort((a, b) => b[1].plays - a[1].plays);

  return (
    <div className="space-y-6 animate-reveal text-xs text-[var(--ink)]">
      {/* 1. Unified Summary Strip */}
      <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)]">
        <div className="p-4 sm:p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--ink-muted)] block">Tỷ lệ tương tác</span>
          <span className="font-display font-bold font-mono tabular-nums text-2xl text-[var(--ink)] block">{engagementRate}%</span>
          <span className="block text-[11px] text-[var(--ink-subtle)]">Likes + Reposts + Cmts / Plays</span>
        </div>
        <div className="p-4 sm:p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--ink-muted)] block">Doanh thu ước tính</span>
          <span className="font-display font-bold font-mono tabular-nums text-2xl text-emerald-400 block">
            {(stats.estimatedRevenueVnd || 0).toLocaleString('vi-VN')}₫
          </span>
          <span className="block text-[11px] text-[var(--ink-subtle)]">{stats.monetizedTracksCount || 0} bài bật Kiếm tiền</span>
        </div>
        <div className="p-4 sm:p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--ink-muted)] block">Phân phối &amp; Quảng bá</span>
          <span className="font-display font-bold font-mono tabular-nums text-2xl text-[var(--ink)] block">
            {stats.distributedTracksCount || 0} DSP / {stats.promotedTracksCount || 0} Promo
          </span>
          <span className="block text-[11px] text-[var(--ink-subtle)]">{stats.masteredTracksCount || 0} bài AI Mastered</span>
        </div>
        <div className="p-4 sm:p-5 space-y-1">
          <span className="text-[11px] font-medium text-[var(--ink-muted)] block">Lịch hẹn &amp; Quiet Mode</span>
          <span className="font-display font-bold font-mono tabular-nums text-2xl text-[var(--ink)] block">
            {stats.scheduledTracksCount || 0} / {stats.quietTracksCount || 0}
          </span>
          <span className="block text-[11px] text-[var(--ink-subtle)]">Scheduled / Quiet Mode</span>
        </div>
      </div>

      {/* 2. Interactive Daily Stream & Engagement Chart */}
      <section className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <h3 className="font-display font-bold text-lg flex items-center gap-2 text-[var(--ink)]">
              <TrendingUp className="w-5 h-5 text-[#FF6B4A]" />
              <span>Biểu đồ Lượt nghe &amp; Tương tác theo ngày</span>
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">Di chuột vào từng cột ngày để xem chi tiết Plays, Likes và Reposts</p>
          </div>
          <div className="flex items-center p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)]">
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                onClick={() => setRangeDays(d)}
                className={`px-3.5 py-1 rounded-md font-medium cursor-pointer transition-all ${
                  rangeDays === d
                    ? 'bg-[#FF5733]/20 text-[#FF6B4A] border border-[#FF5733]/30'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)] border border-transparent'
                }`}
              >
                {d} ngày
              </button>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="relative pt-2">
          {hoverIdx !== null && chartSeries[hoverIdx] && (
            <div className="mb-3 px-3.5 py-2 rounded-md border border-[#FF5733]/30 bg-[#FF5733]/10 text-[var(--ink)] inline-flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums">
              <strong className="text-[#FF6B4A]">Ngày {chartSeries[hoverIdx].label}</strong>
              <span>Plays: <strong>{chartSeries[hoverIdx].plays}</strong></span>
              <span>Likes: <strong>{chartSeries[hoverIdx].likes}</strong></span>
              <span>Reposts: <strong>{chartSeries[hoverIdx].reposts}</strong></span>
            </div>
          )}

          <div className="h-52 flex items-end gap-1.5 sm:gap-2 rounded-md border border-[var(--border-hairline)] px-3 pt-4 pb-2 bg-[var(--canvas-surface)]">
            {chartSeries.map((pt, idx) => {
              const hPct = Math.max(6, Math.round((pt.plays / maxChartPlays) * 100));
              const active = hoverIdx === idx;
              return (
                <div
                  key={pt.label}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                  className="flex-1 h-full flex flex-col items-center justify-end group cursor-pointer"
                >
                  <div
                    className={`w-full rounded-t-sm transition-all ${
                      active
                        ? 'bg-[#FF5733] shadow-lg shadow-[#FF5733]/30'
                        : 'bg-[#FF5733]/45 group-hover:bg-[#FF5733]'
                    }`}
                    style={{ height: `${hPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between font-mono tabular-nums text-[11px] text-[var(--ink-subtle)] pt-2 px-2">
            <span>{chartSeries[0]?.label}</span>
            <span>{chartSeries[Math.floor(chartSeries.length / 2)]?.label}</span>
            <span>{chartSeries[chartSeries.length - 1]?.label}</span>
          </div>
        </div>
      </section>

      {/* 3. Deep Audience Breakdown: Traffic Sources, Geography & Top Listeners */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Traffic Sources */}
        <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 space-y-4">
          <h4 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#FF6B4A]" /> Nguồn truy cập (Traffic)
          </h4>
          <div className="space-y-3.5">
            {trafficSources.length === 0 ? (
              <p className="text-[var(--ink-muted)] py-4">Chưa có lượt phát được ghi nhận từ hệ thống.</p>
            ) : (
              trafficSources.map((src) => (
                <div key={src.source} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--ink)] font-medium">{src.source}</span>
                    <strong className="font-mono tabular-nums text-[#FF6B4A]">{src.pct}%</strong>
                  </div>
                  <div className="h-2 rounded-md bg-[var(--canvas-subtle)] overflow-hidden">
                    <div className="h-full rounded-full bg-[#FF5733]" style={{ width: `${src.pct}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Locations & Genre Performance */}
        <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 space-y-4">
          <h4 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#FF6B4A]" /> Khu vực người nghe
          </h4>
          <div className="space-y-2.5">
            {topLocations.length === 0 ? (
              <p className="text-[var(--ink-muted)] py-4">Chưa có dữ liệu khu vực người nghe.</p>
            ) : (
              topLocations.map((loc) => (
                <div key={loc.region} className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2 last:border-b-0">
                  <span className="text-[var(--ink)]">{loc.region}</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[var(--canvas-subtle)] font-mono tabular-nums font-semibold text-[11px] text-[#FF6B4A]">
                    {loc.pct}%
                  </span>
                </div>
              ))
            )}
          </div>
          {genreEntries.length > 0 && (
            <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1">
              <span className="text-[11px] font-medium text-[var(--ink-muted)] flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-[#FF6B4A]" /> Thể loại nổi bật nhất
              </span>
              <p className="font-semibold text-[var(--ink)]">
                {genreEntries[0][0]} — <span className="font-mono tabular-nums text-[#FF6B4A]">{genreEntries[0][1].plays.toLocaleString()}</span> lượt nghe
              </p>
            </div>
          )}
        </div>

        {/* Top Listeners */}
        <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 space-y-4">
          <h4 className="font-display font-bold text-sm text-[var(--ink)] border-b border-[var(--border-hairline)] pb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#FF6B4A]" /> Top Listeners (Fan tương tác)
          </h4>
          {topListeners.length === 0 ? (
            <p className="text-[var(--ink-muted)] py-4">Chưa có dữ liệu tương tác từ thính giả.</p>
          ) : (
            <div className="space-y-3">
              {topListeners.map((fan, idx) => (
                <div key={fan.userId} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono tabular-nums font-bold text-[#FF6B4A] w-5">#{idx + 1}</span>
                    <img src={fan.avatar} alt={fan.name} className="w-8 h-8 rounded-full border border-[var(--border-hairline)] object-cover flex-shrink-0" />
                    <span className="font-medium text-[var(--ink)] truncate">{fan.name}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-md bg-[var(--canvas-subtle)] font-mono tabular-nums font-semibold text-[11px] text-[var(--ink-muted)] shrink-0">
                    {fan.interactions} tương tác
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Per-Track Performance Table */}
      <section className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] bg-[var(--canvas-surface)]/70 flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[var(--ink)] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#FF6B4A]" />
            <span>Hiệu suất từng tác phẩm</span>
          </h3>
          <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">{topTracks.length} bài hát</span>
        </div>

        {topTracks.length === 0 ? (
          <p className="p-8 text-center text-[var(--ink-muted)]">Chưa có bài hát nào để thống kê.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--canvas-surface)]/40 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  <th className="py-3 px-4">Tác phẩm</th>
                  <th className="py-3 px-3 text-right">Plays</th>
                  <th className="py-3 px-3 text-right">Likes</th>
                  <th className="py-3 px-3 text-right">Reposts</th>
                  <th className="py-3 px-3 text-right">Cmts</th>
                  <th className="py-3 px-4 text-right">Phân tích riêng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {topTracks.map((track) => (
                  <tr key={track.id} className="hover:bg-[var(--canvas-hover)] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img src={track.coverUrl} alt={track.title} className="w-10 h-10 rounded-md border border-[var(--border-hairline)] object-cover flex-shrink-0" />
                        <div className="min-w-0">
                          <NavLink to={`/track/${track.id}`} className="font-display font-semibold text-sm text-[var(--ink)] hover:text-[#FF6B4A] transition-colors block truncate max-w-[240px]">
                            {track.title}
                          </NavLink>
                          <span className="text-[11px] text-[var(--ink-muted)]">{track.genre}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold">{track.plays.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--ink-muted)]">{track.likes}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--ink-muted)]">{track.reposts}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--ink-muted)]">{track.commentsCount}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => navigate(`/studio/tracks/${track.id}/insights`)}
                        className="streaming-btn-secondary px-3.5 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Xem chi tiết</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#FF6B4A]" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
