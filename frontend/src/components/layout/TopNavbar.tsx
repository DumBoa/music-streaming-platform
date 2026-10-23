import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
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
  Crown
} from 'lucide-react';
import { MOCK_NOTIFICATIONS } from '../../data/mockMusicData';

interface TopNavbarProps {
  onOpenAuth?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ onOpenAuth }) => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Handle outside click to close popovers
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
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F5F2EB]/90 backdrop-blur-md border-b border-[#E7E2D6] px-4 md:px-8 lg:px-12 py-3.5 transition-all">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        
        {/* Left: Brand Identity & Primary Nav */}
        <div className="flex items-center gap-8">
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[#1A1815] text-[#F5F2EB] flex items-center justify-center font-serif-display font-bold text-sm tracking-wider shadow-sm group-hover:rotate-12 transition-transform">
              S
            </div>
            <div className="flex flex-col">
              <span className="font-serif-display font-bold text-xl tracking-[0.14em] text-[#1A1815] leading-none">
                SONORA
              </span>
              <span className="text-[9px] font-mono tracking-widest text-[#8C877D] uppercase mt-0.5">
                Sound Archives
              </span>
            </div>
          </NavLink>

          <nav className="hidden md:flex items-center gap-1 text-[13.5px] font-medium text-[#655F54]">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-full transition-all ${
                  isActive
                    ? 'text-[#1A1815] bg-[#EAE5DA] font-semibold'
                    : 'hover:text-[#1A1815] hover:bg-[#EAE5DA]/50'
                }`
              }
            >
              Khám phá
            </NavLink>
            <NavLink
              to="/search"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-full transition-all ${
                  isActive
                    ? 'text-[#1A1815] bg-[#EAE5DA] font-semibold'
                    : 'hover:text-[#1A1815] hover:bg-[#EAE5DA]/50'
                }`
              }
            >
              Tìm kiếm & Thể loại
            </NavLink>
            <NavLink
              to="/library"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-full transition-all ${
                  isActive
                    ? 'text-[#1A1815] bg-[#EAE5DA] font-semibold'
                    : 'hover:text-[#1A1815] hover:bg-[#EAE5DA]/50'
                }`
              }
            >
              Thư viện
            </NavLink>
          </nav>
        </div>

        {/* Center: Search Bar with Command Indicator */}
        <div className="flex-1 max-w-md mx-2 sm:mx-6">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="w-4 h-4 text-[#8C877D] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm bài hát, nghệ sĩ, đĩa than hoặc thể loại..."
              className="w-full bg-white/70 border border-[#DDD6C8] hover:border-[#BFB6A4] focus:border-[#1A1815] rounded-full pl-10 pr-14 py-2 text-[13px] text-[#1A1815] placeholder:text-[#9B958A] focus:outline-none focus:bg-white shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-0.5 rounded-full hover:bg-neutral-200 text-[#8C877D]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="hidden sm:inline-flex items-center absolute right-3 px-1.5 py-0.5 rounded bg-[#EAE5DA] text-[10.5px] font-mono text-[#6A655C]">
                ⌘ K
              </span>
            )}
          </form>
        </div>

        {/* Right: Creator Studio shortcut, Notifications, User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Creator Studio & Subscription shortcuts */}
          <NavLink
            to="/subscription"
            className="hidden lg:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#D8D1C3] bg-white/50 hover:bg-white text-[12.5px] font-medium text-[#4A453C] hover:text-[#1A1815] transition-all shadow-sm"
          >
            <Crown className="w-3.5 h-3.5 text-[#C25E38]" />
            <span>Nâng cấp Artist</span>
          </NavLink>

          <NavLink
            to="/studio/analytics"
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1A1815] text-[#F5F2EB] hover:bg-[#322F2A] text-[12.5px] font-medium transition-all shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Studio</span>
          </NavLink>

          {/* Notifications Popover */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-full hover:bg-[#EAE5DA] text-[#4A453C] hover:text-[#1A1815] transition-colors"
              title="Thông báo hệ thống"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C25E38] ring-2 ring-[#F5F2EB]" />
              )}
            </button>

            {/* Notification Dropdown Menu */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#FDFBF7] border border-[#DDD6C8] rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-3 border-b border-[#EAE5DA] flex items-center justify-between bg-white/60">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#1A1815]">Thông báo</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-[#C25E38]/15 text-[#C25E38] text-[11px] font-mono font-bold">
                        {unreadCount} mới
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-[12px] text-[#8C877D] hover:text-[#1A1815] transition-colors"
                    >
                      Đọc tất cả
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[#EAE5DA]/60">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3.5 hover:bg-[#F3EFE6] transition-colors cursor-pointer ${
                        !item.isRead ? 'bg-[#FAF7F0]' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-[#C25E38] mt-1.5 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-[13px] font-semibold text-[#1A1815] leading-snug">
                            {item.title}
                          </p>
                          <p className="text-[12px] text-[#655F54] mt-0.5 leading-relaxed">
                            {item.message}
                          </p>
                          <span className="text-[11px] font-mono text-[#9B958A] mt-1 block">
                            {item.time}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-2.5 bg-white/70 border-t border-[#EAE5DA] text-center">
                  <NavLink
                    to="/settings"
                    onClick={() => setShowNotifications(false)}
                    className="text-[12px] font-medium text-[#1A1815] hover:underline"
                  >
                    Tùy chỉnh nhận thông báo →
                  </NavLink>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar & Menu */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-1 rounded-full border border-[#D8D1C3] hover:border-[#1A1815] focus:outline-none focus:ring-2 focus:ring-[#1A1815]/20 transition-all bg-white/60"
            >
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
                alt="Avatar"
                className="w-7 h-7 rounded-full object-cover"
              />
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-[#FDFBF7] border border-[#DDD6C8] rounded-2xl shadow-xl z-50 overflow-hidden p-1.5 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3.5 py-3 border-b border-[#EAE5DA] mb-1">
                  <p className="text-sm font-semibold text-[#1A1815]">An Vũ (Listener)</p>
                  <p className="text-[11.5px] font-mono text-[#8C877D] truncate">anvu.analog@sonora.audio</p>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#C25E38]/10 text-[#C25E38] text-[11px] font-medium">
                    <Sparkles className="w-3 h-3" />
                    <span>Member & Audio Club</span>
                  </div>
                </div>

                <div className="space-y-0.5 text-[13px] text-[#4A453C]">
                  <NavLink
                    to="/library"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F3EFE6] hover:text-[#1A1815] transition-colors"
                  >
                    <Disc3 className="w-4 h-4 text-[#8C877D]" />
                    <span>Thư viện cá nhân</span>
                  </NavLink>

                  <NavLink
                    to="/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F3EFE6] hover:text-[#1A1815] transition-colors"
                  >
                    <User className="w-4 h-4 text-[#8C877D]" />
                    <span>Cài đặt tài khoản</span>
                  </NavLink>

                  <NavLink
                    to="/studio/analytics"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F3EFE6] hover:text-[#1A1815] transition-colors"
                  >
                    <Sliders className="w-4 h-4 text-[#8C877D]" />
                    <span>Artist Studio Portal</span>
                  </NavLink>

                  <NavLink
                    to="/admin/moderation"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F3EFE6] hover:text-[#1A1815] transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#8C877D]" />
                    <span>Admin Moderation</span>
                  </NavLink>
                </div>

                <div className="border-t border-[#EAE5DA] mt-1.5 pt-1.5">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      if (onOpenAuth) onOpenAuth();
                      else navigate('/login');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-red-700 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất / Chuyển tài khoản</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};
