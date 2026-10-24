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
    <div className="w-full max-w-sm sm:max-w-md mx-auto flex flex-col items-center select-none">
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
          {step === 'request' ? 'Quên mật khẩu?' : 'Tạo mật khẩu mới'}
        </h1>
        <p className="font-mono text-xs text-[#525049] mt-1">
          {step === 'request'
            ? 'Nhập email đã đăng ký để nhận mã khôi phục quyền truy cập.'
            : `Nhập mã xác nhận đã gửi tới ${email} và thiết lập mật khẩu mới.`}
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

      {/* ─── STEP 1: Request Code ─────────────────────────────────────────── */}
      {step === 'request' ? (
        <form onSubmit={handleRequestSubmit} className="w-full space-y-4">
          <div className="relative flex items-center border-2 border-[#0D0D0D] bg-white shadow-[2px_2px_0px_#0D0D0D] focus-within:shadow-[3px_3px_0px_#FF3700] transition-all px-3.5 py-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Địa chỉ Email của bạn"
              className="w-full bg-transparent text-xs sm:text-sm font-mono text-[#0D0D0D] placeholder:text-[#828075] focus:outline-none"
              required
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="neo-btn w-full py-3.5 px-6 text-xs sm:text-sm uppercase font-mono tracking-widest disabled:opacity-60 cursor-pointer mt-2"
          >
            {isLoading ? 'ĐANG GỬI...' : 'GỬI MÃ KHÔI PHỤC'}
          </button>
        </form>
      ) : (
        /* ─── STEP 2: Reset Password ───────────────────────────────────────── */
        <form onSubmit={handleResetSubmit} className="w-full space-y-3.5">
          <div className="relative flex items-center border-2 border-[#0D0D0D] bg-white shadow-[2px_2px_0px_#0D0D0D] focus-within:shadow-[3px_3px_0px_#FF3700] transition-all px-3.5 py-2.5">
            <input
              type="text"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              placeholder="Mã xác nhận (Reset: 889922)"
              className="w-full bg-transparent text-xs sm:text-sm font-mono tracking-widest text-[#0D0D0D] placeholder:text-[#828075] focus:outline-none"
              required
            />
          </div>

          <div className="relative flex items-center border-2 border-[#0D0D0D] bg-white shadow-[2px_2px_0px_#0D0D0D] focus-within:shadow-[3px_3px_0px_#FF3700] transition-all px-3.5 py-3">
            <input
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
              className="w-full bg-transparent text-xs sm:text-sm font-mono text-[#0D0D0D] placeholder:text-[#828075] focus:outline-none pr-3"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-[#0D0D0D] hover:text-[#FF3700] transition-colors p-0.5 cursor-pointer"
            >
              {showPassword ? <Eye className="w-4 h-4 stroke-[2.2]" /> : <EyeOff className="w-4 h-4 stroke-[2.2]" />}
            </button>
          </div>

          <div className="relative flex items-center border-2 border-[#0D0D0D] bg-white shadow-[2px_2px_0px_#0D0D0D] focus-within:shadow-[3px_3px_0px_#FF3700] transition-all px-3.5 py-3">
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              className="w-full bg-transparent text-xs sm:text-sm font-mono text-[#0D0D0D] placeholder:text-[#828075] focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="neo-btn w-full py-3.5 px-6 text-xs sm:text-sm uppercase font-mono tracking-widest disabled:opacity-60 cursor-pointer mt-4"
          >
            {isLoading ? 'ĐANG LƯU...' : 'XÁC NHẬN MẬT KHẨU MỚI'}
          </button>

          <button
            type="button"
            onClick={() => setStep('request')}
            className="w-full py-2 text-xs font-mono text-[#525049] hover:text-[#0D0D0D] underline font-bold transition-colors cursor-pointer text-center block mt-2"
          >
            ← Gửi lại mã hoặc đổi email khác
          </button>
        </form>
      )}

      {/* Return to Login */}
      <div className="text-center pt-6 mt-6 border-t-2 border-[#0D0D0D] w-full">
        <NavLink
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#0D0D0D] hover:text-[#FF3700] underline"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Quay lại trang Đăng nhập</span>
        </NavLink>
      </div>
    </div>
  );
};
