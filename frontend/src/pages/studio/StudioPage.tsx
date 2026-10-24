import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sliders, ArrowLeft, BarChart3, Upload, Music2, UserCircle2 } from 'lucide-react';

export const StudioPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#F4F3EE] text-[#0D0D0D] p-6 sm:p-12 font-sans-ui select-none">
      <div className="max-w-[1240px] mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#0D0D0D] pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FF3700] text-[#0D0D0D] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center font-bold">
              <Sliders className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE]">ARTIST PORTAL</span>
                <span className="text-xs font-mono font-bold text-[#FF3700]">STUDIO // 24-BIT</span>
              </div>
              <h1 className="font-display font-black text-2xl sm:text-4xl text-[#0D0D0D] uppercase tracking-tight mt-0.5">
                Sonora Creator Studio
              </h1>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="neo-btn-outline px-4 py-2 text-xs font-mono font-bold uppercase flex items-center gap-2 self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
            <span>Về trang nghe nhạc</span>
          </button>
        </div>

        {/* Studio Cards Grid in Neo-Brutalist Style */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-3 bg-white">
            <div className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-[#FF3700]">
              <BarChart3 className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-display font-black text-lg text-[#0D0D0D] uppercase">Dashboard Thống kê</h3>
            <p className="text-xs font-mono text-[#525049]">624.100 lượt nghe tháng này (+18.4% so với kỳ trước)</p>
          </div>

          <div className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-3 bg-white">
            <div className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-emerald-700">
              <Music2 className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-display font-black text-lg text-[#0D0D0D] uppercase">Quản lý Tác phẩm</h3>
            <p className="text-xs font-mono text-[#525049]">8 tác phẩm đã phát hành, 0 cảnh báo bản quyền</p>
          </div>

          <div className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-3 bg-white">
            <div className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-blue-700">
              <Upload className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-display font-black text-lg text-[#0D0D0D] uppercase">Đăng tải & Sync Lời</h3>
            <p className="text-xs font-mono text-[#525049]">Kéo thả file âm thanh WAV/FLAC và tải file .lrc</p>
          </div>

          <div className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-3 bg-white">
            <div className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-purple-700">
              <UserCircle2 className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-display font-black text-lg text-[#0D0D0D] uppercase">Hồ sơ Kênh</h3>
            <p className="text-xs font-mono text-[#525049]">Tùy biến ảnh bìa banner và ghim bài hát tiêu biểu</p>
          </div>
        </div>

        <div className="p-8 border-2 border-[#0D0D0D] bg-white shadow-[4px_4px_0px_#0D0D0D] text-center space-y-2">
          <p className="font-display font-bold text-sm text-[#0D0D0D] uppercase">
            Phân hệ Artist Studio & Quản lý phát hành bản quyền
          </p>
          <p className="text-xs font-mono text-[#525049]">
            Routes: /studio/analytics • /studio/music • /studio/upload • /studio/profile
          </p>
        </div>
      </div>
    </div>
  );
};
