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
    <>
      {/* ─── Top Swiss Technical Bulletin Ticker ────────────────────────── */}
      <div className="bg-[#0D0D0D] text-[#F4F3EE] px-4 md:px-8 py-1.5 flex items-center justify-between text-[11px] font-mono tracking-wider border-b border-[#0D0D0D] select-none">
        <div className="flex items-center gap-3">
          <span className="inline-block w-2 h-2 bg-[#FF3700]" />
          <span className="font-bold tracking-widest text-[#FF3700]">SONORA SOUND SYSTEM</span>
          <span className="hidden sm:inline text-white/40">/</span>
          <span className="hidden sm:inline text-white/70">CATALOGUE ARCHIVE // 2025.VOL-1</span>
        </div>
        <div className="flex items-center gap-4 text-white/70">
          <span className="hidden md:inline">HI-RES AUDIO 24-BIT / 96KHZ MASTER</span>
          <span className="hidden lg:inline text-white/40">•</span>
          <span className="text-[#FF3700] font-bold">LOSSLESS STEREO</span>
        </div>
      </div>

      {/* ─── Main Sticky Header Navigation ──────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-[#F4F3EE]/95 backdrop-blur-sm border-b-2 border-[#0D0D0D] px-4 md:px-8 py-3 transition-all select-none">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          
          {/* Left: Brand Identity & Primary Nav */}
          <div className="flex items-center gap-6 lg:gap-8">
            <NavLink to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 bg-[#0D0D0D] text-[#F4F3EE] flex items-center justify-center font-display font-black text-base border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#FF3700] group-hover:bg-[#FF3700] group-hover:text-[#0D0D0D] transition-all">
                S
              </div>
              <div className="flex flex-col">
                <span className="font-display font-black text-xl tracking-tighter text-[#0D0D0D] leading-none">
                  SONORA
                </span>
                <span className="text-[9px] font-mono font-bold tracking-widest text-[#525049] uppercase mt-0.5">
                  SWISS ARCHIVE
                </span>
              </div>
            </NavLink>

            <nav className="hidden md:flex items-center gap-1.5 text-xs font-display">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `px-3 py-1.5 uppercase font-bold tracking-wider transition-all duration-140 active:translate-x-0.5 active:translate-y-0.5 ${
                    isActive
                      ? 'bg-[#0D0D0D] text-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#FF3700]'
                      : 'text-[#0D0D0D] hover:bg-black/5 border-2 border-transparent hover:border-[#0D0D0D]/20'
                  }`
                }
              >
                Khám phá
              </NavLink>
              <NavLink
                to="/search"
                className={({ isActive }) =>
                  `px-3 py-1.5 uppercase font-bold tracking-wider transition-all duration-140 active:translate-x-0.5 active:translate-y-0.5 ${
                    isActive
                      ? 'bg-[#0D0D0D] text-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#FF3700]'
                      : 'text-[#0D0D0D] hover:bg-black/5 border-2 border-transparent hover:border-[#0D0D0D]/20'
                  }`
                }
              >
                Tìm kiếm & Thể loại
              </NavLink>
              <NavLink
                to="/library"
                className={({ isActive }) =>
                  `px-3 py-1.5 uppercase font-bold tracking-wider transition-all duration-140 active:translate-x-0.5 active:translate-y-0.5 ${
                    isActive
                      ? 'bg-[#0D0D0D] text-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#FF3700]'
                      : 'text-[#0D0D0D] hover:bg-black/5 border-2 border-transparent hover:border-[#0D0D0D]/20'
                  }`
                }
              >
                Thư viện
              </NavLink>
            </nav>
          </div>

          {/* Center: Neo-Brutalist Search Bar */}
          <div className="flex-1 max-w-md mx-2 sm:mx-6">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="w-4 h-4 text-[#0D0D0D] absolute left-3.5 pointer-events-none stroke-[2.5]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tác phẩm, nghệ sĩ, catalog hoặc thể loại..."
                className="w-full bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] focus:shadow-[3px_3px_0px_#FF3700] pl-10 pr-14 py-2 text-xs font-mono font-medium text-[#0D0D0D] placeholder:text-[#828075] focus:outline-none transition-[box-shadow,border-color] duration-140"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 p-0.5 hover:bg-neutral-200 text-[#0D0D0D] active:scale-95 transition-transform duration-100"
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              ) : (
                <span className="hidden sm:inline-flex items-center absolute right-2.5 px-1.5 py-0.5 border border-[#0D0D0D] bg-[#F4F3EE] text-[10px] font-mono font-bold text-[#0D0D0D]">
                  ⌘ K
                </span>
              )}
            </form>
          </div>

          {/* Right: Creator Studio shortcut, Notifications, User Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            <NavLink
              to="/subscription"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] hover:bg-[#FF3700] hover:text-[#0D0D0D] text-xs font-mono uppercase font-bold tracking-wider transition-all duration-140 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Crown className="w-3.5 h-3.5 text-[#FF3700]" />
              <span>Nâng cấp Artist</span>
            </NavLink>

            <NavLink
              to="/studio/analytics"
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0D0D0D] text-[#F4F3EE] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#FF3700] hover:bg-[#FF3700] hover:text-[#0D0D0D] text-xs font-mono uppercase font-bold tracking-wider transition-all duration-140 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Studio</span>
            </NavLink>

            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] hover:bg-[#FF3700] text-[#0D0D0D] transition-all duration-140 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                title="Thông báo hệ thống"
              >
                <Bell className="w-4 h-4 stroke-[2.2]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#FF3700] border border-[#0D0D0D] animate-pulse" />
                )}
              </button>

              {/* Notification Dropdown Menu */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] z-50 overflow-hidden animate-modal-pop">
                  <div className="px-4 py-3 border-b-2 border-[#0D0D0D] flex items-center justify-between bg-[#F4F3EE]">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-xs uppercase tracking-wider text-[#0D0D0D]">
                        Thông báo hệ thống
                      </span>
                      {unreadCount > 0 && (
                        <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-[#0D0D0D]">
                          {unreadCount} mới
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-[11px] font-mono text-[#0D0D0D] underline hover:text-[#FF3700] transition-colors"
                      >
                        Đọc tất cả
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y border-b-2 border-[#0D0D0D]">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3.5 hover:bg-[#F4F3EE] transition-colors duration-120 cursor-pointer ${
                          !item.isRead ? 'bg-[#FFF9F5]' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 bg-[#FF3700] mt-1.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-xs font-bold text-[#0D0D0D] font-display">
                              {item.title}
                            </p>
                            <p className="text-[12px] text-[#525049] mt-0.5 leading-relaxed font-sans-ui">
                              {item.message}
                            </p>
                            <span className="text-[10px] font-mono text-[#828075] mt-1 block">
                              {item.time}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-2.5 bg-[#F4F3EE] text-center">
                    <NavLink
                      to="/settings"
                      onClick={() => setShowNotifications(false)}
                      className="text-xs font-mono font-bold text-[#0D0D0D] hover:text-[#FF3700] transition-colors"
                    >
                      [ Tùy chỉnh nhận thông báo ]
                    </NavLink>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Avatar & Menu */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center p-0.5 border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] hover:shadow-[3px_3px_0px_#FF3700] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-140 bg-white"
                title="Tài khoản cá nhân"
              >
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
                  alt="Avatar"
                  className="w-7 h-7 object-cover"
                />
              </button>

              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] z-50 p-2 animate-modal-pop">
                  <div className="p-3 border-b-2 border-[#0D0D0D] mb-1 bg-[#F4F3EE]">
                    <p className="text-xs font-bold font-display text-[#0D0D0D] uppercase tracking-wide">
                      An Vũ [Listener]
                    </p>
                    <p className="text-[10.5px] font-mono text-[#525049] truncate">
                      anvu.analog@sonora.audio
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 neo-badge bg-[#FF3700] text-[#0D0D0D]">
                      <Sparkles className="w-3 h-3" />
                      <span>Audio Club Member</span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs font-display">
                    <NavLink
                      to="/library"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 font-semibold hover:bg-[#0D0D0D] hover:text-[#F4F3EE] active:translate-x-0.5 transition-all duration-120"
                    >
                      <Disc3 className="w-4 h-4 text-[#FF3700]" />
                      <span>Thư viện cá nhân</span>
                    </NavLink>

                    <NavLink
                      to="/settings"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 font-semibold hover:bg-[#0D0D0D] hover:text-[#F4F3EE] active:translate-x-0.5 transition-all duration-120"
                    >
                      <User className="w-4 h-4 text-[#FF3700]" />
                      <span>Cài đặt tài khoản</span>
                    </NavLink>

                    <NavLink
                      to="/studio/analytics"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 font-semibold hover:bg-[#0D0D0D] hover:text-[#F4F3EE] active:translate-x-0.5 transition-all duration-120"
                    >
                      <Sliders className="w-4 h-4 text-[#FF3700]" />
                      <span>Artist Studio Portal</span>
                    </NavLink>

                    <NavLink
                      to="/admin/moderation"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 font-semibold hover:bg-[#0D0D0D] hover:text-[#F4F3EE] active:translate-x-0.5 transition-all duration-120"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#FF3700]" />
                      <span>Admin Moderation</span>
                    </NavLink>
                  </div>

                  <div className="border-t-2 border-[#0D0D0D] mt-2 pt-1">
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        if (onOpenAuth) onOpenAuth();
                        else navigate('/login');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-600 hover:text-white active:translate-x-0.5 transition-all duration-120"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Đăng xuất tài khoản</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </header>
    </>
  );
};
