import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Bell,
  Sparkles,
  Disc3,
  Sliders,
  ShieldCheck,
  User,
  LogOut,
  X,
  Crown,
  Sun,
  Moon,
  Settings,
} from 'lucide-react';
import { SonoraLogo } from '../common/SonoraLogo';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuthStore } from '../../store/useAuthStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import { musicApi, type ApiNotification } from '../../api/musicApi';
import { Pagination, usePagination } from '../common/Pagination';

interface TopNavbarProps {
  onOpenAuth?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ onOpenAuth }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isSearchPage = location.pathname === '/search';
  const { theme, toggleTheme } = useThemeStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { setLikedSongIds } = usePlayerStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const notifPager = usePagination(notifications, 5, showNotifications ? 'open' : 'closed');

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setLikedSongIds([]);
      return;
    }
    musicApi.getNotifications().then(setNotifications).catch(() => {});
    musicApi.getLibrary().then((lib) => setLikedSongIds(lib.likedTrackIds || [])).catch(() => {});
  }, [isAuthenticated, setLikedSongIds]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const heroInput = document.getElementById('archive-hero-search-input') as HTMLInputElement | null;
        if (heroInput) {
          heroInput.focus();
          heroInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          navigate('/search');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (isAuthenticated) {
      musicApi.markAllNotificationsRead().catch(() => {});
    }
  };

  return (
    <header className="sticky top-0 z-20 h-16 glass-panel border-b border-[var(--border-hairline)] px-4 md:px-8 flex items-center justify-between gap-4 select-none">
      {/* Left: Mobile Brand Logo + Search Bar */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <NavLink to="/" className="lg:hidden flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-md bg-[#FF5733] text-white flex items-center justify-center">
            <SonoraLogo className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-[var(--ink)] hidden sm:inline">
            Sonora
          </span>
        </NavLink>

        {isSearchPage ? (
          <button
            type="button"
            onClick={() => {
              const heroInput = document.getElementById('archive-hero-search-input') as HTMLInputElement | null;
              if (heroInput) {
                heroInput.focus();
                heroInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-hairline)] hover:border-[#FF5733]/40 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-all cursor-pointer"
            title="Tập trung vào ô tìm kiếm (⌘K)"
          >
            <Search className="w-3.5 h-3.5 text-[#FF6B4A]" />
            <span className="hidden sm:inline">Đang ở chế độ tìm kiếm</span>
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--canvas-card)] border border-[var(--border-hairline)] text-[10px] font-mono text-[var(--ink-subtle)]">
              ⌘K
            </kbd>
          </button>
        ) : (
          <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full max-w-md">
            <Search className="w-4 h-4 text-[var(--ink-subtle)] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm bài hát, nghệ sĩ, album hoặc thể loại..."
              className="w-full rounded-md bg-[var(--canvas-subtle)] border border-[var(--border-hairline)] focus:border-[#FF5733]/60 focus:ring-2 focus:ring-[#FF5733]/20 pl-10 pr-14 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 p-1 rounded hover:bg-[var(--canvas-hover)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center absolute right-2.5 px-1.5 py-0.5 rounded border border-[var(--border-hairline)] bg-[var(--canvas-card)] text-[10px] font-mono text-[var(--ink-subtle)]">
                ⌘K
              </kbd>
            )}
          </form>
        )}
      </div>

      {/* Right: Actions, Theme Toggle, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {(!isAuthenticated ||
          (user?.role === 'USER' &&
            user?.subscriptionTier !== 'GO_PLUS' &&
            user?.subscriptionTier !== 'ARTIST_PRO')) && (
          <NavLink
            to="/subscription"
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FF5733]/12 hover:bg-[#FF5733]/20 border border-[#FF5733]/30 text-[#FF6B4A] text-xs font-semibold transition-all"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>Nâng cấp Go+</span>
          </NavLink>
        )}

        {isAuthenticated && (
          <NavLink
            to="/studio"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--canvas-subtle)] hover:bg-[var(--canvas-hover)] border border-[var(--border-hairline)] text-xs font-semibold text-[var(--ink)] transition-all"
          >
            <Sliders className="w-3.5 h-3.5 text-[#FF6B4A]" />
            <span>{user?.role === 'USER' ? 'Đăng nhạc' : 'Studio'}</span>
          </NavLink>
        )}

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-md bg-[var(--canvas-subtle)] hover:bg-[var(--canvas-hover)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-all cursor-pointer"
          title={theme === 'dark' ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-[#FF5733]" />
          )}
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-md bg-[var(--canvas-subtle)] hover:bg-[var(--canvas-hover)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-all cursor-pointer"
            title="Thông báo"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF5733] ring-2 ring-[var(--canvas-surface)]" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg bg-[var(--canvas-card)] border border-[var(--border-ink)] shadow-2xl z-50 overflow-hidden animate-modal-pop">
              <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-sm text-[var(--ink)]">
                    Thông báo
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded bg-[#FF5733]/15 text-[#FF6B4A] text-[11px] font-semibold">
                      {unreadCount} mới
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs font-medium text-[#FF6B4A] hover:text-[#FF8566] transition-colors cursor-pointer"
                  >
                    Đọc tất cả
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-hairline)]">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[var(--ink-muted)]">
                    {isAuthenticated ? 'Chưa có thông báo nào.' : 'Đăng nhập để nhận thông báo mới.'}
                  </div>
                ) : (
                  <>
                    {notifPager.pagedItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          if (item.linkUrl) {
                            setShowNotifications(false);
                            navigate(item.linkUrl);
                          }
                        }}
                        className={`p-3.5 hover:bg-[var(--canvas-hover)] transition-colors cursor-pointer ${
                          !item.isRead ? 'bg-[#FF5733]/5' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                              !item.isRead ? 'bg-[#FF5733]' : 'bg-[var(--ink-subtle)]/40'
                            }`}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[var(--ink)]">
                              {item.title}
                            </p>
                            <p className="text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed">
                              {item.message}
                            </p>
                            <span className="text-[10px] font-mono text-[var(--ink-subtle)] mt-1 block">
                              {new Date(item.createdAt).toLocaleString('vi-VN')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {notifications.length > notifPager.pageSize && (
                      <div className="px-3 pb-2">
                        <Pagination
                          page={notifPager.page}
                          totalItems={notifPager.totalItems}
                          pageSize={notifPager.pageSize}
                          onPageChange={notifPager.setPage}
                        />
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="p-2.5 border-t border-[var(--border-hairline)] text-center bg-[var(--canvas-surface)]">
                <NavLink
                  to="/settings"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs font-medium text-[var(--ink-muted)] hover:text-[#FF6B4A] transition-colors"
                >
                  Tùy chỉnh thông báo
                </NavLink>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar & Menu OR Auth buttons */}
        {isAuthenticated && user ? (
          (() => {
            const isProUser = user.role !== 'USER' || user.subscriptionTier === 'ARTIST_PRO';
            const displayUserName = (isProUser ? user.stageName : null) || user.fullName || user.username;
            return (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 p-1 pr-2.5 rounded-md bg-[var(--canvas-subtle)] hover:bg-[var(--canvas-hover)] border border-[var(--border-hairline)] transition-all cursor-pointer"
                  title="Tài khoản cá nhân"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayUserName}
                      className="w-7 h-7 rounded object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded bg-[#FF5733] text-white flex items-center justify-center font-display font-bold text-xs uppercase">
                      {displayUserName.slice(0, 1)}
                    </div>
                  )}
                  <span className="hidden xl:inline text-xs font-semibold text-[var(--ink)] max-w-[110px] truncate">
                    {displayUserName}
                  </span>
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-64 rounded-lg bg-[var(--canvas-card)] border border-[var(--border-ink)] shadow-2xl z-50 p-2 animate-modal-pop">
                    <div className="p-3 rounded-md bg-[var(--canvas-subtle)] mb-1.5">
                      <p className="text-sm font-bold font-display text-[var(--ink)] truncate">
                        {displayUserName}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                        {user.email}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FF5733]/15 text-[#FF6B4A] text-[10px] font-semibold">
                          <Sparkles className="w-3 h-3" />
                          <span>{user.role}{user.subscriptionTier === 'ARTIST_PRO' ? ' • PRO' : ''}</span>
                        </span>
                        {user.subscriptionTier === 'GO_PLUS' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-semibold">
                            GO+
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-0.5 text-sm">
                      <NavLink
                        to="/profile"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-[var(--ink)] hover:bg-[var(--canvas-hover)] transition-colors"
                      >
                        <User className="w-4 h-4 text-[var(--ink-muted)]" />
                        <span>Hồ sơ cá nhân</span>
                      </NavLink>

                      <NavLink
                        to="/library"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-[var(--ink)] hover:bg-[var(--canvas-hover)] transition-colors"
                      >
                        <Disc3 className="w-4 h-4 text-[var(--ink-muted)]" />
                        <span>Thư viện cá nhân</span>
                      </NavLink>

                      <NavLink
                        to="/settings"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-[var(--ink)] hover:bg-[var(--canvas-hover)] transition-colors"
                      >
                        <Settings className="w-4 h-4 text-[var(--ink-muted)]" />
                        <span>Cài đặt tài khoản</span>
                      </NavLink>

                      <NavLink
                        to="/studio"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-[var(--ink)] hover:bg-[var(--canvas-hover)] transition-colors"
                      >
                        <Sliders className="w-4 h-4 text-[#FF6B4A]" />
                        <span>{user.role === 'USER' ? 'Studio Đăng nhạc' : 'Artist Studio'}</span>
                      </NavLink>

                      {user.role === 'ADMIN' && (
                        <NavLink
                          to="/admin"
                          onClick={() => setShowProfileMenu(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-[var(--ink)] hover:bg-[var(--canvas-hover)] transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span>Admin Portal</span>
                        </NavLink>
                      )}
                    </div>

                    <div className="border-t border-[var(--border-hairline)] mt-2 pt-1.5">
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          logout();
                          if (onOpenAuth) onOpenAuth();
                          else navigate('/login');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()
        ) : (
          <div className="flex items-center gap-2">
            <NavLink
              to="/login"
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-[var(--ink)] hover:bg-[var(--canvas-hover)] transition-colors"
            >
              Đăng nhập
            </NavLink>
            <NavLink
              to="/register"
              className="hidden sm:inline-flex streaming-btn px-3.5 py-1.5 text-xs"
            >
              Đăng ký
            </NavLink>
          </div>
        )}
      </div>
    </header>
  );
};
