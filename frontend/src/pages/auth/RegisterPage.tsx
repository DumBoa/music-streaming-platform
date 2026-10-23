import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, RotateCw } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const [step, setStep] = useState<'form' | 'otp'>('form');

  // Form Fields
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(['Jazz & Vinyl', 'Indie Folk']);

  // OTP Fields
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendCountdown] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  const genreOptions = [
    'Jazz & Vinyl',
    'Indie Folk',
    'Ambient Drone',
    'Acoustic Warmth',
    'City Pop',
    'Modern Classical'
  ];

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName || !username || !email || !password) {
      setFeedback({ type: 'error', message: 'Vui lòng điền đầy đủ các trường thông tin bắt buộc.' });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    // Simulate sending OTP to email
    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
      setFeedback({
        type: 'success',
        message: `Mã kích hoạt 6 số đã được gửi tới hòm thư ${email}. Hãy kiểm tra hộp thư của bạn.`
      });
    }, 600);
  };

  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) val = val.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    // Auto focus next input
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCode = otp.join('');
    if (enteredCode.length < 6) {
      setFeedback({ type: 'error', message: 'Vui lòng nhập đầy đủ 6 chữ số mã OTP xác thực.' });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    setTimeout(() => {
      setIsLoading(false);
      const newUser = {
        id: Date.now(),
        username: username.toLowerCase().trim(),
        email: email.trim(),
        role: 'USER'
      };
      login('snr_new_user_active_token', newUser);
      setFeedback({
        type: 'success',
        message: 'Kích hoạt tài khoản thành công! Đang đưa bạn vào thư viện âm nhạc...'
      });
      setTimeout(() => navigate('/'), 1000);
    }, 800);
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center">
      {/* ─── 1. Brand Logo: SONARA ────────────────────────────────────────── */}
      <div className="text-center">
        <h2 className="font-serif-display font-black tracking-[0.14em] text-3xl sm:text-4xl text-[#1E1B18] uppercase">
          SONARA
        </h2>
      </div>

      {/* ─── 2. Title & Subtitle ───────────────────────────────────────────── */}
      <div className="text-center mt-6 sm:mt-8 mb-6">
        <h1 className="font-serif-display font-extrabold italic text-2xl sm:text-[30px] text-[#1E1B18] tracking-tight leading-tight">
          {step === 'form' ? 'Khởi tạo tài khoản' : 'Xác thực tài khoản'}
        </h1>
        <p className="font-serif-display text-sm sm:text-base text-[#4A453E] font-medium mt-1.5">
          {step === 'form'
            ? 'Tham gia Sonora để lưu trữ và thưởng thức âm thanh nguyên bản.'
            : `Nhập mã xác thực 6 số gửi về hộp thư ${email}`}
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

      {/* ─── STEP 1: Form ─────────────────────────────────────────────────── */}
      {step === 'form' ? (
        <form onSubmit={handleFormSubmit} className="w-full space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all px-4 py-2.5">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Tên hiển thị"
                className="w-full bg-transparent text-sm text-[#1E1B18] placeholder:text-[#655F54] focus:outline-none"
                required
              />
            </div>

            <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all px-4 py-2.5">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Tên đăng nhập"
                className="w-full bg-transparent text-sm font-mono text-[#1E1B18] placeholder:text-[#655F54] focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all px-4 py-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Địa chỉ Email"
              className="w-full bg-transparent text-sm text-[#1E1B18] placeholder:text-[#655F54] focus:outline-none"
              required
            />
          </div>

          <div className="relative flex items-center border-2 border-[#1E1B18] rounded-2xl bg-white/70 hover:bg-white focus-within:bg-white focus-within:border-[#D25828] focus-within:ring-2 focus-within:ring-[#D25828]/20 transition-all px-4 py-3">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu bảo mật"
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

          {/* Favorite genres selector */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-mono text-[#655F54] block">
              Thể loại bạn quan tâm:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {genreOptions.map((g) => {
                const isSelected = selectedGenres.includes(g);
                return (
                  <button
                    type="button"
                    key={g}
                    onClick={() => toggleGenre(g)}
                    className={`px-3 py-1 rounded-full text-xs font-mono transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1E1B18] text-white font-medium'
                        : 'bg-white/60 border border-[#DDD6C8] text-[#655F54] hover:border-[#1E1B18]'
                    }`}
                  >
                    {isSelected ? `✓ ${g}` : g}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Two-Tone Submit Button */}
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
              {isLoading ? 'ĐANG XỬ LÝ...' : 'TIẾP TỤC XÁC THỰC EMAIL'}
            </div>
          </button>
        </form>
      ) : (
        /* ─── STEP 2: OTP Verification ─────────────────────────────────────── */
        <form onSubmit={handleOtpSubmit} className="w-full space-y-6">
          <div className="p-6 rounded-2xl bg-white/70 border-2 border-[#1E1B18] space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#D25828]/15 text-[#D25828] mx-auto flex items-center justify-center">
              <Mail className="w-6 h-6" />
            </div>

            <div>
              <p className="text-xs font-mono text-[#655F54] uppercase tracking-wider">
                Mã OTP kích hoạt (Mã kiểm thử: 123456)
              </p>
              <div className="flex justify-center gap-2 sm:gap-3 mt-3">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-${idx}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    className="w-10 sm:w-12 h-12 sm:h-14 text-center font-mono text-xl font-bold bg-white border-2 border-[#1E1B18] focus:border-[#D25828] text-[#1E1B18] rounded-xl focus:outline-none transition-all"
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-mono text-[#655F54]">
              <RotateCw className="w-3.5 h-3.5" />
              <span>Gửi lại mã sau: <strong className="text-[#1E1B18]">{resendCountdown}s</strong></span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-2xl overflow-hidden flex items-stretch border-2 border-[#1E1B18] shadow-[0_3px_0_#1E1B18] hover:shadow-[0_1px_0_#1E1B18] hover:translate-y-0.5 active:translate-y-1 active:shadow-none transition-all cursor-pointer group disabled:opacity-60"
            >
              <div className="bg-[#D25828] w-14 sm:w-16 flex items-center justify-center shrink-0 border-r-2 border-[#1E1B18] group-hover:brightness-105 transition-all">
                {isLoading && (
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}
              </div>
              <div className="bg-[#23201D] flex-1 py-3.5 sm:py-4 px-4 text-center font-bold tracking-[0.12em] text-white uppercase text-sm sm:text-base font-sans-ui group-hover:bg-[#332E2A] transition-all flex items-center justify-center">
                {isLoading ? 'ĐANG KÍCH HOẠT...' : 'KÍCH HOẠT TÀI KHOẢN'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStep('form')}
              className="w-full py-2 text-xs font-mono text-[#655F54] hover:text-[#1E1B18] transition-colors cursor-pointer"
            >
              ← Thay đổi địa chỉ email hoặc thông tin
            </button>
          </div>
        </form>
      )}

      {/* Switch to Login */}
      <div className="text-center pt-6 mt-6 border-t border-[#DDD6C8]/80 w-full">
        <p className="text-xs text-[#655F54]">
          Đã có thẻ hội viên Sonara?{' '}
          <NavLink
            to="/login"
            className="font-bold text-[#1E1B18] hover:text-[#D25828] underline underline-offset-4 transition-colors"
          >
            Đăng nhập ngay →
          </NavLink>
        </p>
      </div>
    </div>
  );
};

