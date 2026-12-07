import React, { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Disc3,
  Sparkles,
  ExternalLink,
  Lock,
  Music,
  BarChart3,
  MessageSquare,
  UserCheck,
  LayoutDashboard,
} from 'lucide-react';
import { studioApi, type StudioDashboardResponse } from '../../api/studioApi';
import { getErrorMessage } from '../../api/axiosClient';
import { hasArtistPro, useAuthStore } from '../../store/useAuthStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import { TopNavbar } from '../layout/TopNavbar';
import { SonoraLogo } from '../common/SonoraLogo';
import { PlayerBar } from '../layout/PlayerBar';
import { QueueDrawer } from '../layout/QueueDrawer';
import { LyricsOverlay } from '../layout/LyricsOverlay';

export type StudioTabKey = 'overview' | 'tracks' | 'playlists' | 'insights' | 'community' | 'profile';

export interface StudioOutletContext {
  activeTab: StudioTabKey;
  setActiveTab: React.Dispatch<React.SetStateAction<StudioTabKey>>;
  handleTabChange: (tab: StudioTabKey) => void;
  dashboardData: StudioDashboardResponse | null;
  loadingDashboard: boolean;
  reloadDashboard: () => Promise<void>;
  isUnlimited: boolean;
  showToast: (msg: string) => void;
}

const VALID_TABS: StudioTabKey[] = ['overview', 'tracks', 'playlists', 'insights', 'community', 'profile'];

export const StudioLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();
  const { isQueueOpen } = usePlayerStore();

  const initialTabParam = searchParams.get('tab') as StudioTabKey | null;
  const defaultTab: StudioTabKey =
    initialTabParam && VALID_TABS.includes(initialTabParam)
      ? initialTabParam
      : location.pathname.endsWith('/analytics')
      ? 'insights'
      : 'overview';

  const [activeTab, setActiveTab] = useState<StudioTabKey>(defaultTab);
  const [dashboardData, setDashboardData] = useState<StudioDashboardResponse | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const reloadDashboard = useCallback(async () => {
    try {
      const data = await studioApi.getDashboard();
      setDashboardData(data);
    } catch (err) {
      showToast(getErrorMessage(err));
    } finally {
      setLoadingDashboard(false);
    }
  }, [showToast]);

  useEffect(() => {
    void reloadDashboard();
  }, [reloadDashboard]);

  const isInsightsDetailRoute = location.pathname.includes('/studio/tracks/');
  const isUnlimited = Boolean(dashboardData?.stats?.isUnlimited) || hasArtistPro(user);
  const usedSeconds = dashboardData?.stats?.usedSeconds || 0;
  const usedMinutes = Math.round((usedSeconds / 60) * 10) / 10;
  const quotaPct = isUnlimited ? 100 : Math.min(100, Math.round((usedSeconds / 3600) * 100));

  const profile = dashboardData?.profile;
  const studioDisplayName =
    (isUnlimited ? profile?.stageName || user?.stageName : profile?.fullName || user?.fullName) ||
    profile?.stageName ||
    user?.stageName ||
    user?.fullName ||
    user?.username ||
    'Member';

  const isTabLocked = useCallback(
    (tab: StudioTabKey) => !isUnlimited && (tab === 'playlists' || tab === 'profile'),
    [isUnlimited]
  );

  const handleTabChange = (tab: StudioTabKey) => {
    if (isTabLocked(tab)) {
      showToast('Mục Album / EP và Hồ sơ Nghệ sĩ nâng cao chỉ dành cho Artist Pro!');
      return;
    }
    setActiveTab(tab);
    if (isInsightsDetailRoute || location.pathname !== '/studio') {
      navigate(`/studio?tab=${tab}`);
    }
  };

  useEffect(() => {
    const tabParam = searchParams.get('tab') as StudioTabKey | null;
    if (tabParam && VALID_TABS.includes(tabParam)) {
      if (!isTabLocked(tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, [searchParams, isTabLocked]);

  const tracksCount = dashboardData?.tracks?.length ?? 0;
  const albumsCount = dashboardData?.albums?.length ?? 0;
  const commentsCount = dashboardData?.comments?.length ?? 0;
  const reportsCount = dashboardData?.reports?.length ?? 0;

  const navItems: {
    id: StudioTabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    locked: boolean;
    badge?: string;
  }[] = [
    { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard, locked: false },
    { id: 'tracks', label: 'Bài hát', icon: Music, locked: false, badge: `${tracksCount}` },
    { id: 'playlists', label: 'Album / EP', icon: Disc3, locked: isTabLocked('playlists'), badge: `${albumsCount}` },
    { id: 'insights', label: 'Thống kê', icon: BarChart3, locked: false },
    { id: 'community', label: 'Bình luận', icon: MessageSquare, locked: false, badge: `${commentsCount}` },
    {
      id: 'profile',
      label: 'Hồ sơ & Khiếu nại',
      icon: UserCheck,
      locked: isTabLocked('profile'),
      badge: reportsCount > 0 ? `${reportsCount}` : undefined,
    },
  ];

  const effectiveActiveTab: StudioTabKey = isInsightsDetailRoute ? 'insights' : activeTab;

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] font-sans-ui selection:bg-[#FF5733] selection:text-white flex relative transition-colors duration-200">
      {/* ─── Left Sidebar (Synced 1:1 with Client Sidebar width & tokens) ───── */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-[var(--canvas-surface)] border-r border-[var(--border-hairline)] select-none pb-24">
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-[var(--border-hairline)]">
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-md bg-[#FF5733] text-white flex items-center justify-center group-hover:bg-[#E64522] transition-colors">
              <SonoraLogo className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-display font-bold text-base tracking-tight text-[var(--ink)] block leading-none">
                Sonora
              </span>
              <span className="text-[10px] font-semibold text-[#FF6B4A] tracking-wide block mt-0.5">
                Creator Studio
              </span>
            </div>
          </NavLink>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-subtle)]">
            Quản lý Studio
          </p>
          <nav className="space-y-1 text-[13.5px] font-medium">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = effectiveActiveTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`w-full px-3 py-2 rounded-md flex items-center justify-between gap-2 text-left transition-colors ${
                    item.locked
                      ? 'text-[var(--ink-subtle)] opacity-60 cursor-not-allowed'
                      : isActive
                      ? 'bg-black/[0.07] dark:bg-white/[0.09] text-[var(--ink)] font-semibold cursor-pointer'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] cursor-pointer'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#FF5733]' : ''}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.locked ? (
                    <Lock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  ) : (
                    item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums font-semibold ${
                          isActive
                            ? 'bg-[#FF5733] text-white'
                            : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )
                  )}
                </button>
              );
            })}
          </nav>

          {/* Back to Player & Public Channel */}
          <div className="pt-4 mt-4 border-t border-[var(--border-hairline)] space-y-1">
            <NavLink
              to="/"
              className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13.5px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Về trang nghe nhạc</span>
            </NavLink>

            {user && (
              <NavLink
                to={`/artist/${user.id}`}
                className="flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium text-[var(--ink-muted)] hover:text-[#FF6B4A] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors"
              >
                <span>Kênh công khai</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </NavLink>
            )}
          </div>
        </div>

        {/* Sidebar Footer: Quota + Artist Identity */}
        <div className="p-3 border-t border-[var(--border-hairline)] space-y-2.5 text-xs">
          <div className="p-3 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-card)] space-y-2">
            <div className="flex items-center justify-between">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  isUnlimited
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)]'
                }`}
              >
                {isUnlimited ? 'Artist Pro' : 'Artist Free'}
              </span>
              <span className="text-[11px] font-mono tabular-nums font-medium text-[var(--ink-muted)]">
                {isUnlimited ? 'Không giới hạn' : `${usedMinutes}/60p`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[var(--canvas-subtle)] overflow-hidden">
              <div
                className="h-full bg-[#FF5733] transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
            {!isUnlimited && (
              <button
                onClick={() => navigate('/subscription')}
                className="w-full text-left text-[11px] font-semibold text-[#FF6B4A] hover:underline cursor-pointer"
              >
                Nâng cấp Artist Pro →
              </button>
            )}
          </div>

          <div className="px-2 py-1 flex items-center gap-2.5">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={studioDisplayName}
                className="w-8 h-8 rounded-md object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-md bg-[#FF5733] text-white flex items-center justify-center font-display font-bold text-xs flex-shrink-0">
                {studioDisplayName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--ink)] truncate">{studioDisplayName}</p>
              <p className="text-[10.5px] text-[var(--ink-subtle)] truncate">@{user?.username}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ─── Right Main Column (Shared TopNavbar + Main Stage) ──────────────── */}
      <div
        className={`flex-1 flex flex-col min-w-0 lg:pl-60 transition-[padding] duration-200 ${
          isQueueOpen ? 'xl:pr-[340px]' : ''
        }`}
      >
        <TopNavbar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-44 lg:pb-32">
          <div className="max-w-[1360px] mx-auto space-y-6">
            <Outlet
              context={
                {
                  activeTab,
                  setActiveTab,
                  handleTabChange,
                  dashboardData,
                  loadingDashboard,
                  reloadDashboard,
                  isUnlimited,
                  showToast,
                } satisfies StudioOutletContext
              }
            />
          </div>
        </main>
      </div>

      {/* ─── Mobile Bottom Navigation Bar ───────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass-panel border-t border-[var(--border-hairline)] grid grid-cols-6 text-[10px] font-medium">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = effectiveActiveTab === item.id;
          return (
            <button
              key={`mob-${item.id}`}
              onClick={() => handleTabChange(item.id)}
              className={`py-2 px-1 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                item.locked
                  ? 'text-[var(--ink-subtle)] opacity-50'
                  : isActive
                  ? 'text-[#FF5733]'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full px-0.5">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      {/* Shared Persistent Player, Queue & Lyrics */}
      <QueueDrawer />
      <PlayerBar />
      <LyricsOverlay />

      {toastMessage && (
        <div className="fixed bottom-28 lg:bottom-24 right-6 z-50 glass-panel rounded-lg border border-[#FF5733]/35 shadow-2xl px-4 py-3 text-xs font-medium text-[var(--ink)] flex items-center gap-2.5 animate-modal-pop">
          <Sparkles className="w-4 h-4 text-[#FF6B4A] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
