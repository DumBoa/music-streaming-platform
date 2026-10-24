import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, AlertTriangle, Users, Layers, Activity } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#F4F3EE] text-[#0D0D0D] p-6 sm:p-12 font-sans-ui select-none">
      <div className="max-w-[1240px] mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#0D0D0D] pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FF3700] text-[#0D0D0D] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE]">ADMIN PORTAL</span>
                <span className="text-xs font-mono font-bold text-[#FF3700]">MODERATION // HQ</span>
              </div>
              <h1 className="font-display font-black text-2xl sm:text-4xl text-[#0D0D0D] uppercase tracking-tight mt-0.5">
                Sonora Admin Moderation Portal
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

        {/* Admin Cards Grid in Neo-Brutalist Style */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-3 bg-white">
            <div className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-amber-600">
              <AlertTriangle className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-display font-black text-lg text-[#0D0D0D] uppercase">Báo cáo Vi phạm</h3>
            <p className="text-xs font-mono text-[#525049]">2 đơn báo cáo cần thẩm định bản quyền âm thanh</p>
          </div>

          <div className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-3 bg-white">
            <div className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-blue-700">
              <Users className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-display font-black text-lg text-[#0D0D0D] uppercase">Người dùng & Tài khoản</h3>
            <p className="text-xs font-mono text-[#525049]">Tra cứu, phân quyền Admin, khóa/mở tài khoản</p>
          </div>

          <div className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-3 bg-white">
            <div className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-emerald-700">
              <Layers className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-display font-black text-lg text-[#0D0D0D] uppercase">Quản lý Nội dung</h3>
            <p className="text-xs font-mono text-[#525049]">Cấu hình Thể loại metadata, Banner trang chủ</p>
          </div>

          <div className="neo-card p-6 border-2 border-[#0D0D0D] shadow-[4px_4px_0px_#0D0D0D] space-y-3 bg-white">
            <div className="w-10 h-10 bg-white border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-purple-700">
              <Activity className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-display font-black text-lg text-[#0D0D0D] uppercase">Dashboard KPI</h3>
            <p className="text-xs font-mono text-[#525049]">Doanh thu gói Artist, tăng trưởng lượng stream</p>
          </div>
        </div>

        <div className="p-8 border-2 border-[#0D0D0D] bg-white shadow-[4px_4px_0px_#0D0D0D] text-center space-y-2">
          <p className="font-display font-bold text-sm text-[#0D0D0D] uppercase">
            Phân hệ Admin Portal // Trung tâm Giám sát Hậu kiểm
          </p>
          <p className="text-xs font-mono text-[#525049]">
            Routes: /admin/moderation • /admin/management
          </p>
        </div>
      </div>
    </div>
  );
};
