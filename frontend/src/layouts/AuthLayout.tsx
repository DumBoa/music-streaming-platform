import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, Disc3, Volume2 } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-[#F4F3EE] text-[#0D0D0D] font-sans-ui flex flex-col lg:flex-row selection:bg-[#FF3700] selection:text-white select-none">
      {/* ─── Left Side: Form Container ───────────────────────────────────────── */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 min-h-screen bg-[#F4F3EE] relative z-10 shrink-0 border-r-2 border-[#0D0D0D]">
        {/* Top bar with back to home navigation */}
        <div className="flex items-center justify-between pb-4 border-b-2 border-[#0D0D0D]">
          <NavLink
            to="/"
            className="neo-btn-outline px-3.5 py-1.5 text-xs font-mono font-bold uppercase flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Trang chủ Sonora</span>
          </NavLink>

          <div className="flex items-center gap-2">
            <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-[#0D0D0D] font-bold">
              SONORA ARCHIVES
            </span>
          </div>
        </div>

        {/* Center Outlet (Login / Register / Reset) */}
        <div className="my-auto py-8 w-full max-w-sm sm:max-w-md mx-auto">
          <Outlet />
        </div>

        {/* Bottom subtle footer */}
        <div className="text-center text-[11px] font-mono font-bold text-[#525049] pt-4 border-t-2 border-[#0D0D0D]">
          <span>&copy; {new Date().getFullYear()} SONORA SOUND SYSTEM • SWISS HIGH-FIDELITY ARCHIVE</span>
        </div>
      </div>

      {/* ─── Right Side: Curated Editorial Showcase ─────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 relative min-h-screen overflow-hidden bg-[#0D0D0D] flex-col justify-between p-10 xl:p-14">
        {/* Background Image */}
        <img
          src="/sonora_auth_hero.jpg"
          alt="Sonora Analog Vinyl Sanctuary"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
        />

        {/* Contrast Lighting Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/60 pointer-events-none" />

        {/* Top Header Badge Overlay */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-[#0D0D0D] border-2 border-white shadow-[2px_2px_0px_#FF3700] text-white text-xs font-mono font-bold">
            <Disc3 className="w-4 h-4 text-[#FF3700] animate-spin-slow" />
            <span>EDITION NO. 01 // SWISS ARCHIVE</span>
          </div>

          <div className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-white text-[11px]">
            24-BIT / 96KHZ LOSSLESS
          </div>
        </div>

        {/* Bottom Floating Neo-Brutalist Showcase Card */}
        <div className="relative z-10 max-w-md xl:max-w-lg">
          <div className="bg-[#0D0D0D] border-2 border-white p-6 sm:p-7 shadow-[6px_6px_0px_#FF3700] text-white space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="neo-badge bg-[#FF3700] text-[#0D0D0D] border-white text-[9.5px] mb-1.5 block w-fit">
                  ĐANG PHÁT TỪ PHÒNG THU
                </span>
                <h3 className="font-display font-black text-2xl text-white uppercase tracking-tight">
                  Autumn Leaves on Vinyl
                </h3>
                <p className="text-xs font-mono text-white/70 mt-0.5">
                  The Miles Davis Quintet · 1958 Master Tape
                </p>
              </div>

              {/* Animated Equalizer Bars */}
              <div className="flex items-end gap-1 h-6 shrink-0 bg-white/10 px-2 py-1.5 border border-white/20">
                <span className="w-1 bg-[#FF3700] animate-equalizer-1 h-3" />
                <span className="w-1 bg-[#FF3700] animate-equalizer-2 h-5" />
                <span className="w-1 bg-[#FF3700] animate-equalizer-3 h-4" />
                <span className="w-1 bg-[#FF3700] animate-equalizer-4 h-2" />
              </div>
            </div>

            <p className="text-xs sm:text-sm text-white/80 leading-relaxed border-t border-white/20 pt-3 font-sans-ui">
              "Sonora bảo tồn trọn vẹn độ ấm mộc mạc và chiều sâu cảm xúc của từng vòng quay đĩa than trong thời đại số."
            </p>

            <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-white/50 pt-2 border-t border-white/10">
              <span className="flex items-center gap-1.5 text-white/80 font-bold">
                <Volume2 className="w-3.5 h-3.5 text-[#FF3700]" />
                Âm thanh nguyên bản
              </span>
              <span className="text-[#FF3700] font-bold">120,490 Thính giả trực tuyến</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
