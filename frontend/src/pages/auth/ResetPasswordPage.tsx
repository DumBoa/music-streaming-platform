import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setFeedback({ type: 'error', message: 'Vui lòng nhập địa chỉ email của bạn.' });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    setTimeout(() => {
      setIsLoading(false);
      setStep('reset');
      setResetCode('889922'); // mock fill code
      setFeedback({
        type: 'success',
        message: `Mã xác nhận đặt lại mật khẩu đã được gửi đến ${email}. (Mã mẫu: 889922)`
      });
    }, 600);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetCode || !newPassword || !confirmPassword) {
      setFeedback({ type: 'error', message: 'Vui lòng điền đầy đủ mã xác nhận và mật khẩu mới.' });
      return;
    }

    if (newPassword.length < 6) {
      setFeedback({ type: 'error', message: 'Mật khẩu mới phải có tối thiểu 6 ký tự.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', message: 'Mật khẩu xác nhận không khớp.' });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    setTimeout(() => {
      setIsLoading(false);
      setFeedback({
        type: 'success',
        message: 'Đặt lại mật khẩu thành công! Đang chuyển hướng về trang đăng nhập...'
      });
      setTimeout(() => navigate('/login'), 1200);
    }, 800);
  };

  return (
    <div className="w-full max-w-sm sm:max-w-md mx-auto flex flex-col items-center">
      {/* ─── 1. Brand Logo: SONARA ────────────────────────────────────────── */}
      <div className="text-center">
        <h2 className="font-serif-display font-black tracking-[0.14em] text-3xl sm:text-4xl text-[#1E1B18] uppercase">
          SONARA
        </h2>
      </div>

      {/* ─── 2. Title & Subtitle ───────────────────────────────────────────── */}
      <div className="text-center mt-6 sm:mt-8 mb-6">
        <h1 className="font-serif-display font-extrabold italic text-2xl sm:text-[30px] text-[#1E1B18] tracking-tight leading-tight">
          {step === 'request' ? 'Quên mật khẩu?' : 'Tạo mật khẩu mới'}
        </h1>
        <p className="font-serif-display text-sm sm:text-base text-[#4A453E] font-medium mt-1.5">
          {step === 'request'
            ? 'Nhập email đã đăng ký để nhận mã khôi phục quyền truy cập.'
            : `Nhập mã xác nhận đã gửi tới ${email} và thiết lập mật khẩu mới.`}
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

      {/* ─── STEP 1: Request Code ─────────────────────────────────────────── */}
      {step === 'request' ? (
        <form onSubmit={handleRequestSubmit} className="w-full space-y-4">
          <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all px-4 py-3 sm:py-3.5">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Địa chỉ Email của bạn"
              className="w-full bg-transparent text-sm sm:text-base text-[#1E1B18] placeholder:text-[#655F54] focus:outline-none"
              required
              autoFocus
            />
          </div>

          {/* Two-Tone Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-2xl overflow-hidden flex items-stretch border-2 border-[#1E1B18] shadow-[0_3px_0_#1E1B18] hover:shadow-[0_1px_0_#1E1B18] hover:translate-y-0.5 active:translate-y-1 active:shadow-none transition-all cursor-pointer group mt-2 disabled:opacity-60"
          >
            <div className="bg-[#D25828] w-14 sm:w-16 flex items-center justify-center shrink-0 border-r-2 border-[#1E1B18] group-hover:brightness-105 transition-all">
              {isLoading && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}
            </div>
            <div className="bg-[#23201D] flex-1 py-3.5 sm:py-4 px-4 text-center font-bold tracking-[0.12em] text-white uppercase text-sm sm:text-base font-sans-ui group-hover:bg-[#332E2A] transition-all flex items-center justify-center">
              {isLoading ? 'ĐANG GỬI...' : 'GỬI MÃ KHÔI PHỤC'}
            </div>
          </button>
        </form>
      ) : (
        /* ─── STEP 2: Reset Password ───────────────────────────────────────── */
        <form onSubmit={handleResetSubmit} className="w-full space-y-3.5">
          <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all px-4 py-2.5">
            <input
              type="text"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              placeholder="Mã xác nhận (Reset Token: 889922)"
              className="w-full bg-transparent text-sm font-mono tracking-widest text-[#1E1B18] placeholder:text-[#655F54] focus:outline-none"
              required
            />
          </div>

          <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all px-4 py-3">
            <input
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
              className="w-full bg-transparent text-sm text-[#1E1B18] placeholder:text-[#655F54] focus:outline-none pr-3"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-[#1E1B18] hover:text-[#D25828] transition-colors p-0.5 cursor-pointer"
            >
              {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
            </button>
          </div>

          <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all px-4 py-3">
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              className="w-full bg-transparent text-sm text-[#1E1B18] placeholder:text-[#655F54] focus:outline-none"
              required
            />
          </div>

          {/* Two-Tone Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-2xl overflow-hidden flex items-stretch border-2 border-[#1E1B18] shadow-[0_3px_0_#1E1B18] hover:shadow-[0_1px_0_#1E1B18] hover:translate-y-0.5 active:translate-y-1 active:shadow-none transition-all cursor-pointer group mt-4 disabled:opacity-60"
          >
            <div className="bg-[#D25828] w-14 sm:w-16 flex items-center justify-center shrink-0 border-r-2 border-[#1E1B18] group-hover:brightness-105 transition-all">
              {isLoading && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}
            </div>
            <div className="bg-[#23201D] flex-1 py-3.5 sm:py-4 px-4 text-center font-bold tracking-[0.12em] text-white uppercase text-sm sm:text-base font-sans-ui group-hover:bg-[#332E2A] transition-all flex items-center justify-center">
              {isLoading ? 'ĐANG LƯU...' : 'XÁC NHẬN MẬT KHẨU MỚI'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStep('request')}
            className="w-full py-2 text-xs font-mono text-[#655F54] hover:text-[#1E1B18] transition-colors cursor-pointer text-center block mt-2"
          >
            ← Gửi lại mã hoặc đổi email khác
          </button>
        </form>
      )}

      {/* Return to Login */}
      <div className="text-center pt-6 mt-6 border-t border-[#DDD6C8]/80 w-full">
        <NavLink
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1B18] hover:text-[#D25828] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại trang Đăng nhập</span>
        </NavLink>
      </div>
    </div>
  );
};

