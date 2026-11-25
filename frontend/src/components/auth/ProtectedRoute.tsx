import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Crown } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const needsArtist = allowedRoles.includes('ARTIST') && user.role === 'USER';
    return (
      <div className="min-h-screen bg-[#F4F3EE] flex items-center justify-center p-6 font-sans-ui">
        <div className="max-w-md w-full bg-white border-2 border-[#0D0D0D] shadow-[6px_6px_0px_#0D0D0D] p-8 space-y-5 text-center">
          <div className="w-12 h-12 mx-auto bg-[#FF3700] border-2 border-[#0D0D0D] shadow-[2px_2px_0px_#0D0D0D] flex items-center justify-center text-[#0D0D0D]">
            <ShieldAlert className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div className="space-y-2">
            <span className="neo-badge bg-[#0D0D0D] text-[#F4F3EE]">403 // HẠN CHẾ QUYỀN</span>
            <h1 className="font-display font-black text-2xl text-[#0D0D0D] uppercase">
              Không có quyền truy cập
            </h1>
            <p className="font-mono text-xs text-[#525049] leading-relaxed">
              {needsArtist
                ? 'Khu vực Artist Studio yêu cầu tài khoản Nghệ sĩ (ARTIST). Bạn có thể nâng cấp gói Artist Pro để mở khóa ngay.'
                : `Tài khoản hiện tại (${user.role}) không đủ quyền truy cập khu vực này.`}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => navigate('/')}
              className="neo-btn-outline flex-1 py-2.5 px-4 text-xs font-mono font-bold uppercase flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Về trang chủ</span>
            </button>
            {needsArtist && (
              <button
                onClick={() => navigate('/subscription')}
                className="neo-btn flex-1 py-2.5 px-4 text-xs font-mono font-bold uppercase flex items-center justify-center gap-2"
              >
                <Crown className="w-4 h-4" />
                <span>Nâng cấp Artist</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
