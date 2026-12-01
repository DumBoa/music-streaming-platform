import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { SonoraLogo } from '../../components/common/SonoraLogo';
import { useAuthStore } from '../../store/useAuthStore';
import { authApi } from '../../api/authApi';
import { getErrorMessage } from '../../api/axiosClient';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const redirectTo = (location.state as { from?: string } | null)?.from || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setFeedback({ type: 'error', message: 'Vui lòng nhập Email hoặc Tên đăng nhập và Mật khẩu.' });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    try {
      const res = await authApi.login(identifier.trim(), password);
      login(res.token, {
        id: res.id,
        username: res.username,
        email: res.email,
        role: res.role,
        fullName: res.fullName,
        avatarUrl: res.avatarUrl,
        stageName: res.stageName,
        subscriptionTier: res.subscriptionTier,
      });
      setFeedback({ type: 'success', message: 'Đăng nhập thành công! Đang chuyển hướng...' });
      setTimeout(() => navigate(redirectTo, { replace: true }), 350);
    } catch (err) {
      setFeedback({ type: 'error', message: getErrorMessage(err, 'Thông tin đăng nhập không chính xác.') });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Brand Mark (Solid Flat Color, Light Rounding) */}
      <div className="flex flex-col items-center text-center">
        <div className="w-11 h-11 rounded-lg bg-[#FF5733] flex items-center justify-center shadow-md shadow-[#FF5733]/20 mb-3.5">
          <SonoraLogo className="w-6 h-6 text-white" />
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-[26px] text-[var(--ink)] tracking-tight">
          Đăng nhập Sonora
        </h1>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1.5 leading-relaxed max-w-xs">
          Tiếp tục thưởng thức playlist, bài hát yêu thích và không gian âm nhạc của bạn.
        </p>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`w-full mt-5 px-4 py-3 rounded-md text-xs font-medium border text-center transition-all ${
            feedback.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="w-full mt-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-identifier" className="block text-xs font-medium text-[var(--ink-muted)]">
            Email hoặc tên đăng nhập
          </label>
          <div className="relative flex items-center rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] focus-within:border-[#FF5733] focus-within:ring-2 focus-within:ring-[#FF5733]/20 transition-all px-3.5 py-2.5 sm:py-3">
            <Mail className="w-4 h-4 text-[var(--ink-subtle)] shrink-0 mr-2.5" />
            <input
              id="login-identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="name@example.com hoặc username"
              className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
              autoComplete="username"
              required
              autoFocus
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className="block text-xs font-medium text-[var(--ink-muted)]">
            Mật khẩu
          </label>
          <div className="relative flex items-center rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] focus-within:border-[#FF5733] focus-within:ring-2 focus-within:ring-[#FF5733]/20 transition-all px-3.5 py-2.5 sm:py-3">
            <Lock className="w-4 h-4 text-[var(--ink-subtle)] shrink-0 mr-2.5" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none pr-2"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-[var(--ink-subtle)] hover:text-[#FF6B4A] transition-colors p-0.5 cursor-pointer"
              title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="streaming-btn w-full py-3 px-6 text-sm disabled:opacity-60 cursor-pointer mt-2"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              <span>Đang đăng nhập...</span>
            </span>
          ) : (
            <span>Đăng nhập</span>
          )}
        </button>
      </form>

      {/* Bottom Links */}
      <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] w-full text-center text-xs space-y-2.5">
        <div>
          <span className="text-[var(--ink-muted)]">Chưa có tài khoản? </span>
          <NavLink to="/register" className="font-semibold text-[#FF6B4A] hover:text-[#FF8566] transition-colors">
            Đăng ký tài khoản mới
          </NavLink>
        </div>
        <div>
          <NavLink to="/" className="text-xs text-[var(--ink-subtle)] hover:text-[var(--ink)] transition-colors">
            ← Tiếp tục nghe ở chế độ Khách
          </NavLink>
        </div>
      </div>
    </div>
  );
};
