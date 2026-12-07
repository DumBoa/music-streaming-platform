import React from 'react';
import { Upload, ExternalLink, Disc3, BarChart2, UserCog, MessageSquare, Crown, Clock, Lock } from 'lucide-react';
import type { StudioStats } from './types';

interface StudioHeaderProps {
  stats: StudioStats;
  artistName: string;
  albumCount: number;
  trackCount: number;
  isUnlimited: boolean;
  usedSeconds: number;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onUploadClick: () => void;
  onViewPublicChannel: () => void;
  onUpgradeClick: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  stats,
  artistName,
  albumCount,
  trackCount,
  isUnlimited,
  usedSeconds,
  activeTab,
  onTabChange,
  onUploadClick,
  onViewPublicChannel,
  onUpgradeClick,
}) => {
  const maxSeconds = 3600; // 1 giờ cho User thường
  const usedMinutes = Math.round((usedSeconds / 60) * 10) / 10;
  const quotaPct = Math.min(100, Math.round((usedSeconds / maxSeconds) * 100));

  return (
    <div className="space-y-4">
      {/* Quota Bar */}
      <div className="rounded-lg bg-[var(--canvas-surface)] border border-[var(--border-hairline)] px-5 py-3.5 shadow-[var(--shadow-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap text-xs">
          <Clock className="w-4 h-4 text-[#FF6B4A]" />
          {isUnlimited ? (
            <span className="font-semibold text-emerald-400">
              Artist Pro · Đăng tải không giới hạn (<span className="font-mono tabular-nums">{usedMinutes}</span> phút đã đăng)
            </span>
          ) : (
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-medium text-[var(--ink)]">
                Gói User cơ bản: <span className="font-mono tabular-nums font-semibold">{usedMinutes} / 60 phút ({quotaPct}%)</span>
              </span>
              <div className="w-36 h-2 rounded-md bg-[var(--canvas-subtle)] overflow-hidden">
                <div className="h-full rounded-full bg-[#FF5733] transition-all" style={{ width: `${quotaPct}%` }} />
              </div>
            </div>
          )}
        </div>

        {!isUnlimited && (
          <button
            onClick={onUpgradeClick}
            className="streaming-btn px-4 py-1.5 text-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Nâng cấp Artist Pro (Không giới hạn)</span>
          </button>
        )}
      </div>

      {/* Main Header Card */}
      <div className="glass-card rounded-lg p-5 sm:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md bg-[var(--canvas-subtle)] text-[var(--ink-muted)] text-[11px] font-medium border border-[var(--border-hairline)]">
                Creator Console
              </span>
              <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                isUnlimited
                  ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                  : 'bg-[#FF5733]/15 text-[#FF6B4A] border-[#FF5733]/30'
              }`}>
                {isUnlimited ? 'Artist Pro · Unlimited' : 'User Studio · 60 phút'}
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] tracking-tight mt-2">
              Studio của {artistName}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
              {isUnlimited
                ? 'Quản lý phát hành bài hát, Album/EP, lời đồng bộ .LRC, hồ sơ kênh và thống kê khán giả.'
                : 'Xem thống kê tổng quan và đăng tải bài hát cá nhân trong hạn mức 1 tiếng (60 phút).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={onUploadClick}
              className="streaming-btn px-5 py-2.5 text-xs flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Đăng tải bài hát</span>
            </button>
            <button
              onClick={onViewPublicChannel}
              className="streaming-btn-secondary px-4 py-2.5 text-xs flex items-center gap-2 cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Xem kênh công khai</span>
            </button>
          </div>
        </div>

        {/* Real Database Metrics Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pt-5 border-t border-[var(--border-hairline)]">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 sm:gap-6">
            <div>
              <div className="font-display font-bold font-mono tabular-nums text-xl sm:text-2xl text-[var(--ink)]">{trackCount}</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">Bài hát</div>
            </div>
            <div>
              <div className="font-display font-bold font-mono tabular-nums text-xl sm:text-2xl text-[var(--ink)]">{albumCount}</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">Album / EP</div>
            </div>
            <div>
              <div className="font-display font-bold font-mono tabular-nums text-xl sm:text-2xl text-[#FF6B4A]">{stats.plays.toLocaleString()}</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">Lượt nghe</div>
            </div>
            <div>
              <div className="font-display font-bold font-mono tabular-nums text-xl sm:text-2xl text-[var(--ink)]">{stats.likes.toLocaleString()}</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">Lượt thích</div>
            </div>
            <div>
              <div className="font-display font-bold font-mono tabular-nums text-xl sm:text-2xl text-[var(--ink)]">{stats.comments.toLocaleString()}</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">Bình luận</div>
            </div>
            <div>
              <div className="font-display font-bold font-mono tabular-nums text-xl sm:text-2xl text-[var(--ink)]">{stats.totalFollowers.toLocaleString()}</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">Theo dõi</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'playlists', label: 'Album/EP', icon: Disc3 },
              { id: 'insights', label: 'Thống kê', icon: BarChart2 },
              { id: 'community', label: 'Bình luận', icon: MessageSquare },
              { id: 'profile', label: 'Hồ sơ & Khiếu nại', icon: UserCog },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`px-3.5 py-1.5 rounded-md border text-xs font-medium flex items-center gap-1.5 transition-all ${
                    !isUnlimited
                      ? 'bg-[var(--canvas-subtle)]/50 border-[var(--border-hairline)] text-[var(--ink-subtle)] opacity-75 cursor-not-allowed'
                      : isActive
                      ? 'bg-[#FF5733]/15 border-[#FF5733]/35 text-[#FF6B4A] cursor-pointer'
                      : 'bg-[var(--canvas-subtle)] border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)] cursor-pointer'
                  }`}
                >
                  {isUnlimited ? <Icon className="w-3.5 h-3.5 text-[#FF6B4A]" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
