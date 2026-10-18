import React, { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { axiosClient } from '@/api/axiosClient';
import {
  Disc3,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Sparkles,
  Lock,
  Mail,
  User as UserIcon,
  Radio,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Headphones,
  Music4
} from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { user, token, isAuthenticated, login, logout } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isPlayingVisual, setIsPlayingVisual] = useState(true);

  // Form states
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');

  // Status states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await axiosClient.post('/auth/login', {
        usernameOrEmail: usernameOrEmail.trim(),
        password: password
      });

      const { token: jwtToken, ...userData } = response.data;
      login(jwtToken, userData);
      setSuccessMessage('Đăng nhập thành công! Đang đồng bộ thư viện nhạc...');
    } catch (err: any) {
      if (err.response?.data?.message) {
        setErrorMessage(err.response.data.message);
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        setErrorMessage('Tài khoản hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.');
      } else if (!err.response) {
        setErrorMessage('Không thể kết nối đến máy chủ Backend (Port 8080). Hãy đảm bảo server đang bật.');
      } else {
        setErrorMessage('Đã có lỗi xảy ra trong quá trình xác thực. Vui lòng thử lại.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await axiosClient.post('/auth/register', {
        username: username.trim(),
        email: email.trim(),
        password: password,
        fullName: fullName.trim() || undefined
      });

      const { token: jwtToken, ...userData } = response.data;
      login(jwtToken, userData);
      setSuccessMessage('Tài khoản đã được tạo thành công! Chào mừng bạn gia nhập Resonance.');
    } catch (err: any) {
      if (err.response?.data?.message) {
        setErrorMessage(err.response.data.message);
      } else if (!err.response) {
        setErrorMessage('Không thể kết nối đến máy chủ Backend (Port 8080). Hãy đảm bảo server đang bật.');
      } else {
        setErrorMessage('Đăng ký thất bại. Tên đăng nhập hoặc email có thể đã tồn tại.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemo = () => {
    if (mode === 'login') {
      setUsernameOrEmail('audiophile_user');
      setPassword('password123');
    } else {
      const randomId = Math.floor(Math.random() * 1000);
      setUsername(`listener_${randomId}`);
      setEmail(`listener_${randomId}@resonance.io`);
      setFullName('Nguyễn Văn Âm');
      setPassword('password123');
    }
  };

  return (
    <div className="min-h-screen bg-[#07080B] text-slate-100 flex flex-col justify-between selection:bg-orange-500/20 selection:text-orange-300">
      {/* Top Header Bar */}
      <header className="border-b border-white/[0.06] bg-[#0A0C10]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 ring-1 ring-orange-400/30">
            <Disc3 className="w-5 h-5 text-black animate-spin [animation-duration:8s]" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-lg text-white font-mono flex items-center gap-2">
              RESONANCE
              <span className="text-[10px] font-sans uppercase tracking-widest px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20 font-medium">
                Studio
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Hi-Res Lossless 24-bit/96kHz</span>
          </div>
        </div>
      </header>

      {/* Main Content Arena */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-12">
        <div className="w-full max-w-5xl rounded-2xl bg-[#0E1017] border border-white/[0.08] shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
          
          {/* Left Column: The Audiophile Listening Chamber */}
          <div className="lg:col-span-6 relative bg-gradient-to-br from-[#12141D] via-[#0D0F15] to-[#08090E] p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/[0.08] overflow-hidden">
            {/* Background Vinyl Art with subtle lighting overlay */}
            <div className="absolute inset-0 z-0 opacity-40 mix-blend-screen pointer-events-none">
              <img
                src="/vinyl_art.jpg"
                alt="Vinyl Turntable Studio"
                className="w-full h-full object-cover filter brightness-75 contrast-125"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1017] via-[#0E1017]/80 to-transparent"></div>
            </div>

            {/* Chamber Header Tag */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/[0.06] border border-white/10 text-xs text-orange-300 font-mono">
                <Radio className="w-3.5 h-3.5 text-orange-400" />
                <span>PHÒNG THU TRỰC TUYẾN</span>
              </div>
              <button
                type="button"
                onClick={() => setIsPlayingVisual(!isPlayingVisual)}
                className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/40 border border-white/10 transition-colors"
                title="Bật/Tắt mô phỏng nhịp sóng âm"
              >
                {isPlayingVisual ? <Volume2 className="w-3.5 h-3.5 text-orange-400" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{isPlayingVisual ? 'Sóng âm' : 'Tạm dừng'}</span>
              </button>
            </div>

            {/* Centerpiece: Realtime Audio Waveform & Vinyl Atmosphere */}
            <div className="relative z-10 my-8 py-4">
              <div className="flex items-end gap-1.5 h-12 mb-6 px-1">
                {[1, 2, 3, 4, 5, 6, 2, 4, 1, 3, 5, 2, 6, 4, 3, 1].map((_, i) => (
                  <div
                    key={i}
                    className={`w-1.5 rounded-full bg-gradient-to-t from-orange-600 via-amber-400 to-amber-200 transition-all duration-300 ${
                      isPlayingVisual ? `animate-equalizer-${(i % 6) + 1}` : 'h-2 opacity-40'
                    }`}
                  />
                ))}
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2 leading-tight">
                Âm thanh thuần khiết, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-400 to-amber-500">
                  chạm đến từng rung động.
                </span>
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                Được tinh chỉnh cho đôi tai audiophile: không nén dải động, bảo toàn trọn vẹn âm trường analog cùng tiếng thở của nghệ sĩ.
              </p>
            </div>

            {/* Track Metadata Card */}
            <div className="relative z-10 p-4 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-orange-950/60 border border-orange-500/30 flex items-center justify-center shrink-0">
                <Music4 className="w-6 h-6 text-orange-400 animate-pulse" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-orange-400 font-medium">ĐANG PHÁT MẪU</span>
                  <span className="text-[10px] font-mono text-slate-400">FLAC 2304 kbps</span>
                </div>
                <p className="text-sm font-semibold text-white truncate">Nocturne in C Minor • Studio Master</p>
                <p className="text-xs text-slate-400 truncate">Resonance Philharmonic • 192kHz/24-bit</p>
              </div>
            </div>
          </div>

          {/* Right Column: The Authentication Console */}
          <div className="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-center bg-[#0E1017]">
            {isAuthenticated ? (
              /* Already Authenticated State */
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">Phiên làm việc đã kích hoạt</h3>
                <p className="text-sm text-slate-400 mb-6">
                  Bạn đang đăng nhập với tài khoản{' '}
                  <span className="text-orange-400 font-mono font-semibold">@{user?.username}</span>
                </p>

                <div className="p-4 rounded-xl bg-[#141720] border border-white/[0.08] text-left mb-6 font-mono text-xs space-y-2 text-slate-300">
                  <div className="flex justify-between border-b border-white/[0.06] pb-1.5">
                    <span className="text-slate-500">Mã người dùng:</span>
                    <span className="text-white">#{user?.id}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/[0.06] pb-1.5">
                    <span className="text-slate-500">Email:</span>
                    <span className="text-white">{user?.email}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/[0.06] pb-1.5">
                    <span className="text-slate-500">Vai trò:</span>
                    <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30 text-[10px]">
                      {user?.role}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-slate-500">JWT Token:</span>
                    <span className="text-emerald-400 truncate max-w-[200px]" title={token || ''}>
                      {token?.substring(0, 16)}...
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => alert('Chuyển tới trình nghe nhạc Resonance Player!')}
                    className="flex-1 py-3 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-black font-semibold text-sm transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
                  >
                    <Headphones className="w-4 h-4" />
                    <span>Mở kho nhạc Lossless</span>
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="py-3 px-4 rounded-xl bg-white/[0.05] hover:bg-white/10 text-slate-300 font-medium text-sm transition-all border border-white/10 flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Login / Register Form */
              <div>
                {/* Mode Selector Tabs */}
                <div className="flex p-1 bg-[#141722] rounded-xl border border-white/[0.08] mb-8">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMessage(null);
                      setSuccessMessage(null);
                    }}
                    className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                      mode === 'login'
                        ? 'bg-orange-500 text-black font-semibold shadow-md shadow-orange-500/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setErrorMessage(null);
                      setSuccessMessage(null);
                    }}
                    className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                      mode === 'register'
                        ? 'bg-orange-500 text-black font-semibold shadow-md shadow-orange-500/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Tạo tài khoản
                  </button>
                </div>

                {/* Header Text */}
                <div className="mb-6">
                  <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {mode === 'login' ? 'Truy cập thư viện âm nhạc' : 'Khởi tạo tài khoản Audiophile'}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    {mode === 'login'
                      ? 'Nhập thông tin xác thực để kích hoạt kết nối phòng thu.'
                      : 'Đăng ký miễn phí để trải nghiệm kho nhạc chất lượng cao nhất.'}
                  </p>
                </div>

                {/* Notifications */}
                {errorMessage && (
                  <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5 leading-relaxed">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {successMessage && (
                  <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
                  {mode === 'register' && (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Tên hiển thị
                        </label>
                        <div className="relative">
                          <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Ví dụ: Hoàng Hải"
                            className="w-full bg-[#131620] border border-white/10 rounded-xl px-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500/80 focus:ring-1 focus:ring-orange-500/50 transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Tên tài khoản (Username)
                        </label>
                        <div className="relative">
                          <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="chọn username của bạn"
                            className="w-full bg-[#131620] border border-white/10 rounded-xl px-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500/80 focus:ring-1 focus:ring-orange-500/50 transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Địa chỉ Email
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tenban@email.com"
                            className="w-full bg-[#131620] border border-white/10 rounded-xl px-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500/80 focus:ring-1 focus:ring-orange-500/50 transition-all"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {mode === 'login' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Tên tài khoản hoặc Email
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={usernameOrEmail}
                          onChange={(e) => setUsernameOrEmail(e.target.value)}
                          placeholder="username hoặc email"
                          className="w-full bg-[#131620] border border-white/10 rounded-xl px-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500/80 focus:ring-1 focus:ring-orange-500/50 transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-slate-300">
                        Mật khẩu
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => alert('Vui lòng liên hệ quản trị viên hoặc dùng chức năng đăng ký tài khoản mới.')}
                          className="text-[11px] text-orange-400/80 hover:text-orange-400 transition-colors"
                        >
                          Quên mật khẩu?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#131620] border border-white/10 rounded-xl px-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-500/80 focus:ring-1 focus:ring-orange-500/50 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                        title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-black font-semibold text-sm transition-all shadow-lg shadow-orange-500/20 disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>Đang xử lý kết nối...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>{mode === 'login' ? 'Đăng nhập vào phòng thu' : 'Hoàn tất đăng ký'}</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Fast Fill Demo Button */}
                <div className="mt-6 pt-5 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-500">
                  <span>Dùng thử nhanh?</span>
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="font-mono text-orange-400/90 hover:text-orange-300 underline underline-offset-4 transition-colors"
                  >
                    Điền dữ liệu mẫu
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* Footer Credentials & Audio Spec */}
      <footer className="border-t border-white/[0.06] bg-[#07080B] px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 font-mono">
        <div>
          <span>© 2026 Resonance Studio • High-Fidelity Audio Platform</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Spring Boot 4.1.1 + JWT 256-bit</span>
          <span>•</span>
          <span>PostgreSQL Active</span>
        </div>
      </footer>
    </div>
  );
};
