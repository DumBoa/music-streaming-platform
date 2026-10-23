import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-[#EDE7DC] text-[#1E1B18] font-sans-ui flex flex-col lg:flex-row selection:bg-[#D25828] selection:text-white">
      {/* ─── Left Side: Form Container ───────────────────────────────────────── */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 min-h-screen bg-[#EDE7DC] relative z-10 shrink-0">
        {/* Top bar with back to home navigation */}
        <div className="flex items-center justify-between pb-4">
          <NavLink
            to="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E2DBD0] hover:bg-[#D8D0C3] border border-[#D5CDBC] text-xs font-mono text-[#4A453E] hover:text-[#1E1B18] transition-all group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform text-[#D25828]" />
            <span>Trang chủ Sonora</span>
          </NavLink>

          <span className="text-[11px] font-mono tracking-widest uppercase text-[#8C8476]">
            SONARA ARCHIVES
          </span>
        </div>

        {/* Center Outlet (Login / Register / Reset) */}
        <div className="my-auto py-6 w-full max-w-sm sm:max-w-md mx-auto">
          <Outlet />
        </div>

        {/* Bottom subtle footer */}
        <div className="text-center text-[11px] font-mono text-[#8C8476] pt-4 border-t border-[#DDD6C8]/80">
          <span>&copy; {new Date().getFullYear()} SONARA SOUND SYSTEM • ARCHIVE EDITION</span>
        </div>
      </div>

      {/* ─── Right Side: Scrapbook Collage Artwork ─────────────────────────── */}
      <div className="hidden lg:block lg:w-1/2 relative min-h-screen overflow-hidden bg-[#EDE7DC]">
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('/collage_right.jpg')` }}
        />
      </div>
    </div>
  );
};


