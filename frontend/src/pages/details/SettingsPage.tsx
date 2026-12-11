import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  User,
  Palette,
  Bell,
  ShieldCheck,
  Check,
  Lock,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
  Crown,
  Sparkles,
  LogOut,
  Eye,
  EyeOff,
  ExternalLink,
  BadgeCheck,
  Headphones,
  Gauge,
} from 'lucide-react';
import { authApi, type UserProfileResponse } from '../../api/authApi';
import { getErrorMessage } from '../../api/axiosClient';
import { useAuthStore, hasGoPlus, hasArtistPro } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import { usePlayerStore } from '../../store/usePlayerStore';
import { ImageUploadField } from '../../components/common/ImageUploadField';

type SettingsTab = 'profile' | 'playback' | 'notifications' | 'security';

const TABS: { id: SettingsTab; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'profile', label: 'Hồ sơ & Hiển thị', desc: 'Avatar, banner, tên & mạng xã hội', icon: User },
  { id: 'playback', label: 'Giao diện & Âm thanh', desc: 'Chủ đề, chất lượng Hi-Res & phát nhạc', icon: Palette },
  { id: 'notifications', label: 'Thông báo & Gói cước', desc: 'Tùy chọn nhận tin & hạn mức tài khoản', icon: Bell },
  { id: 'security', label: 'Bảo mật & Phiên', desc: 'Đổi mật khẩu & đăng xuất thiết bị', icon: ShieldCheck },
];

const SPEED_OPTIONS = [0.8, 1.0, 1.15, 1.25];

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const {
    audioQuality,
    setAudioQuality,
    volume,
    isMuted,
    setVolume,
    toggleMute,
    isShuffle,
    toggleShuffle,
    repeatMode,
    toggleRepeat,
    playbackRate,
    setPlaybackRate,
  } = usePlayerStore();

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [me, setMe] = useState<UserProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Profile fields
  const [fullName, setFullName] = useState('');
  const [stageName, setStageName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [bio, setBio] = useState('');
  const [instagram, setInstagram] = useState('');
  const [youtube, setYoutube] = useState('');
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  // Feedback banner
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const showMsg = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    setLoading(true);
    authApi
      .getMe()
      .then((profile) => {
        setMe(profile);
        setFullName(profile.fullName || '');
        setStageName(profile.stageName || '');
        setAvatarUrl(profile.avatarUrl || '');
        setBannerUrl(profile.bannerUrl || '');
        setBio(profile.bio || '');
        setInstagram(profile.socialLinks?.instagram || '');
        setYoutube(profile.socialLinks?.youtube || '');
        setNotifyEnabled(profile.notifyEnabled ?? true);
      })
      .catch((err) => showMsg('err', getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveProfile = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await authApi.updateProfile({
        fullName: fullName.trim(),
        stageName: stageName.trim(),
        avatarUrl: avatarUrl.trim(),
        bannerUrl: bannerUrl.trim(),
        bio: bio.trim(),
        socialLinks: {
          instagram: instagram.trim(),
          youtube: youtube.trim(),
        },
        notifyEnabled,
      });
      setMe(updated);
      updateUser({
        fullName: updated.fullName,
        stageName: updated.stageName,
        avatarUrl: updated.avatarUrl,
        bannerUrl: updated.bannerUrl,
        bio: updated.bio,
        socialLinks: updated.socialLinks,
        notifyEnabled: updated.notifyEnabled,
      });
      showMsg('ok', 'Đã lưu cài đặt hồ sơ và hiển thị!');
    } catch (err) {
      showMsg('err', getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showMsg('err', 'Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.');
      return;
    }
    if (newPassword.length < 6) {
      showMsg('err', 'Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showMsg('err', 'Xác nhận mật khẩu mới không trùng khớp.');
      return;
    }
    setChangingPw(true);
    try {
      await authApi.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showMsg('ok', 'Đã cập nhật mật khẩu bảo mật thành công.');
    } catch (err) {
      showMsg('err', getErrorMessage(err));
    } finally {
      setChangingPw(false);
    }
  };

  const handleSelectAudioQuality = (mode: 'STANDARD_128' | 'HIRES_FLAC') => {
    if (mode === 'HIRES_FLAC' && !hasGoPlus(user)) {
      showMsg('err', 'Chất lượng Hi-Res FLAC yêu cầu gói Sonora Go+ hoặc Artist Pro.');
      return;
    }
    setAudioQuality(mode);
    showMsg('ok', mode === 'HIRES_FLAC' ? 'Đã bật chế độ âm thanh Hi-Res FLAC.' : 'Đã chuyển về chất lượng Tiêu chuẩn.');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userIsGoPlus = hasGoPlus(user);
  const userIsArtistPro = hasArtistPro(user);
  const tierLabel = userIsArtistPro
    ? 'ARTIST PRO'
    : me?.subscriptionTier === 'GO_PLUS' || userIsGoPlus
    ? 'SONORA GO+'
    : 'MIỄN PHÍ (FREE)';

  const usedMinutes = Math.round((me?.usedSeconds || 0) / 60);
  const maxFreeMinutes = 180;
  const quotaPercent = userIsArtistPro ? 100 : Math.min(100, Math.round((usedMinutes / maxFreeMinutes) * 100));

  const cardCls =
    'rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-5';
  const inputCls =
    'w-full rounded-md bg-[var(--canvas-surface)] border border-[var(--border-ink)] px-3.5 py-2.5 text-sm font-sans-ui text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[#FF5733] transition-colors';

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-8 space-y-6 select-none">
      {/* Header Banner Card */}
      <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] overflow-hidden shadow-[var(--shadow-card)]">
        <div className="h-28 sm:h-36 bg-[var(--canvas-subtle)] relative border-b border-[var(--border-hairline)]">
          {bannerUrl ? (
            <img src={bannerUrl} alt="Profile banner" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-[var(--ink-subtle)]">
              Chưa thiết lập ảnh bìa hồ sơ
            </div>
          )}
        </div>

        <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="-mt-12 sm:-mt-14 w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-[var(--canvas-card)] bg-[#FF5733] text-white overflow-hidden flex items-center justify-center flex-shrink-0 shadow-lg">
              {avatarUrl ? (
                <img src={avatarUrl} alt={fullName || me?.username || 'Avatar'} className="w-full h-full object-cover" />
              ) : (
                <span className="font-display font-bold text-2xl uppercase">
                  {(fullName || me?.username || 'S').charAt(0)}
                </span>
              )}
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--ink)] tracking-tight truncate">
                  Cài đặt hệ thống
                </h1>
                {me?.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <BadgeCheck className="w-3.5 h-3.5" /> Đã xác minh
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] truncate">
                @{me?.username || user?.username || 'guest'} · {me?.email || user?.email || ''} ·{' '}
                <span className="text-[#FF6B4A] font-semibold">{tierLabel}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            {me?.id && (
              <NavLink
                to={`/artist/${me.id}`}
                className="streaming-btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Xem kênh công khai</span>
              </NavLink>
            )}
            <NavLink
              to="/upgrade"
              className="streaming-btn px-4 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>{userIsArtistPro ? 'Gói Pro' : 'Nâng cấp gói'}</span>
            </NavLink>
          </div>
        </div>
      </div>

      {/* Feedback Toast */}
      {toast && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm font-medium flex items-center justify-between ${
            toast.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-400'
          }`}
        >
          <span>{toast.msg}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] p-12 text-center text-sm text-[var(--ink-muted)]">
          Đang tải cấu hình tài khoản...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Navigation */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-2 lg:sticky lg:top-6">
            <div className="rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] p-2 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-md transition-colors flex items-start gap-3 cursor-pointer ${
                      active
                        ? 'bg-[#FF5733] text-white'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--canvas-hover)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-xs sm:text-sm truncate">{tab.label}</p>
                      <p
                        className={`text-[11px] truncate hidden lg:block ${
                          active ? 'text-white/80' : 'text-[var(--ink-subtle)]'
                        }`}
                      >
                        {tab.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block rounded-lg bg-[var(--canvas-card)] border border-[var(--border-hairline)] p-4 space-y-2 text-xs">
              <p className="font-semibold text-[var(--ink)]">Thông tin phiên hiện tại</p>
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Vai trò</span>
                <span className="font-mono text-[var(--ink)]">{me?.role || 'USER'}</span>
              </div>
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Ngày tham gia</span>
                <span className="font-mono text-[var(--ink)]">
                  {me?.createdAt ? new Date(me.createdAt).toLocaleDateString('vi-VN') : '—'}
                </span>
              </div>
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Người theo dõi</span>
                <span className="font-mono tabular-nums text-[var(--ink)]">
                  {(me?.followersCount || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </aside>

          {/* Right Panel */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-5">
            {/* TAB 1: PROFILE & MEDIA */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className={cardCls}>
                <div className="border-b border-[var(--border-hairline)] pb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-lg text-[var(--ink)]">
                      Hồ sơ cá nhân &amp; Ảnh hiển thị
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Tải ảnh đại diện và ảnh bìa trực tiếp từ máy tính của bạn hoặc dán URL ảnh.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <ImageUploadField
                    label="Ảnh đại diện (Avatar)"
                    value={avatarUrl}
                    onChange={setAvatarUrl}
                    folder="images"
                    shape="circle"
                    fallbackText={fullName || me?.username || 'S'}
                    helperText="Khuyến nghị ảnh vuông tối thiểu 400×400px (JPG, PNG, WebP)."
                  />
                  <ImageUploadField
                    label="Ảnh bìa hồ sơ (Banner)"
                    value={bannerUrl}
                    onChange={setBannerUrl}
                    folder="images"
                    shape="banner"
                    helperText="Hiển thị ở phần đầu trang hồ sơ & kênh nghệ sĩ."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-hairline)]">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--ink-muted)] block">Họ &amp; Tên</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nhập họ tên..."
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--ink-muted)] block">
                      Nghệ danh (Stage Name)
                    </label>
                    <input
                      type="text"
                      value={stageName}
                      onChange={(e) => setStageName(e.target.value)}
                      placeholder="Tên hiển thị khi phát hành..."
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--ink-muted)] block">Giới thiệu (Bio)</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Viết vài dòng về gu âm nhạc hoặc hành trình sáng tạo của bạn..."
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--ink-muted)] block">Instagram URL</label>
                    <input
                      type="text"
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      placeholder="https://instagram.com/..."
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--ink-muted)] block">YouTube URL</label>
                    <input
                      type="text"
                      value={youtube}
                      onChange={(e) => setYoutube(e.target.value)}
                      placeholder="https://youtube.com/@..."
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] flex justify-end">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="streaming-btn px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Check className="w-4 h-4" />
                    <span>{savingProfile ? 'Đang lưu...' : 'Lưu thay đổi hồ sơ'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: THEME & AUDIO PLAYBACK */}
            {activeTab === 'playback' && (
              <div className="space-y-5">
                <div className={cardCls}>
                  <div className="border-b border-[var(--border-hairline)] pb-4">
                    <h2 className="font-display font-bold text-lg text-[var(--ink)]">Chủ đề giao diện</h2>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Chọn tông màu hiển thị cho toàn bộ ứng dụng và Studio.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`p-4 rounded-lg border text-left transition-all cursor-pointer space-y-3 ${
                        theme === 'dark'
                          ? 'border-[#FF5733] bg-[#FF5733]/10'
                          : 'border-[var(--border-hairline)] bg-[var(--canvas-surface)] hover:border-[var(--border-ink)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-display font-bold text-sm text-[var(--ink)]">
                          <Moon className="w-4 h-4 text-[#FF6B4A]" />
                          <span>Deep Obsidian (Tối)</span>
                        </div>
                        {theme === 'dark' && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#FF5733] text-white">
                            Đang dùng
                          </span>
                        )}
                      </div>
                      <div className="h-10 rounded-md bg-[#0B0B0F] border border-white/10 p-2 flex items-center gap-2">
                        <span className="w-4 h-4 rounded-sm bg-[#FF5733]" />
                        <span className="h-2 w-20 rounded-sm bg-[#27272F]" />
                        <span className="h-2 w-10 rounded-sm bg-[#181820] ml-auto" />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`p-4 rounded-lg border text-left transition-all cursor-pointer space-y-3 ${
                        theme === 'light'
                          ? 'border-[#FF5733] bg-[#FF5733]/10'
                          : 'border-[var(--border-hairline)] bg-[var(--canvas-surface)] hover:border-[var(--border-ink)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-display font-bold text-sm text-[var(--ink)]">
                          <Sun className="w-4 h-4 text-[#FF6B4A]" />
                          <span>Studio Light (Sáng)</span>
                        </div>
                        {theme === 'light' && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#FF5733] text-white">
                            Đang dùng
                          </span>
                        )}
                      </div>
                      <div className="h-10 rounded-md bg-[#F7F7FA] border border-black/10 p-2 flex items-center gap-2">
                        <span className="w-4 h-4 rounded-sm bg-[#FF5733]" />
                        <span className="h-2 w-20 rounded-sm bg-[#D4D4DC]" />
                        <span className="h-2 w-10 rounded-sm bg-white ml-auto" />
                      </div>
                    </button>
                  </div>
                </div>

                <div className={cardCls}>
                  <div className="border-b border-[var(--border-hairline)] pb-4">
                    <h2 className="font-display font-bold text-lg text-[var(--ink)] flex items-center gap-2">
                      <Headphones className="w-5 h-5 text-[#FF5733]" />
                      <span>Chất lượng phát nhạc &amp; Điều khiển Player</span>
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Cấu hình bộ giải mã âm thanh, âm lượng đầu ra và hành vi danh sách phát.
                    </p>
                  </div>

                  {/* Audio Quality */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[var(--ink-muted)] block">Chất lượng Streaming</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleSelectAudioQuality('STANDARD_128')}
                        className={`p-3.5 rounded-md border text-left transition-colors cursor-pointer ${
                          audioQuality === 'STANDARD_128'
                            ? 'border-[#FF5733] bg-[#FF5733]/10'
                            : 'border-[var(--border-hairline)] bg-[var(--canvas-surface)] hover:border-[var(--border-ink)]'
                        }`}
                      >
                        <p className="font-display font-bold text-sm text-[var(--ink)]">Tiêu chuẩn (128kbps)</p>
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                          Tải nhanh, tối ưu dung lượng mạng di động.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectAudioQuality('HIRES_FLAC')}
                        className={`p-3.5 rounded-md border text-left transition-colors cursor-pointer ${
                          audioQuality === 'HIRES_FLAC'
                            ? 'border-[#FF5733] bg-[#FF5733]/10'
                            : 'border-[var(--border-hairline)] bg-[var(--canvas-surface)] hover:border-[var(--border-ink)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-display font-bold text-sm text-[var(--ink)]">Hi-Res Lossless FLAC</p>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            <Sparkles className="w-3 h-3" /> Go+
                          </span>
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                          24-bit Mastering DSP cân bằng dải trầm &amp; chi tiết.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Volume Control */}
                  <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--ink-muted)]">Âm lượng đầu ra</span>
                      <span className="font-mono tabular-nums text-[var(--ink)]">
                        {isMuted ? 'Tắt tiếng (0%)' : `${Math.round(volume * 100)}%`}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={toggleMute}
                        className="p-2 rounded-md border border-[var(--border-hairline)] bg-[var(--canvas-surface)] text-[var(--ink)] hover:border-[#FF5733] cursor-pointer"
                        title={isMuted ? 'Bật âm thanh' : 'Tắt tiếng'}
                      >
                        {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-[#FF5733]" />}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.01}
                        value={isMuted ? 0 : volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className="w-full accent-[#FF5733] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Playback Rate + Shuffle / Repeat */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-hairline)]">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[var(--ink-muted)] flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-[#FF5733]" />
                        <span>Tốc độ phát (Pitch/Tempo)</span>
                      </label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {SPEED_OPTIONS.map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => setPlaybackRate(rate)}
                            className={`py-2 rounded-md font-mono text-xs font-semibold border cursor-pointer transition-colors ${
                              Math.abs(playbackRate - rate) < 0.02
                                ? 'bg-[#FF5733] text-white border-[#FF5733]'
                                : 'bg-[var(--canvas-surface)] text-[var(--ink-muted)] border-[var(--border-hairline)] hover:text-[var(--ink)]'
                            }`}
                          >
                            {rate}x
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[var(--ink-muted)] block">Chế độ hàng đợi</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={toggleShuffle}
                          className={`px-3 py-2 rounded-md border text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                            isShuffle
                              ? 'bg-[#FF5733]/15 border-[#FF5733]/40 text-[#FF6B4A]'
                              : 'bg-[var(--canvas-surface)] border-[var(--border-hairline)] text-[var(--ink-muted)]'
                          }`}
                        >
                          <Shuffle className="w-3.5 h-3.5" />
                          <span>{isShuffle ? 'Ngẫu nhiên: Bật' : 'Ngẫu nhiên: Tắt'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={toggleRepeat}
                          className={`px-3 py-2 rounded-md border text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                            repeatMode !== 'off'
                              ? 'bg-[#FF5733]/15 border-[#FF5733]/40 text-[#FF6B4A]'
                              : 'bg-[var(--canvas-surface)] border-[var(--border-hairline)] text-[var(--ink-muted)]'
                          }`}
                        >
                          {repeatMode === 'one' ? <Repeat1 className="w-3.5 h-3.5" /> : <Repeat className="w-3.5 h-3.5" />}
                          <span>
                            {repeatMode === 'off' ? 'Lặp: Tắt' : repeatMode === 'all' ? 'Lặp: Tất cả' : 'Lặp: 1 bài'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: NOTIFICATIONS & SUBSCRIPTION */}
            {activeTab === 'notifications' && (
              <div className="space-y-5">
                <div className={cardCls}>
                  <div className="border-b border-[var(--border-hairline)] pb-4">
                    <h2 className="font-display font-bold text-lg text-[var(--ink)]">Thông báo hệ thống</h2>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Kiểm soát thông báo phát hành mới từ nghệ sĩ theo dõi và trạng thái kiểm duyệt.
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-[var(--canvas-surface)] border border-[var(--border-hairline)]">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-sm text-[var(--ink)]">
                        Nhận thông báo tương tác &amp; phát hành mới
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Bao gồm bình luận mới, lượt thích, bài hát mới từ nghệ sĩ bạn theo dõi và thông báo hệ thống.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifyEnabled}
                      onClick={() => setNotifyEnabled((prev) => !prev)}
                      className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                        notifyEnabled ? 'bg-[#FF5733]' : 'bg-[var(--border-ink)]'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                          notifyEnabled ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingProfile}
                      onClick={() => handleSaveProfile()}
                      className="streaming-btn px-5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Check className="w-4 h-4" />
                      <span>{savingProfile ? 'Đang lưu...' : 'Lưu tùy chọn thông báo'}</span>
                    </button>
                  </div>
                </div>

                <div className={cardCls}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                    <div>
                      <h2 className="font-display font-bold text-lg text-[var(--ink)] flex items-center gap-2">
                        <Crown className="w-5 h-5 text-[#FF5733]" />
                        <span>Gói dịch vụ &amp; Hạn mức Creator</span>
                      </h2>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        Theo dõi thời hạn gói thành viên và dung lượng đăng tải hiện có.
                      </p>
                    </div>
                    <NavLink
                      to="/upgrade"
                      className="streaming-btn px-4 py-2 text-xs inline-flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Quản lý / Nâng cấp gói</span>
                    </NavLink>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3.5 rounded-md bg-[var(--canvas-surface)] border border-[var(--border-hairline)] space-y-1">
                      <span className="text-[var(--ink-subtle)]">Gói hiện tại</span>
                      <p className="font-display font-bold text-base text-[#FF6B4A]">{tierLabel}</p>
                    </div>
                    <div className="p-3.5 rounded-md bg-[var(--canvas-surface)] border border-[var(--border-hairline)] space-y-1">
                      <span className="text-[var(--ink-subtle)]">Số tác phẩm đã đăng</span>
                      <p className="font-mono font-bold text-base tabular-nums text-[var(--ink)]">
                        {me?.trackCount ?? 0} bài hát
                      </p>
                    </div>
                    <div className="p-3.5 rounded-md bg-[var(--canvas-surface)] border border-[var(--border-hairline)] space-y-1">
                      <span className="text-[var(--ink-subtle)]">Ngày hết hạn gói</span>
                      <p className="font-mono font-bold text-sm text-[var(--ink)]">
                        {me?.subscriptionExpiresAt
                          ? new Date(me.subscriptionExpiresAt).toLocaleDateString('vi-VN')
                          : 'Không giới hạn'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--ink-muted)]">Thời lượng upload đã sử dụng</span>
                      <span className="font-mono tabular-nums text-[var(--ink)]">
                        {userIsArtistPro ? `${usedMinutes} phút / Không giới hạn` : `${usedMinutes} / ${maxFreeMinutes} phút`}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--canvas-subtle)] overflow-hidden">
                      <div
                        className="h-full bg-[#FF5733] transition-all"
                        style={{ width: `${quotaPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: SECURITY & ACCOUNT */}
            {activeTab === 'security' && (
              <div className="space-y-5">
                <form onSubmit={handleChangePassword} className={cardCls}>
                  <div className="border-b border-[var(--border-hairline)] pb-4 flex items-center gap-2.5">
                    <Lock className="w-5 h-5 text-[#FF5733]" />
                    <div>
                      <h2 className="font-display font-bold text-lg text-[var(--ink)]">Đổi mật khẩu bảo mật</h2>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Sử dụng mật khẩu tối thiểu 6 ký tự kết hợp chữ và số để bảo vệ tài khoản.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[var(--ink-muted)] block">Mật khẩu hiện tại</label>
                      <div className="relative">
                        <input
                          type={showCurrentPw ? 'text' : 'password'}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Nhập mật khẩu đang sử dụng"
                          className={`${inputCls} pr-10`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPw((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-subtle)] hover:text-[var(--ink)] cursor-pointer"
                        >
                          {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-[var(--ink-muted)] block">Mật khẩu mới</label>
                        <div className="relative">
                          <input
                            type={showNewPw ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Tối thiểu 6 ký tự"
                            className={`${inputCls} pr-10`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPw((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-subtle)] hover:text-[var(--ink)] cursor-pointer"
                          >
                            {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-[var(--ink-muted)] block">
                          Xác nhận mật khẩu mới
                        </label>
                        <input
                          type={showNewPw ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Nhập lại mật khẩu mới"
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-hairline)] flex justify-end">
                    <button
                      type="submit"
                      disabled={changingPw}
                      className="streaming-btn px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{changingPw ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}</span>
                    </button>
                  </div>
                </form>

                <div className={cardCls}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-display font-bold text-base text-[var(--ink)]">
                        Phiên đăng nhập trên trình duyệt này
                      </h3>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Kết thúc phiên làm việc hiện tại và xóa token xác thực cục bộ khỏi trình duyệt.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-4 py-2.5 rounded-md border border-rose-500/35 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Đăng xuất ngay</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
