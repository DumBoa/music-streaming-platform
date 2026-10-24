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
    <div className="w-full max-w-sm mx-auto flex flex-col items-center select-none">
      
      {/* ─── 1. Brand Logo: SONORA ────────────────────────────────────────── */}
      <div className="text-center">
        <h2 className="font-display font-black tracking-tight text-3xl sm:text-4xl text-[#0D0D0D] uppercase">
          SONORA
        </h2>
        <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-[#0D0D0D] text-[9.5px] mt-1 inline-block">
          SWISS SOUND SYSTEM & ARCHIVES
        </span>
      </div>

      {/* ─── 2. Title & Subtitle ───────────────────────────────────────────── */}
      <div className="text-center mt-6 mb-6">
        <h1 className="font-display font-black text-2xl sm:text-3xl text-[#0D0D0D] uppercase tracking-tight">
          Đăng nhập tài khoản
        </h1>
        <p className="font-mono text-xs text-[#525049] mt-1">
          Hệ thống lưu trữ âm thanh chất lượng cao 24-Bit / 96kHz.
        </p>
      </div>

      {/* Feedback Message */}
      {feedback && (
        <div
          className={`w-full mb-4 p-3 font-mono text-xs font-bold border-2 text-center transition-all ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-600 text-red-800'
              : 'bg-emerald-50 border-emerald-600 text-emerald-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* ─── 3. Main Login Form ────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="w-full space-y-4">
        {/* Email or Username Field */}
        <div className="relative flex items-center border-2 border-[#0D0D0D] bg-white shadow-[2px_2px_0px_#0D0D0D] focus-within:shadow-[3px_3px_0px_#FF3700] transition-all px-3.5 py-3">
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Email hoặc tên đăng nhập"
            className="w-full bg-transparent text-xs sm:text-sm font-mono text-[#0D0D0D] placeholder:text-[#828075] focus:outline-none pr-3"
            required
            autoFocus
          />
          <Headphones className="w-4 h-4 text-[#0D0D0D] shrink-0 stroke-[2.2]" />
        </div>

        {/* Password Field */}
        <div className="relative flex items-center border-2 border-[#0D0D0D] bg-white shadow-[2px_2px_0px_#0D0D0D] focus-within:shadow-[3px_3px_0px_#FF3700] transition-all px-3.5 py-3">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu"
            className="w-full bg-transparent text-xs sm:text-sm font-mono text-[#0D0D0D] placeholder:text-[#828075] focus:outline-none pr-3"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-[#0D0D0D] hover:text-[#FF3700] transition-colors p-0.5 cursor-pointer"
            title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            {showPassword ? <Eye className="w-4 h-4 stroke-[2.2]" /> : <EyeOff className="w-4 h-4 stroke-[2.2]" />}
          </button>
        </div>

        {/* Forgot password link */}
        <div className="flex justify-end pt-0.5">
          <NavLink
            to="/reset-password"
            className="text-xs font-mono text-[#525049] hover:text-[#FF3700] underline font-bold"
          >
            Quên mật khẩu?
          </NavLink>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="neo-btn w-full py-3.5 px-6 text-xs sm:text-sm uppercase font-mono tracking-widest disabled:opacity-60 cursor-pointer"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              <span>Đang kết nối...</span>
            </span>
          ) : (
            <span>BẮT ĐẦU NGHE</span>
          )}
        </button>
      </form>

      {/* Quick Demo Credentials */}
      <div className="w-full mt-4">
        <button
          type="button"
          onClick={handleQuickDemo}
          className="neo-btn-outline w-full py-2.5 text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FF3700]" />
          <span>Điền tài khoản mẫu (Demo)</span>
        </button>
      </div>

      {/* Social Login */}
      <div className="mt-6 text-center w-full">
        <div className="relative flex py-2 items-center mb-3">
          <div className="flex-grow border-t-2 border-[#0D0D0D]" />
          <span className="shrink-0 mx-3 text-xs font-mono font-bold text-[#525049] uppercase">
            Hoặc tiếp tục với
          </span>
          <div className="flex-grow border-t-2 border-[#0D0D0D]" />
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleSocialLogin('Google')}
            className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] hover:bg-[#FF3700] hover:text-[#0D0D0D] flex items-center justify-center text-[#0D0D0D] transition-all cursor-pointer font-bold"
            title="Đăng nhập Google"
          >
            G
          </button>
          <button
            type="button"
            onClick={() => handleSocialLogin('Apple')}
            className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] hover:bg-[#FF3700] hover:text-[#0D0D0D] flex items-center justify-center text-[#0D0D0D] transition-all cursor-pointer font-bold"
            title="Đăng nhập Apple"
          >
            
          </button>
        </div>
      </div>

      {/* Bottom Switch to Register */}
      <div className="mt-6 text-center text-xs font-mono">
        <span className="text-[#525049]">Chưa có tài khoản? </span>
        <NavLink to="/register" className="font-bold text-[#0D0D0D] underline hover:text-[#FF3700]">
          Đăng ký ngay
        </NavLink>
      </div>

    </div>
  );
};
