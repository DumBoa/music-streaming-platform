import React, { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import {
  Eye,
  EyeOff,
  Radio,
  ArrowLeft,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Headphones,
  LogOut,
  Music2,
  Volume2,
  VolumeX,
  Play,
  Pause
} from 'lucide-react';

interface AuthPageProps {
  onBack?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onBack }) => {
  const { user, token, isAuthenticated, login, logout } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Turntable and Audio Ambience States
  const [rpm, setRpm] = useState<'33' | '45'>('33');
  const [isNeedleDown, setIsNeedleDown] = useState(true);
  const [ambientSound, setAmbientSound] = useState(true);

  // Form Fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>(['Jazz & Vinyl', 'Indie Folk']);

  // Interaction feedback states
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);

  // Genre options for registration
  const genreOptions = [
    'Jazz & Vinyl',
    'Indie Alternative',
    'Ambient Drone',
    'Classical Tape',
    'Acoustic Warmth',
    'Post-Rock'
  ];

  const toggleGenre = (genre: string) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: 'bg-stone-700' };
    if (pass.length < 6) return { score: 1, label: 'Cần dài hơn (tối thiểu 6 ký tự)', color: 'bg-amber-600' };
    const hasNumber = /\d/.test(pass);
    const hasLetter = /[a-zA-Z]/.test(pass);
    if (pass.length >= 8 && hasNumber && hasLetter) {
      return { score: 3, label: 'Độ bảo mật vững vàng', color: 'bg-emerald-500' };
    }
    return { score: 2, label: 'Mức độ tiêu chuẩn', color: 'bg-amber-500' };
  };

  const strength = getPasswordStrength(password);

  // Quick Demo Autofill
  const handleQuickDemo = () => {
    if (mode === 'login') {
      setIdentifier('audionaut_sonora');
      setPassword('analog-groove-2026');
      setFeedback({
        type: 'info',
        message: 'Đã điền tài khoản mẫu. Bấm "Đăng nhập vào kho nhạc" để trải nghiệm giao diện hội viên.'
      });
    } else {
      const random = Math.floor(100 + Math.random() * 900);
      setDisplayName('Hoàng Hải');
      setUsername(`listener_${random}`);
      setEmail(`hoanghai.${random}@sonora.audio`);
      setPassword('audiophile-pass-96k');
      setFeedback({
        type: 'info',
        message: 'Đã điền thông tin hội viên thử nghiệm. Bấm "Khởi tạo thẻ hội viên" để tiếp tục.'
      });
    }
  };

  // Simulated Submission Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFeedback(null);

    setTimeout(() => {
      setIsLoading(false);
      if (mode === 'login') {
        const dummyUser = {
          id: 4821,
          username: identifier || 'audionaut_sonora',
          email: identifier.includes('@') ? identifier : `${identifier || 'audionaut'}@sonora.audio`,
          role: 'Sonora Master Patron'
        };
        login('snr_jwt_live_session_analog_96khz_lossless_token', dummyUser);
        setFeedback({
          type: 'success',
          message: 'Chào mừng trở lại! Phiên nghe nhạc độ phân giải cao đã sẵn sàng.'
        });
      } else {
        const newUser = {
          id: Math.floor(1000 + Math.random() * 9000),
          username: username || 'new_listener',
          email: email || 'listener@sonora.audio',
          role: 'Sonora Archival Member'
        };
        login('snr_jwt_new_member_card_lossless_tape', newUser);
        setFeedback({
          type: 'success',
          message: 'Thẻ hội viên Sonora đã được kích hoạt thành công.'
        });
      }
    }, 900);
  };

  return (
    <div className="min-h-screen bg-[#12110F] text-[#F5F2EB] flex flex-col justify-between font-sans-ui selection:bg-[#C86337] selection:text-white">
      {/* ─── Top Editorial Header Bar ────────────────────────────────────────── */}
      <header className="border-b border-[#2A2620] bg-[#14120E]/90 backdrop-blur-md px-6 lg:px-12 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-6">
          {onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#A39C8F] hover:text-[#F5F2EB] transition-colors py-1.5 px-3 rounded-full border border-[#2F2B24] hover:border-[#4B4438] bg-[#1A1814]"
              title="Quay lại sảnh chính Sonora"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Sảnh nghe nhạc</span>
            </button>
          )}

          <div className="flex items-center gap-3">
            <span className="font-serif-display font-bold text-2xl tracking-[0.14em] text-[#F5F2EB]">
              SONORA
            </span>
            <span className="text-[11px] uppercase tracking-wider text-[#9E9585] px-2 py-0.5 rounded border border-[#2E2A23] bg-[#1A1813] font-medium hidden sm:inline-block">
              Archival Registry
            </span>
          </div>
        </div>

        {/* Master Bitrate Spec Indicator */}
        <div className="flex items-center gap-4 text-xs text-[#8A8275]">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1A1814] border border-[#292620]">
            <span className="w-2 h-2 rounded-full bg-[#C86337] animate-pulse"></span>
            <span className="text-[#C5BEB0] font-mono text-[11px]">Analog Tape 192kHz / 24-bit</span>
          </div>
        </div>
      </header>

      {/* ─── Main Architectural Arena ────────────────────────────────────────── */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div className="w-full max-w-5xl rounded-2xl bg-[#181612] border border-[#2B2720] shadow-[0_30px_70px_rgba(0,0,0,0.55)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
          
          {/* ─── Left Column: The Archival Listening Chamber & Tactile Sleeve ── */}
          <div className="lg:col-span-6 relative bg-gradient-to-b from-[#1E1B15] via-[#171511] to-[#12110D] p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#2B2720] overflow-hidden">
            {/* Subtle atmospheric warm radial glow */}
            <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#C86337]/10 blur-3xl pointer-events-none"></div>

            {/* Chamber Status Bar */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs text-[#BFA175]">
                <Radio className="w-3.5 h-3.5 text-[#C86337]" />
                <span className="font-mono text-[11px] tracking-wide">PHÒNG NGHE SỐ 04 • CƠ CHẾ ANALOG</span>
              </div>

              {/* Ambient needle audio toggle */}
              <button
                type="button"
                onClick={() => setAmbientSound(!ambientSound)}
                className="text-xs text-[#8C8477] hover:text-[#F5F2EB] flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#12110D] border border-[#2F2A22] transition-colors"
                title="Bật/Tắt âm thanh rãnh đĩa & rung động phòng thu"
              >
                {ambientSound ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#C86337]" />
                    <span className="text-[11px]">Tiếng kim rãnh đĩa</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Tắt âm mộc</span>
                  </>
                )}
              </button>
            </div>

            {/* Tactile Vinyl Sleeve & Turntable Centerpiece */}
            <div className="relative z-10 my-4 sm:my-6 flex flex-col items-center justify-center">
              {/* Sleeve, Vinyl Disc & Tone Arm Stage */}
              <div className="relative w-64 h-64 sm:w-80 sm:h-72 flex items-center justify-center">
                {/* Turntable Platter Glow */}
                <div className="absolute right-2 sm:right-4 w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-black/40 blur-sm pointer-events-none"></div>

                {/* The Vinyl Disc (Peeks out from sleeve) */}
                <div
                  className={`absolute right-1 sm:right-3 w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-[#090807] border border-[#26231E] shadow-[0_15px_35px_rgba(0,0,0,0.9)] flex items-center justify-center overflow-hidden transition-transform duration-700 ease-out select-none ${
                    isNeedleDown
                      ? rpm === '33'
                        ? 'animate-vinyl-33'
                        : 'animate-vinyl-45'
                      : 'rotate-12'
                  }`}
                  style={{
                    boxShadow: '0 0 0 1px #221F1A, 0 16px 35px rgba(0,0,0,0.85)'
                  }}
                >
                  {/* Micro-Grooves Layer */}
                  <div className="absolute inset-0 vinyl-grooves opacity-70 pointer-events-none"></div>

                  {/* Light Sheen Reflection Layer */}
                  <div className="absolute inset-0 vinyl-sheen opacity-40 pointer-events-none"></div>

                  {/* Center Label (The Sonora Amber Stamp) */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#C86337] border-4 border-[#12110F] flex flex-col items-center justify-center text-center p-1 text-[#14120E] shadow-inner select-none z-10">
                    <span className="font-serif-display font-bold text-[10px] sm:text-xs tracking-wider">
                      SONORA
                    </span>
                    <span className="text-[8px] font-mono tracking-tighter opacity-85">
                      SIDE A • {rpm} RPM
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#12110F] mt-1 border border-amber-900"></span>
                  </div>
                </div>

                {/* Tone Arm / Cần kim đọc đĩa Analog */}
                <div
                  className="absolute right-0 -top-1 pointer-events-none z-20 origin-top-right transition-transform duration-500 ease-out hidden sm:block"
                  style={{
                    transform: isNeedleDown ? 'rotate(-6deg)' : 'rotate(-26deg)'
                  }}
                >
                  {/* Pivot base mount */}
                  <div className="w-6 h-6 rounded-full bg-[#2A2620] border-2 border-[#423C32] shadow-md flex items-center justify-center ml-auto">
                    <div className="w-2 h-2 rounded-full bg-[#BFA175]"></div>
                  </div>
                  {/* Metallic arm rod */}
                  <div className="w-1.5 h-32 bg-gradient-to-r from-[#9E9687] via-[#D5CFC2] to-[#787163] shadow-md rounded-full -mt-1 ml-2 transform -rotate-12 origin-top">
                    {/* Cartridge headshell */}
                    <div className="absolute -bottom-4 -left-1.5 w-4 h-6 bg-[#1A1813] border border-[#BFA175] rounded-sm flex flex-col items-center justify-between p-0.5 shadow-lg">
                      <div className="w-2 h-1 bg-[#C86337] rounded-full animate-pulse"></div>
                      <div className="w-0.5 h-1.5 bg-[#F5F2EB]"></div>
                    </div>
                  </div>
                </div>

                {/* The Physical Matte Album Sleeve */}
                <div className="absolute left-0 w-44 h-44 sm:w-52 sm:h-52 rounded-lg bg-[#EFECE5] shadow-[0_15px_30px_rgba(0,0,0,0.65)] overflow-hidden border border-[#D5CFBF] transform -rotate-2 hover:rotate-0 transition-transform duration-300 z-10">
                  <img
                    src="/sonora_cover.jpg"
                    alt="Sonora Archive Vol. 1 Sleeve"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between items-end text-[10px] font-mono text-white/95 drop-shadow">
                    <span>SNR-VOL.1</span>
                    <span>180g HEAVYWEIGHT</span>
                  </div>
                </div>
              </div>

              {/* Turntable Controls: Speed & Stylus Arm */}
              <div className="mt-4 flex items-center gap-3">
                <div className="inline-flex rounded-lg bg-[#11100C] p-0.5 border border-[#2E2922]">
                  <button
                    type="button"
                    onClick={() => setRpm('33')}
                    className={`px-3 py-1 text-xs font-mono rounded transition-all ${
                      rpm === '33'
                        ? 'bg-[#29241C] text-[#F5F2EB] font-semibold border border-[#3E372B]'
                        : 'text-[#8A8275] hover:text-[#C5BEB0]'
                    }`}
                  >
                    33⅓ RPM
                  </button>
                  <button
                    type="button"
                    onClick={() => setRpm('45')}
                    className={`px-3 py-1 text-xs font-mono rounded transition-all ${
                      rpm === '45'
                        ? 'bg-[#29241C] text-[#F5F2EB] font-semibold border border-[#3E372B]'
                        : 'text-[#8A8275] hover:text-[#C5BEB0]'
                    }`}
                  >
                    45 RPM
                  </button>
                </div>

                {/* Needle Stylus Toggle */}
                <button
                  type="button"
                  onClick={() => setIsNeedleDown(!isNeedleDown)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono transition-all border ${
                    isNeedleDown
                      ? 'bg-[#C86337]/15 border-[#C86337]/40 text-[#E09068]'
                      : 'bg-[#181612] border-[#2E2922] text-[#8C8477] hover:text-[#F5F2EB]'
                  }`}
                  title={isNeedleDown ? 'Nâng cần đọc lên để tạm dừng đĩa' : 'Hạ cần đọc xuống để bắt đầu quay'}
                >
                  {isNeedleDown ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isNeedleDown ? 'Kim đọc: Tiếp xúc rãnh' : 'Cần đọc: Đã nhấc'}</span>
                </button>
              </div>
            </div>

            {/* Archival Manifesto & Active Audio Signature */}
            <div className="relative z-10 space-y-4 pt-2">
              <blockquote className="font-serif-display italic text-[#DCD5C6] text-base sm:text-lg leading-relaxed">
                “Đặt kim đọc lên đĩa, khép lại mọi xáo trộn bên ngoài. Nơi âm sắc mộc và tiếng thở phòng thu được bảo toàn trọn vẹn.”
              </blockquote>

              {/* Sample Track Bar */}
              <div className="p-3.5 rounded-xl bg-[#11100C]/90 border border-[#28241D] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-md bg-[#231F19] border border-[#383227] flex items-center justify-center shrink-0">
                    <Music2 className="w-4 h-4 text-[#C86337]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#F5F2EB] truncate">Nocturne in C Minor • Master Tape</p>
                    <p className="text-[11px] text-[#8C8477] truncate">Sonora Philharmonic & Trio</p>
                  </div>
                </div>

                {/* Miniature Sound Frequency Equalizer */}
                <div className="flex items-end gap-1 h-5 px-1 shrink-0">
                  {[1, 2, 3, 4, 5, 6].map((_, i) => (
                    <div
                      key={i}
                      className={`w-1 rounded-full bg-[#C86337] transition-all ${
                        isNeedleDown ? `animate-equalizer-${(i % 6) + 1}` : 'h-1.5 opacity-30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ─── Right Column: The Member Registry (Console) ──────────────────── */}
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center bg-[#181612] overflow-y-auto">
            {isAuthenticated ? (
              /* Already Authenticated State / Member Pass */
              <div className="py-2">
                <div className="w-14 h-14 rounded-2xl bg-[#C86337]/15 border border-[#C86337]/30 flex items-center justify-center text-[#C86337] mb-4 shadow-lg shadow-[#C86337]/10">
                  <ShieldCheck className="w-7 h-7" />
                </div>

                <div className="mb-5">
                  <span className="text-[11px] uppercase tracking-wider text-[#A89F90] font-mono">
                    THẺ HỘI VIÊN ĐANG HOẠT ĐỘNG
                  </span>
                  <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] mt-1">
                    Xin chào, {user?.username}
                  </h2>
                  <p className="text-xs text-[#8A8275] mt-1">
                    Phiên nghe nhạc Lossless của bạn đã được liên kết với máy chủ lưu trữ.
                  </p>
                </div>

                {/* Archival Member Card Details */}
                <div className="p-4 rounded-xl bg-[#11100C] border border-[#2B2720] font-mono text-xs space-y-2.5 text-[#C5BEB0] mb-5">
                  <div className="flex justify-between border-b border-[#221F1A] pb-2">
                    <span className="text-[#756E63]">Mã thính giả:</span>
                    <span className="text-[#F5F2EB] font-semibold">#SNR-{user?.id || '8842'}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#221F1A] pb-2">
                    <span className="text-[#756E63]">Hòm thư:</span>
                    <span className="text-[#F5F2EB]">{user?.email}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#221F1A] pb-2">
                    <span className="text-[#756E63]">Hạng thẻ:</span>
                    <span className="text-[#E09068] font-semibold">{user?.role || 'Sonora Patron'}</span>
                  </div>
                  <div className="flex justify-between pt-0.5">
                    <span className="text-[#756E63]">Khóa phiên:</span>
                    <span className="text-[#8C8477] truncate max-w-[200px]">
                      {token ? `${token.substring(0, 18)}...` : 'snr_active_session'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  {onBack ? (
                    <button
                      type="button"
                      onClick={onBack}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#C86337] hover:bg-[#B5542A] text-white font-medium text-sm transition-all shadow-lg shadow-[#C86337]/20 flex items-center justify-center gap-2"
                    >
                      <Headphones className="w-4 h-4" />
                      <span>Bước vào Sảnh nghe nhạc</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => alert('Đã mở kho nhạc Sonora Lossless!')}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#C86337] hover:bg-[#B5542A] text-white font-medium text-sm transition-all shadow-lg shadow-[#C86337]/20 flex items-center justify-center gap-2"
                    >
                      <Headphones className="w-4 h-4" />
                      <span>Mở kho lưu trữ Sonora</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={logout}
                    className="py-2.5 px-4 rounded-xl bg-[#231F19] hover:bg-[#2C2720] text-[#A89F90] hover:text-[#F5F2EB] text-sm font-medium transition-all border border-[#352F25] flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đổi tài khoản khác</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Authentication Forms: Sign In / Register */
              <div className="w-full max-w-md mx-auto my-auto">
                {/* Mode Selector Tabs (Editorial Pill Switch) */}
                <div className="flex p-1 bg-[#11100C] rounded-xl border border-[#2B2720] mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setFeedback(null);
                    }}
                    className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
                      mode === 'login'
                        ? 'bg-[#26221B] text-[#F5F2EB] font-semibold border border-[#3A3328] shadow-sm'
                        : 'text-[#8A8275] hover:text-[#C5BEB0]'
                    }`}
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setFeedback(null);
                    }}
                    className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
                      mode === 'register'
                        ? 'bg-[#26221B] text-[#F5F2EB] font-semibold border border-[#3A3328] shadow-sm'
                        : 'text-[#8A8275] hover:text-[#C5BEB0]'
                    }`}
                  >
                    Mở thẻ hội viên
                  </button>
                </div>

                {/* Heading Block */}
                <div className="mb-6">
                  <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB]">
                    {mode === 'login' ? 'Truy cập kho âm thanh' : 'Gia nhập hội đồng Sonora'}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#8C8477] mt-1.5 leading-relaxed">
                    {mode === 'login'
                      ? 'Nhập tài khoản để tiếp tục danh sách phát, rãnh đĩa lưu và bộ sưu tập cá nhân.'
                      : 'Đăng ký nhận thẻ thính giả để khám phá các bản ghi analog và indie độc bản.'}
                  </p>
                </div>

                {/* Notifications & Context Hints */}
                {feedback && (
                  <div
                    className={`mb-5 p-3.5 rounded-xl text-xs flex items-start gap-2.5 leading-relaxed border ${
                      feedback.type === 'success'
                        ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300'
                        : feedback.type === 'error'
                        ? 'bg-red-950/30 border-red-800/40 text-red-300'
                        : 'bg-[#201D17] border-[#383327] text-[#D5CEBE]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#C86337]" />
                    <span>{feedback.message}</span>
                  </div>
                )}

                {/* Form Elements */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'register' && (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-[#C5BEB0] mb-1.5">
                          Tên hiển thị hoặc danh xưng
                        </label>
                        <input
                          type="text"
                          required
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="Ví dụ: Hoàng Hải, Minh Châu"
                          className="w-full bg-[#12110D] border border-[#2B2720] rounded-xl px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#6A6356] focus:outline-none focus:border-[#C86337] focus:ring-1 focus:ring-[#C86337]/50 transition-all"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-[#C5BEB0] mb-1.5">
                            Mã thính giả (@handle)
                          </label>
                          <input
                            type="text"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="audiophile_hn"
                            className="w-full bg-[#12110D] border border-[#2B2720] rounded-xl px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#6A6356] focus:outline-none focus:border-[#C86337] focus:ring-1 focus:ring-[#C86337]/50 transition-all font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#C5BEB0] mb-1.5">
                            Địa chỉ email
                          </label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@domain.com"
                            className="w-full bg-[#12110D] border border-[#2B2720] rounded-xl px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#6A6356] focus:outline-none focus:border-[#C86337] focus:ring-1 focus:ring-[#C86337]/50 transition-all"
                          />
                        </div>
                      </div>

                      {/* Genre Pill Selection */}
                      <div>
                        <label className="block text-xs font-medium text-[#C5BEB0] mb-1.5">
                          Thể loại âm thanh quan tâm
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {genreOptions.map((genre) => {
                            const isSelected = selectedGenres.includes(genre);
                            return (
                              <button
                                key={genre}
                                type="button"
                                onClick={() => toggleGenre(genre)}
                                className={`text-[11px] px-2.5 py-1 rounded-md transition-all border ${
                                  isSelected
                                    ? 'bg-[#C86337]/20 border-[#C86337]/50 text-[#F5F2EB]'
                                    : 'bg-[#12110D] border-[#29251E] text-[#8C8477] hover:text-[#C5BEB0]'
                                }`}
                              >
                                {isSelected ? '✓ ' : ''}{genre}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}

                  {mode === 'login' && (
                    <div>
                      <label className="block text-xs font-medium text-[#C5BEB0] mb-1.5">
                        Tài khoản hoặc địa chỉ email
                      </label>
                      <input
                        type="text"
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="username hoặc email của bạn"
                        className="w-full bg-[#12110D] border border-[#2B2720] rounded-xl px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#6A6356] focus:outline-none focus:border-[#C86337] focus:ring-1 focus:ring-[#C86337]/50 transition-all"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-[#C5BEB0]">
                        Mật khẩu truy cập
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setFeedback({
                              type: 'info',
                              message: 'Tính năng đặt lại mật khẩu: Hãy sử dụng nút "Nạp tài khoản mẫu" ở dưới hoặc liên hệ ban biên tập Sonora.'
                            });
                          }}
                          className="text-[11px] text-[#BFA175] hover:text-[#E09068] transition-colors"
                        >
                          Quên mật khẩu?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full bg-[#12110D] border border-[#2B2720] rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#6A6356] focus:outline-none focus:border-[#C86337] focus:ring-1 focus:ring-[#C86337]/50 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7A7265] hover:text-[#C5BEB0] transition-colors"
                        title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Password Strength Indicator for Register */}
                    {mode === 'register' && password && (
                      <div className="mt-2 space-y-1">
                        <div className="flex gap-1 h-1">
                          <div className={`flex-1 rounded-full ${strength.score >= 1 ? strength.color : 'bg-[#29251E]'}`}></div>
                          <div className={`flex-1 rounded-full ${strength.score >= 2 ? strength.color : 'bg-[#29251E]'}`}></div>
                          <div className={`flex-1 rounded-full ${strength.score >= 3 ? strength.color : 'bg-[#29251E]'}`}></div>
                        </div>
                        <span className="text-[10px] text-[#8C8477]">{strength.label}</span>
                      </div>
                    )}
                  </div>

                  {/* Remember Me Checkbox */}
                  {mode === 'login' && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="remember"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-[#383327] bg-[#12110D] text-[#C86337] focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[#C86337]"
                      />
                      <label htmlFor="remember" className="text-xs text-[#8C8477] cursor-pointer select-none">
                        Ghi nhớ phiên đăng nhập trên thiết bị nghe nhạc này
                      </label>
                    </div>
                  )}

                  {/* Main Action Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-xl bg-[#C86337] hover:bg-[#B5542A] active:scale-[0.99] text-white font-medium text-sm transition-all shadow-lg shadow-[#C86337]/25 disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Đang đối chiếu dữ liệu phòng thu...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        <span>{mode === 'login' ? 'Đăng nhập vào kho nhạc' : 'Khởi tạo thẻ hội viên'}</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Secondary Fast Tools: Autofill Demo & Device Passkey */}
                <div className="mt-6 pt-5 border-t border-[#26221B] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8C8477]">
                  <button
                    type="button"
                    onClick={handleQuickDemo}
                    className="inline-flex items-center gap-1.5 text-[#BFA175] hover:text-[#E09068] transition-colors"
                    title="Điền nhanh thông tin kiểm thử giao diện"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Nạp tài khoản trải nghiệm</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFeedback({
                        type: 'info',
                        message: 'Mô phỏng xác thực Passkey thiết bị: TouchID / Windows Hello đã xác nhận an toàn.'
                      });
                    }}
                    className="text-[#7A7265] hover:text-[#C5BEB0] transition-colors text-[11px]"
                  >
                    Đăng nhập bằng Passkey thiết bị
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* ─── Footer Credentials & Technical Archival Spec ────────────────────── */}
      <footer className="border-t border-[#23201A] bg-[#12110E] px-6 lg:px-12 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#70695D] font-mono">
        <div>
          <span>SONORA ARCHIVES • Curated Sound & Indie Recordings</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>Hi-Res Lossless 24-bit/192kHz</span>
          <span>•</span>
          <span>Analog Sound Stage Master</span>
        </div>
      </footer>
    </div>
  );
};
