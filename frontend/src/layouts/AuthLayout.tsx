import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { SonoraLogo } from '../components/common/SonoraLogo';
import { useThemeStore } from '../store/useThemeStore';

export const AuthLayout: React.FC = () => {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="min-h-[100dvh] w-full bg-[var(--canvas)] text-[var(--ink)] font-sans-ui flex flex-col justify-between selection:bg-[#FF5733]/30 selection:text-white select-none relative overflow-x-hidden transition-colors duration-200">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[560px] h-[340px] rounded-full bg-[#FF5733]/12 blur-[130px]" />
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 flex items-center justify-between gap-3">
        <NavLink
          to="/"
          className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-[var(--canvas-card)]/90 backdrop-blur-md border border-[var(--border-hairline)] hover:border-[#FF5733]/40 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại trang chủ</span>
        </NavLink>

        <div className="flex items-center gap-2">
          <NavLink
            to="/"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[var(--canvas-card)]/90 backdrop-blur-md border border-[var(--border-hairline)] text-xs font-semibold text-[var(--ink)]"
          >
            <span className="w-5 h-5 rounded bg-[#FF5733] text-white flex items-center justify-center">
              <SonoraLogo className="w-3.5 h-3.5" />
            </span>
            <span>Sonora</span>
          </NavLink>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-md bg-[var(--canvas-card)]/90 backdrop-blur-md border border-[var(--border-hairline)] hover:border-[#FF5733]/40 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-all cursor-pointer"
            title={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#FF5733]" />}
          </button>
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-[430px] glass-panel rounded-lg p-6 sm:p-8 shadow-[var(--shadow-soft)] animate-modal-pop">
          <Outlet />
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-6 text-center text-xs text-[var(--ink-subtle)]">
        <span>&copy; {new Date().getFullYear()} Sonora • Nền tảng nghe nhạc trực tuyến</span>
      </footer>
    </div>
  );
};
