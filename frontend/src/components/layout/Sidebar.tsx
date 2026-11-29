import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Compass,
  FolderOpen,
  ListMusic,
  Activity,
  ShieldCheck,
  Crown,
  ChevronRight,
  LogIn,
} from 'lucide-react';
import { SonoraLogo } from '../common/SonoraLogo';
import { useAuthStore } from '../../store/useAuthStore';
import { usePlayerStore } from '../../store/usePlayerStore';

export const Sidebar: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { toggleQueue, isQueueOpen, queue } = usePlayerStore();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-md text-[13.5px] font-medium transition-all duration-150 ${
      isActive
        ? 'bg-black/[0.07] dark:bg-white/[0.09] text-[var(--ink)] font-semibold'
        : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
    }`;

  const isProUser = user && (user.role !== 'USER' || user.subscriptionTier === 'ARTIST_PRO');
  const displayName = user
    ? (isProUser ? user.stageName : null) || user.fullName || user.username
    : 'Khách';

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-[var(--canvas-surface)] border-r border-[var(--border-hairline)] select-none pb-24">
        {/* Brand Header (Solid Single Color Logo) */}
        <div className="h-16 px-5 flex items-center">
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-md bg-[#FF5733] text-white flex items-center justify-center group-hover:bg-[#E64522] transition-colors">
              <SonoraLogo className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-[var(--ink)]">
              Sonora
            </span>
          </NavLink>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <NavLink to="/" end className={navLinkClass}>
            <Home className="w-4 h-4" />
            <span>Trang chủ</span>
          </NavLink>

          <NavLink to="/search" className={navLinkClass}>
            <Compass className="w-4 h-4" />
            <span>Khám phá</span>
          </NavLink>

          <NavLink to="/library" className={navLinkClass}>
            <FolderOpen className="w-4 h-4" />
            <span>Thư viện</span>
          </NavLink>

          {isAuthenticated && (
            <NavLink to="/studio" className={navLinkClass}>
              <Activity className="w-4 h-4" />
              <span>{user?.role === 'USER' ? 'Đăng nhạc' : 'Studio Insights'}</span>
            </NavLink>
          )}

          <button
            type="button"
            onClick={toggleQueue}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-all duration-150 cursor-pointer ${
              isQueueOpen
                ? 'bg-black/[0.07] dark:bg-white/[0.09] text-[var(--ink)] font-semibold'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
            }`}
          >
            <span className="flex items-center gap-3">
              <ListMusic className="w-4 h-4" />
              <span>Hàng đợi &amp; Lời</span>
            </span>
            {queue.length > 0 && (
              <span className="text-[11px] font-mono text-[var(--ink-subtle)]">
                {queue.length}
              </span>
            )}
          </button>

          <div className="pt-4 mt-4 border-t border-[var(--border-hairline)] space-y-1">
            <NavLink to="/subscription" className={navLinkClass}>
              <Crown className="w-4 h-4 text-[#FF6B4A]" />
              <span>Sonora Go+ &amp; Pro</span>
            </NavLink>

            {isAuthenticated && user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Admin Portal</span>
              </NavLink>
            )}
          </div>
        </div>

        {/* Bottom User Profile Card */}
        <div className="p-3 border-t border-[var(--border-hairline)]">
          {isAuthenticated && user ? (
            <NavLink
              to="/profile"
              className="flex items-center gap-3 p-2 rounded-md hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors group"
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={displayName}
                  className="w-9 h-9 rounded-md object-cover ring-1 ring-white/15 flex-shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-md bg-[#FF5733] text-white flex items-center justify-center font-display font-bold text-sm flex-shrink-0">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--ink)] truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-[var(--ink-subtle)] truncate">
                  {user.subscriptionTier === 'ARTIST_PRO'
                    ? 'Artist Pro'
                    : user.subscriptionTier === 'GO_PLUS'
                    ? 'Sonora Go+'
                    : user.role === 'ADMIN'
                    ? 'Quản trị viên'
                    : 'Hồ sơ cá nhân'}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--ink-subtle)] group-hover:text-[var(--ink)] transition-colors" />
            </NavLink>
          ) : (
            <NavLink
              to="/login"
              className="flex items-center gap-3 p-2.5 rounded-md bg-[#FF5733]/12 hover:bg-[#FF5733]/20 text-[#FF6B4A] transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span className="text-xs font-semibold">Đăng nhập tài khoản</span>
            </NavLink>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass-panel border-t border-[var(--border-hairline)] px-2 py-1.5 flex items-center justify-around">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 rounded-md text-[10px] font-medium ${
              isActive ? 'text-[#FF5733]' : 'text-[var(--ink-muted)]'
            }`
          }
        >
          <Home className="w-5 h-5" />
          <span>Trang chủ</span>
        </NavLink>
        <NavLink
          to="/search"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 rounded-md text-[10px] font-medium ${
              isActive ? 'text-[#FF5733]' : 'text-[var(--ink-muted)]'
            }`
          }
        >
          <Compass className="w-5 h-5" />
          <span>Khám phá</span>
        </NavLink>
        <NavLink
          to="/library"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 rounded-md text-[10px] font-medium ${
              isActive ? 'text-[#FF5733]' : 'text-[var(--ink-muted)]'
            }`
          }
        >
          <FolderOpen className="w-5 h-5" />
          <span>Thư viện</span>
        </NavLink>
        {isAuthenticated && (
          <NavLink
            to="/studio/analytics"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 rounded-md text-[10px] font-medium ${
                isActive ? 'text-[#FF5733]' : 'text-[var(--ink-muted)]'
              }`
            }
          >
            <Activity className="w-5 h-5" />
            <span>Studio</span>
          </NavLink>
        )}
      </nav>
    </>
  );
};
