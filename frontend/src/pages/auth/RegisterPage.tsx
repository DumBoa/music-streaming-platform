import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { SonoraLogo } from '../../components/common/SonoraLogo';
import { useAuthStore } from '../../store/useAuthStore';
import { authApi } from '../../api/authApi';
import { getErrorMessage } from '../../api/axiosClient';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password) {
      setFeedback({ type: 'error', message: 'Vui lòng điền đầy đủ Tên đăng nhập, Email và Mật khẩu.' });
      return;
    }
    if (password.length < 6) {
      setFeedback({ type: 'error', message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    try {
      const res = await authApi.register({
        fullName: fullName.trim() || username.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
      });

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

      setFeedback({
        type: 'success',
        message: 'Đăng ký thành công! Đang đưa bạn vào hệ thống...',
      });
      setTimeout(() => navigate('/', { replace: true }), 400);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(err, 'Không thể tạo tài khoản. Vui lòng kiểm tra lại thông tin.'),
      });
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
          Tạo tài khoản Sonora
        </h1>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1.5 leading-relaxed max-w-xs">
          Khám phá kho nhạc đa thể loại, tạo playlist riêng và theo dõi nghệ sĩ yêu thích.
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

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="w-full mt-6 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="reg-fullname" className="block text-xs font-medium text-[var(--ink-muted)]">
              Tên hiển thị
            </label>
            <div className="relative flex items-center rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] focus-within:border-[#FF5733] focus-within:ring-2 focus-within:ring-[#FF5733]/20 transition-all px-3.5 py-2.5">
              <User className="w-4 h-4 text-[var(--ink-subtle)] shrink-0 mr-2" />
              <input
                id="reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="VD: Minh Anh"
                className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-username" className="block text-xs font-medium text-[var(--ink-muted)]">
              Tên đăng nhập *
            </label>
            <div className="relative flex items-center rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] focus-within:border-[#FF5733] focus-within:ring-2 focus-within:ring-[#FF5733]/20 transition-all px-3.5 py-2.5">
              <input
                id="reg-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
                className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
                autoComplete="username"
                required
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-email" className="block text-xs font-medium text-[var(--ink-muted)]">
            Địa chỉ Email *
          </label>
          <div className="relative flex items-center rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] focus-within:border-[#FF5733] focus-within:ring-2 focus-within:ring-[#FF5733]/20 transition-all px-3.5 py-2.5 sm:py-3">
            <Mail className="w-4 h-4 text-[var(--ink-subtle)] shrink-0 mr-2.5" />
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-password" className="block text-xs font-medium text-[var(--ink-muted)]">
            Mật khẩu *
          </label>
          <div className="relative flex items-center rounded-md border border-[var(--border-ink)] bg-[var(--canvas-surface)] focus-within:border-[#FF5733] focus-within:ring-2 focus-within:ring-[#FF5733]/20 transition-all px-3.5 py-2.5 sm:py-3">
            <Lock className="w-4 h-4 text-[var(--ink-subtle)] shrink-0 mr-2.5" />
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none pr-2"
              autoComplete="new-password"
              required
              minLength={6}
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
          {isLoading ? 'Đang tạo tài khoản...' : 'Đăng ký ngay'}
        </button>
      </form>

      {/* Switch to Login */}
      <div className="text-center pt-5 mt-6 border-t border-[var(--border-hairline)] w-full text-xs">
        <span className="text-[var(--ink-muted)]">Đã có tài khoản? </span>
        <NavLink
          to="/login"
          className="font-semibold text-[#FF6B4A] hover:text-[#FF8566] transition-colors"
        >
          Đăng nhập ngay →
        </NavLink>
      </div>
    </div>
  );
};
