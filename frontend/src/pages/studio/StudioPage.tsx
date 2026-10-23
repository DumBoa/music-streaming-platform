import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sliders, ArrowLeft, BarChart3, Upload, Music2, UserCircle2 } from 'lucide-react';

export const StudioPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#141210] text-[#F5F2EB] p-6 sm:p-12 font-sans-ui">
      <div className="max-w-[1200px] mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#C25E38] text-white flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif-display font-bold text-2xl sm:text-3xl text-white">
                Sonora Creator Studio
              </h1>
              <p className="text-xs font-mono text-white/50">Phòng thu âm & Trung tâm quản trị tác quyền nghệ sĩ</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 text-xs font-medium text-white/80 hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về trang chủ nghe nhạc</span>
          </button>
        </div>

        {/* Studio Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <BarChart3 className="w-8 h-8 text-[#C25E38]" />
            <h3 className="font-serif-display font-bold text-lg text-white">Dashboard Thống kê</h3>
            <p className="text-xs text-white/60">624.100 lượt nghe tháng này (+18.4% so với kỳ trước)</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <Music2 className="w-8 h-8 text-[#4B6B4A]" />
            <h3 className="font-serif-display font-bold text-lg text-white">Quản lý Tác phẩm</h3>
            <p className="text-xs text-white/60">8 tác phẩm đã phát hành, 0 cảnh báo bản quyền</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <Upload className="w-8 h-8 text-[#2F5061]" />
            <h3 className="font-serif-display font-bold text-lg text-white">Đăng tải & Sync Lời</h3>
            <p className="text-xs text-white/60">Kéo thả file âm thanh WAV/FLAC và tải file .lrc</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <UserCircle2 className="w-8 h-8 text-[#B5537A]" />
            <h3 className="font-serif-display font-bold text-lg text-white">Hồ sơ Kênh</h3>
            <p className="text-xs text-white/60">Tùy biến ảnh bìa banner và ghim bài hát tiêu biểu</p>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-white/5 border border-white/10 text-center space-y-3">
          <p className="text-sm font-medium text-[#DCD5C5]">
            Kiến trúc 4 màn hình của Phân hệ Artist Studio sẽ được thiết kế chuyên sâu ở Phần tiếp theo.
          </p>
          <p className="text-xs text-white/40 font-mono">
            Routes: /studio/analytics • /studio/music • /studio/upload • /studio/profile
          </p>
        </div>
      </div>
    </div>
  );
};
