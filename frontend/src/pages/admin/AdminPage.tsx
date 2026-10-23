import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, AlertTriangle, Users, Layers, Activity } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#111317] text-[#E8ECEF] p-6 sm:p-12 font-sans-ui">
      <div className="max-w-[1200px] mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif-display font-bold text-2xl sm:text-3xl text-white">
                Sonora Admin Moderation Portal
              </h1>
              <p className="text-xs font-mono text-white/50">Trung tâm kiểm duyệt bản quyền, hậu kiểm & vận hành hệ sinh thái</p>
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

        {/* Admin Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
            <h3 className="font-serif-display font-bold text-lg text-white">Báo cáo Vi phạm</h3>
            <p className="text-xs text-white/60">2 đơn báo cáo cần thẩm định bản quyền âm thanh</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <Users className="w-8 h-8 text-cyan-400" />
            <h3 className="font-serif-display font-bold text-lg text-white">Người dùng & Tài khoản</h3>
            <p className="text-xs text-white/60">Tra cứu, phân quyền Admin, khóa/mở tài khoản</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <Layers className="w-8 h-8 text-emerald-400" />
            <h3 className="font-serif-display font-bold text-lg text-white">Quản lý Nội dung</h3>
            <p className="text-xs text-white/60">Cấu hình Thể loại metadata, Banner trang chủ</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <Activity className="w-8 h-8 text-purple-400" />
            <h3 className="font-serif-display font-bold text-lg text-white">Dashboard KPI</h3>
            <p className="text-xs text-white/60">Doanh thu gói Artist, tăng trưởng lượng stream</p>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-white/5 border border-white/10 text-center space-y-3">
          <p className="text-sm font-medium text-[#DCD5C5]">
            Kiến trúc 2 màn hình của Phân hệ Admin Portal sẽ được hoàn thiện chi tiết sau Client Layout.
          </p>
          <p className="text-xs text-white/40 font-mono">
            Routes: /admin/moderation • /admin/management
          </p>
        </div>
      </div>
    </div>
  );
};
