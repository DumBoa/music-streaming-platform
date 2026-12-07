import React from 'react';
import { Lock } from 'lucide-react';

interface StudioTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isUnlimited: boolean;
  trackCount: number;
  albumCount?: number;
  commentCount?: number;
  reportCount?: number;
}

export const StudioTabs: React.FC<StudioTabsProps> = ({
  activeTab,
  onTabChange,
  isUnlimited,
  trackCount,
  albumCount = 0,
  commentCount = 0,
  reportCount = 0,
}) => {
  const tabs = [
    { id: 'tracks', label: 'Quản lý Bài hát', badge: `${trackCount}` },
    { id: 'playlists', label: 'Album & EP', badge: `${albumCount}` },
    { id: 'insights', label: 'Thống kê tác phẩm' },
    { id: 'community', label: 'Bình luận khán giả', badge: `${commentCount}` },
    { id: 'profile', label: 'Hồ sơ Kênh & Khiếu nại', badge: reportCount > 0 ? `${reportCount}` : undefined },
  ];

  return (
    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-1.5 overflow-x-auto select-none shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-1 min-w-max">
        {tabs.map((tab) => {
          const isLocked = tab.id !== 'tracks' && !isUnlimited;
          const isActive = !isLocked && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              title={isLocked ? 'Tính năng Artist Pro - Nâng cấp để mở khóa' : undefined}
              className={`relative px-4 py-2 rounded-md text-xs font-medium transition-all flex items-center gap-2 ${
                isLocked
                  ? 'text-[var(--ink-subtle)] bg-[var(--canvas-subtle)]/40 cursor-not-allowed'
                  : isActive
                  ? 'bg-[#FF5733]/15 text-[#FF6B4A] border border-[#FF5733]/30 cursor-pointer'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--canvas-hover)] border border-transparent cursor-pointer'
              }`}
            >
              {isLocked && <Lock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />}
              <span>{tab.label}</span>
              {isLocked ? (
                <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-semibold">
                  Pro
                </span>
              ) : (
                tab.badge !== undefined && (
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono tabular-nums font-semibold ${
                    isActive
                      ? 'bg-[#FF5733] text-white'
                      : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)]'
                  }`}>
                    {tab.badge}
                  </span>
                )
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
