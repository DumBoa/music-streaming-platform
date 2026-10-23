import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Headphones, Sparkles } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setFeedback({ type: 'error', message: 'Vui lòng nhập Email hoặc Tên đăng nhập và Mật khẩu.' });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    // Simulate login
    setTimeout(() => {
      setIsLoading(false);
      const dummyUser = {
        id: 4821,
        username: identifier.includes('@') ? identifier.split('@')[0] : identifier,
        email: identifier.includes('@') ? identifier : `${identifier}@sonora.audio`,
        role: 'USER',
      };
      login('snr_jwt_session_token_analog_96khz', dummyUser);
      setFeedback({ type: 'success', message: 'Đăng nhập thành công! Bắt đầu phiên nghe...' });
      setTimeout(() => navigate('/'), 600);
    }, 600);
  };

  const handleQuickDemo = () => {
    setIdentifier('audionaut_sonora');
    setPassword('analog-groove-2025');
    setFeedback({ type: 'success', message: 'Đã điền tài khoản mẫu. Nhấn BẮT ĐẦU NGHE để tiếp tục!' });
  };

  const handleSocialLogin = (provider: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      login(`snr_${provider.toLowerCase()}_token`, {
        id: 9912,
        username: `${provider.toLowerCase()}_listener`,
        email: `listener@${provider.toLowerCase()}.com`,
        role: 'USER'
      });
      navigate('/');
    }, 500);
  };

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center">
      
      {/* ─── 1. Brand Logo: SONARA ────────────────────────────────────────── */}
      <div className="text-center">
        <h2 className="font-serif-display font-black tracking-[0.14em] text-3xl sm:text-4xl text-[#1E1B18] uppercase">
          SONARA
        </h2>
      </div>

      {/* ─── 2. Title & Subtitle ───────────────────────────────────────────── */}
      <div className="text-center mt-6 sm:mt-8 mb-6 sm:mb-8">
        <h1 className="font-serif-display font-extrabold italic text-2xl sm:text-[32px] text-[#1E1B18] tracking-tight leading-tight">
          Chào mừng quay lại
        </h1>
        <p className="font-serif-display text-sm sm:text-base text-[#4A453E] font-medium mt-1.5">
          Nơi giai điệu bắt đầu.
        </p>
      </div>

      {/* Feedback Message */}
      {feedback && (
        <div
          className={`w-full mb-4 p-3 rounded-xl text-xs font-medium border text-center transition-all ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-300 text-red-800'
              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* ─── 3. Main Login Form ────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="w-full space-y-4">
        {/* Email or Username Field */}
        <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all shadow-[0_2px_4px_rgba(0,0,0,0.03)] px-4 py-3 sm:py-3.5">
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Email hoặc tên đăng nhập"
            className="w-full bg-transparent text-sm sm:text-base text-[#1E1B18] placeholder:text-[#655F54] focus:outline-none pr-3"
            required
            autoFocus
          />
          <Headphones className="w-5 h-5 text-[#1E1B18] shrink-0" />
        </div>

        {/* Password Field */}
        <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all shadow-[0_2px_4px_rgba(0,0,0,0.03)] px-4 py-3 sm:py-3.5">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu"
            className="w-full bg-transparent text-sm sm:text-base text-[#1E1B18] placeholder:text-[#655F54] focus:outline-none pr-3"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-[#1E1B18] hover:text-[#D25828] transition-colors p-0.5 cursor-pointer"
            title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
        </div>

        {/* Forgot password link */}
        <div className="flex justify-end pt-0.5">
          <NavLink
            to="/reset-password"
            className="text-xs font-mono text-[#655F54] hover:text-[#1E1B18] hover:underline"
          >
            Quên mật khẩu?
          </NavLink>
        </div>

        {/* ─── 4. Distinctive Two-Tone Submit Button ──────────────────────────── */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-2xl overflow-hidden flex items-stretch border-2 border-[#1E1B18] shadow-[0_3px_0_#1E1B18] hover:shadow-[0_1px_0_#1E1B18] hover:translate-y-0.5 active:translate-y-1 active:shadow-none transition-all cursor-pointer group mt-2 disabled:opacity-60"
        >
          {/* Left Terracotta / Burnt Orange Block */}
          <div className="bg-[#D25828] w-14 sm:w-16 flex items-center justify-center shrink-0 border-r-2 border-[#1E1B18] group-hover:brightness-105 transition-all">
            {isLoading && (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            )}
          </div>

          {/* Right Dark Charcoal Block */}
          <div className="bg-[#23201D] flex-1 py-3.5 sm:py-4 px-4 text-center font-bold tracking-[0.12em] text-white uppercase text-sm sm:text-base font-sans-ui group-hover:bg-[#332E2A] transition-all flex items-center justify-center">
            {isLoading ? 'ĐANG KẾT NỐI...' : 'BẮT ĐẦU NGHE'}
          </div>
        </button>
      </form>

      {/* ─── 5. Fast Social Login: Đăng nhập đầu nhanh ─────────────────────── */}
      <div className="mt-8 text-center w-full">
        <p className="text-xs sm:text-sm font-sans-ui font-medium text-[#4A453E] mb-3">
          Đăng nhập đầu nhanh
        </p>

        {/* Social Icons matching the user's reference */}
        <div className="flex items-center justify-center gap-4">
          {/* Google Icon (Stylized G) */}
          <button
            type="button"
            onClick={() => handleSocialLogin('Google')}
            className="w-11 h-11 rounded-full bg-[#1E1B18] text-white flex items-center justify-center hover:scale-105 hover:bg-[#D25828] active:scale-95 transition-all shadow-sm cursor-pointer"
            title="Đăng nhập với Google"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M12.24 10.285V13.4h6.887C18.2 16.035 15.65 18 12.24 18c-3.63 0-6.58-2.95-6.58-6.58s2.95-6.58 6.58-6.58c1.65 0 3.16.61 4.33 1.62l2.37-2.37C17.22 2.45 14.89 1.6 12.24 1.6 6.5 1.6 1.84 6.26 1.84 12s4.66 10.4 10.4 10.4c5.99 0 9.96-4.21 9.96-10.14 0-.68-.07-1.34-.19-1.975H12.24z" />
            </svg>
          </button>

          {/* Apple Icon */}
          <button
            type="button"
            onClick={() => handleSocialLogin('Apple')}
            className="w-11 h-11 rounded-full bg-[#1E1B18] text-white flex items-center justify-center hover:scale-105 hover:bg-[#D25828] active:scale-95 transition-all shadow-sm cursor-pointer"
            title="Đăng nhập với Apple ID"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.38c.62-.75 1.04-1.8 0.93-2.85-.9.04-1.99.6-2.63 1.35-.57.65-1.07 1.71-.94 2.73 1 .08 2.02-.48 2.64-1.23z" />
            </svg>
          </button>

          {/* Facebook Icon */}
          <button
            type="button"
            onClick={() => handleSocialLogin('Facebook')}
            className="w-11 h-11 rounded-full bg-[#1E1B18] text-white flex items-center justify-center hover:scale-105 hover:bg-[#D25828] active:scale-95 transition-all shadow-sm cursor-pointer"
            title="Đăng nhập với Facebook"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
          </button>
        </div>
      </div>

      {/* ─── 6. 1-Click Demo Fill & Register Link ──────────────────────────── */}
      <div className="mt-8 space-y-3 w-full text-center border-t border-[#DDD6C8]/80 pt-5">
        <button
          type="button"
          onClick={handleQuickDemo}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 hover:bg-white border border-[#DDD6C8] text-[11.5px] font-mono text-[#655F54] hover:text-[#1E1B18] transition-all cursor-pointer shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D25828]" />
          <span>Điền nhanh tài khoản kiểm thử (audionaut)</span>
        </button>

        <p className="text-xs text-[#655F54]">
          Chưa có thẻ hội viên Sonara?{' '}
          <NavLink
            to="/register"
            className="font-bold text-[#1E1B18] hover:text-[#D25828] underline underline-offset-4 transition-colors"
          >
            Đăng ký ngay →
          </NavLink>
        </p>
      </div>

    </div>
  );
};


