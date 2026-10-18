import React, { useState } from 'react';
import {
  Search,
  Bell,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  PlusCircle,
  Volume2,
  Airplay,
  ListMusic,
  Settings,
  X,
  Lock,
  ArrowRight
} from 'lucide-react';

interface SonoraHomePageProps {
  onOpenAuth?: () => void;
}

export const SonoraHomePage: React.FC<SonoraHomePageProps> = ({ onOpenAuth }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [modalFeatureName, setModalFeatureName] = useState('Thêm vào Playlist');

  const triggerAuthReminder = (feature: string) => {
    setModalFeatureName(feature);
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#1A1815] pb-28 font-sans-ui selection:bg-[#1A1815] selection:text-white">
      {/* ─── Top Navigation Bar ────────────────────────────────────────────── */}
      <header className="px-6 lg:px-12 py-5 flex items-center justify-between border-b border-[#EAE5DA]">
        {/* Left: Brand Logo & Navigation Links */}
        <div className="flex items-center gap-8">
          <a href="#" className="font-serif-display font-bold text-2xl tracking-[0.12em] text-[#1A1815] hover:opacity-90">
            SONORA
          </a>
          <nav className="hidden md:flex items-center gap-6 text-[14px] font-medium text-[#4A463F]">
            <a href="#" className="text-[#1A1815] font-semibold">Home</a>
            <a href="#" className="hover:text-[#1A1815] transition-colors">Explore</a>
            <a href="#" className="hover:text-[#1A1815] transition-colors">Genres</a>
          </nav>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 max-w-md mx-6 hidden sm:block">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#8C877D] absolute left-3.5" />
            <input
              type="text"
              placeholder="Search artist, track, or mood..."
              className="w-full bg-white/60 border border-[#E0DACE] rounded-full pl-10 pr-12 py-2 text-[13px] text-[#1A1815] placeholder:text-[#8C877D] focus:outline-none focus:border-[#1A1815] focus:bg-white transition-all"
            />
            <div className="absolute right-3 px-1.5 py-0.5 rounded bg-[#EAE5DA] text-[11px] font-mono text-[#6A655C]">
              ⌘ K
            </div>
          </div>
        </div>

        {/* Right: Actions & Profile */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => triggerAuthReminder('Gói Sonora Premium')}
            className="px-4 py-1.5 rounded-full border border-[#D5CFC2] hover:border-[#1A1815] text-[13px] font-medium text-[#1A1815] transition-colors bg-transparent"
          >
            Go Premium
          </button>

          <button
            onClick={() => triggerAuthReminder('Thông báo')}
            className="p-2 text-[#4A463F] hover:text-[#1A1815] relative transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5 stroke-[1.75]" />
            <span className="w-1.5 h-1.5 rounded-full bg-orange-600 absolute top-1.5 right-1.5"></span>
          </button>

          <button
            onClick={() => onOpenAuth ? onOpenAuth() : triggerAuthReminder('Tài khoản cá nhân')}
            className="w-8 h-8 rounded-full overflow-hidden border border-[#D5CFC2] focus:ring-2 focus:ring-[#1A1815] transition-all"
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </header>

      {/* ─── Main Content Container ────────────────────────────────────────── */}
      <main className="max-w-[1360px] mx-auto px-6 lg:px-12 pt-8 sm:pt-12 space-y-12">
        
        {/* ─── Hero Section: Split 2 Columns ─────────────────────────────── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Text */}
          <div className="lg:col-span-6 space-y-5 pr-0 lg:pr-6">
            <h1 className="font-serif-display text-[46px] sm:text-[58px] lg:text-[64px] font-normal tracking-[-0.03em] leading-[1.05] text-[#1A1815]">
              Find your next <br />
              favorite sound.
            </h1>
            <p className="text-[#6B665E] text-[15px] sm:text-[16px] leading-relaxed max-w-md font-normal">
              A curated, art-directed space for underground, indie, and alternative archives. Hand-picked for the modern listener.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <button
                onClick={() => setIsPlaying(true)}
                className="px-6 py-3 rounded-full bg-[#181816] hover:bg-black text-white text-[14px] font-medium transition-all shadow-sm active:scale-95"
              >
                Explore Music
              </button>
              <button
                onClick={() => triggerAuthReminder('Xem tính năng')}
                className="px-4 py-3 rounded-full text-[#1A1815] hover:text-black text-[14px] font-medium transition-colors"
              >
                View Features
              </button>
            </div>
          </div>

          {/* Right Hero: Album of the Week Card */}
          <div className="lg:col-span-6">
            <div className="relative rounded-[22px] overflow-hidden shadow-xl aspect-[16/9] sm:aspect-[16/9.2] group">
              <img
                src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1200&auto=format&fit=crop"
                alt="Album of the week: Still Life by The Archive"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.9]"
              />
              
              {/* Bottom Card Controls Bar */}
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-black/85 via-black/50 to-transparent flex items-center justify-between text-white">
                <span className="text-[11px] sm:text-[12px] font-mono tracking-wider font-semibold uppercase truncate pr-4">
                  ALBUM OF THE WEEK: “STILL LIFE” BY THE ARCHIVE
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="hover:scale-110 transition-transform p-1"
                    title="Previous"
                  >
                    <SkipBack className="w-4 h-4 fill-white" />
                  </button>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="hover:scale-110 transition-transform p-1"
                    title="Play / Pause"
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                  </button>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="hover:scale-110 transition-transform p-1"
                    title="Next"
                  >
                    <SkipForward className="w-4 h-4 fill-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 01 / MADE FOR YOUR MOOD ────────────────────────────────────── */}
        <section className="space-y-4">
          <h2 className="text-[12px] font-mono tracking-[0.14em] font-semibold text-[#1A1815] uppercase">
            01 / MADE FOR YOUR MOOD
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {/* Card 1: Subterranean Beats */}
            <div
              onClick={() => setIsPlaying(true)}
              className="cursor-pointer group space-y-2.5"
            >
              <div className="rounded-[18px] overflow-hidden aspect-[4/5] bg-[#EAE5DA] shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=600&auto=format&fit=crop"
                  alt="Subterranean Beats"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div>
                <h3 className="font-semibold text-[15px] text-[#1A1815] leading-snug">Subterranean Beats</h3>
                <p className="text-[12px] text-[#7A756C]">30 Tracks</p>
              </div>
            </div>

            {/* Card 2: Solitary Focus */}
            <div
              onClick={() => setIsPlaying(true)}
              className="cursor-pointer group space-y-2.5"
            >
              <div className="rounded-[18px] overflow-hidden aspect-[4/5] bg-[#EAE5DA] shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=600&auto=format&fit=crop"
                  alt="Solitary Focus"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div>
                <h3 className="font-semibold text-[15px] text-[#1A1815] leading-snug">Solitary Focus</h3>
                <p className="text-[12px] text-[#7A756C]">30 Tracks</p>
              </div>
            </div>

            {/* Card 3: Rainy Afternoon */}
            <div
              onClick={() => setIsPlaying(true)}
              className="cursor-pointer group space-y-2.5"
            >
              <div className="rounded-[18px] overflow-hidden aspect-[4/5] bg-[#EAE5DA] shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=600&auto=format&fit=crop"
                  alt="Rainy Afternoon"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div>
                <h3 className="font-semibold text-[15px] text-[#1A1815] leading-snug">Rainy Afternoon</h3>
                <p className="text-[12px] text-[#7A756C]">30 Tracks</p>
              </div>
            </div>

            {/* Card 4: Late Night Drive */}
            <div
              onClick={() => setIsPlaying(true)}
              className="cursor-pointer group space-y-2.5"
            >
              <div className="rounded-[18px] overflow-hidden aspect-[4/5] bg-[#EAE5DA] shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop"
                  alt="Late Night Drive"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div>
                <h3 className="font-semibold text-[15px] text-[#1A1815] leading-snug">Late Night Drive</h3>
                <p className="text-[12px] text-[#7A756C]">30 Tracks</p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 02 / TRENDING THIS WEEK ────────────────────────────────────── */}
        <section className="space-y-4">
          <h2 className="text-[12px] font-mono tracking-[0.14em] font-semibold text-[#1A1815] uppercase">
            02 / TRENDING THIS WEEK
          </h2>

          <div className="bg-[#FAF8F3] border border-[#E5E0D5] rounded-2xl p-4 sm:p-5 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-[#EAE5DA]">
              
              {/* Track 1: Vapor Trails */}
              <div className="flex items-center gap-3.5 pt-3 md:pt-0 first:pt-0">
                <span className="font-mono text-[14px] text-[#6A655C] w-4 font-semibold">1</span>
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
                  alt="Vapor Trails"
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-[14px] font-semibold text-[#1A1815] truncate">Vapor Trails</h4>
                  <p className="text-[12px] text-[#7A756C] truncate">Kari Faux</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {/* Waveform graphic */}
                  <div className="flex items-center gap-0.5 h-4 text-[#A8A296]">
                    <span className="w-0.5 h-2 bg-current rounded-full"></span>
                    <span className="w-0.5 h-3 bg-current rounded-full"></span>
                    <span className="w-0.5 h-4 bg-current rounded-full"></span>
                    <span className="w-0.5 h-1.5 bg-current rounded-full"></span>
                    <span className="w-0.5 h-3 bg-current rounded-full"></span>
                  </div>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-1.5 text-[#1A1815] hover:scale-110 transition-transform"
                    title="Play track"
                  >
                    <Play className="w-3.5 h-3.5 fill-[#1A1815]" />
                  </button>
                </div>
              </div>

              {/* Track 2: Nostalgia */}
              <div className="flex items-center gap-3.5 pt-3 md:pt-0 md:pl-6">
                <span className="font-mono text-[14px] text-[#6A655C] w-4 font-semibold">2</span>
                <img
                  src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=200&auto=format&fit=crop"
                  alt="Nostalgia"
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-[14px] font-semibold text-[#1A1815] truncate">Nostalgia</h4>
                  <p className="text-[12px] text-[#7A756C] truncate">The Echo Park</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-0.5 h-4 text-[#A8A296]">
                    <span className="w-0.5 h-1.5 bg-current rounded-full"></span>
                    <span className="w-0.5 h-4 bg-current rounded-full"></span>
                    <span className="w-0.5 h-2.5 bg-current rounded-full"></span>
                    <span className="w-0.5 h-3.5 bg-current rounded-full"></span>
                    <span className="w-0.5 h-1.5 bg-current rounded-full"></span>
                  </div>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-1.5 text-[#1A1815] hover:scale-110 transition-transform"
                    title="Play track"
                  >
                    <Play className="w-3.5 h-3.5 fill-[#1A1815]" />
                  </button>
                </div>
              </div>

              {/* Track 3: Subterranean */}
              <div className="flex items-center gap-3.5 pt-3 md:pt-0 md:pl-6">
                <span className="font-mono text-[14px] text-[#6A655C] w-4 font-semibold">3</span>
                <img
                  src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=200&auto=format&fit=crop"
                  alt="Subterranean"
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-[14px] font-semibold text-[#1A1815] truncate">Subterranean</h4>
                  <p className="text-[12px] text-[#7A756C] truncate">Aero</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-0.5 h-4 text-[#A8A296]">
                    <span className="w-0.5 h-3 bg-current rounded-full"></span>
                    <span className="w-0.5 h-1.5 bg-current rounded-full"></span>
                    <span className="w-0.5 h-4 bg-current rounded-full"></span>
                    <span className="w-0.5 h-2 bg-current rounded-full"></span>
                    <span className="w-0.5 h-3 bg-current rounded-full"></span>
                  </div>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-1.5 text-[#1A1815] hover:scale-110 transition-transform"
                    title="Play track"
                  >
                    <Play className="w-3.5 h-3.5 fill-[#1A1815]" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ─── 03 / DISCOVER ARTISTS ───────────────────────────────────────── */}
        <section className="space-y-4">
          <h2 className="text-[12px] font-mono tracking-[0.14em] font-semibold text-[#1A1815] uppercase">
            03 / DISCOVER ARTISTS
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {/* Artist 1: MARA SILVA */}
            <div className="relative rounded-[20px] overflow-hidden aspect-[3.8/5] group shadow-sm bg-[#EAE5DA]">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop"
                alt="Mara Silva"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <button
                onClick={() => triggerAuthReminder('Theo dõi nghệ sĩ')}
                className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/40 hover:bg-black/65 backdrop-blur-md text-[11px] font-medium text-white transition-colors flex items-center gap-1"
              >
                <span>+ Follow</span>
              </button>
              <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                <h3 className="font-mono text-[13px] font-semibold tracking-wider text-white uppercase">
                  MARA SILVA
                </h3>
              </div>
            </div>

            {/* Artist 2: JULIAN CADE */}
            <div className="relative rounded-[20px] overflow-hidden aspect-[3.8/5] group shadow-sm bg-[#EAE5DA]">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop"
                alt="Julian Cade"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <button
                onClick={() => triggerAuthReminder('Theo dõi nghệ sĩ')}
                className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/40 hover:bg-black/65 backdrop-blur-md text-[11px] font-medium text-white transition-colors flex items-center gap-1"
              >
                <span>+ Follow</span>
              </button>
              <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                <h3 className="font-mono text-[13px] font-semibold tracking-wider text-white uppercase">
                  JULIAN CADE
                </h3>
              </div>
            </div>

            {/* Artist 3: ORION BAY */}
            <div className="relative rounded-[20px] overflow-hidden aspect-[3.8/5] group shadow-sm bg-[#EAE5DA]">
              <img
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600&auto=format&fit=crop"
                alt="Orion Bay"
                className="w-full h-full object-cover filter grayscale contrast-125 group-hover:scale-105 transition-transform duration-500"
              />
              <button
                onClick={() => triggerAuthReminder('Theo dõi nghệ sĩ')}
                className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/40 hover:bg-black/65 backdrop-blur-md text-[11px] font-medium text-white transition-colors flex items-center gap-1"
              >
                <span>+ Follow</span>
              </button>
              <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                <h3 className="font-mono text-[13px] font-semibold tracking-wider text-white uppercase">
                  ORION BAY
                </h3>
              </div>
            </div>

            {/* Artist 4: CHLOE ZHOU */}
            <div className="relative rounded-[20px] overflow-hidden aspect-[3.8/5] group shadow-sm bg-[#EAE5DA]">
              <img
                src="https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=600&auto=format&fit=crop"
                alt="Chloe Zhou"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <button
                onClick={() => triggerAuthReminder('Theo dõi nghệ sĩ')}
                className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/40 hover:bg-black/65 backdrop-blur-md text-[11px] font-medium text-white transition-colors flex items-center gap-1"
              >
                <span>+ Follow</span>
              </button>
              <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                <h3 className="font-mono text-[13px] font-semibold tracking-wider text-white uppercase">
                  CHLOE ZHOU
                </h3>
              </div>
            </div>

          </div>
        </section>

      </main>

      {/* ─── Bottom Fixed Music Player Bar ───────────────────────────────── */}
      <div className="fixed bottom-0 inset-x-0 bg-[#F0EDE5] border-t border-[#E2DCD1] px-6 lg:px-12 py-3 z-50 flex items-center justify-between shadow-lg">
        {/* Left Track Info */}
        <div className="flex items-center gap-3.5 w-1/4 min-w-[200px]">
          <img
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=160&auto=format&fit=crop"
            alt="Now playing: Echoes"
            className="w-11 h-11 rounded-lg object-cover shadow-sm shrink-0"
          />
          <div className="min-w-0">
            <h4 className="text-[14px] font-semibold text-[#1A1815] truncate">Echoes</h4>
            <p className="text-[12px] text-[#7A756C] truncate">Milo & the Muse</p>
          </div>
          <button
            onClick={() => triggerAuthReminder('Thêm bài hát vào Playlist')}
            className="text-[#5A554C] hover:text-[#1A1815] p-1 transition-colors"
            title="Add to playlist"
          >
            <PlusCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Center Controls & Progress Bar */}
        <div className="flex-1 max-w-xl flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-5 text-[#2A2722]">
            <button className="hover:text-black transition-colors" title="Shuffle">
              <Shuffle className="w-3.5 h-3.5" />
            </button>
            <button className="hover:text-black transition-colors" title="Previous">
              <SkipBack className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-8 h-8 rounded-full bg-[#1D3557] hover:bg-[#152740] text-white flex items-center justify-center transition-transform hover:scale-105 shadow-sm"
              title="Play / Pause"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
            </button>
            <button className="hover:text-black transition-colors" title="Next">
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
            <button className="hover:text-black transition-colors" title="Repeat">
              <Repeat className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="w-full flex items-center gap-3 text-[11px] font-mono text-[#7A756C]">
            <span>1:24</span>
            <div className="flex-1 h-1 bg-[#DED8CB] rounded-full overflow-hidden cursor-pointer relative group">
              <div className="h-full bg-[#2563EB] rounded-full w-[36%] transition-all"></div>
            </div>
            <span>3:45</span>
          </div>
        </div>

        {/* Right Aux Controls */}
        <div className="flex items-center justify-end gap-4 w-1/4 text-[#5A554C]">
          <button className="hover:text-[#1A1815] transition-colors" title="Volume">
            <Volume2 className="w-4 h-4" />
          </button>
          <button className="hover:text-[#1A1815] transition-colors" title="Devices">
            <Airplay className="w-4 h-4" />
          </button>
          <button className="hover:text-[#1A1815] transition-colors" title="Queue">
            <ListMusic className="w-4 h-4" />
          </button>
          <button className="hover:text-[#1A1815] transition-colors" title="Settings">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─── Gentle Auth Reminder Modal (Non-intrusive) ───────────────────── */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF8F3] border border-[#E5E0D5] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-700">
                <Lock className="w-5 h-5" />
              </div>
              <button
                onClick={() => setShowAuthModal(false)}
                className="p-1 text-[#8C877D] hover:text-[#1A1815] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="font-serif-display text-2xl font-bold text-[#1A1815]">
                Đăng nhập để sử dụng tính năng
              </h3>
              <p className="text-[13px] text-[#6B665E] mt-1.5 leading-relaxed">
                Bạn vừa thao tác tính năng <span className="font-semibold text-[#1A1815]">{modalFeatureName}</span>. Bạn hoàn toàn có thể tiếp tục nghe nhạc tự do tại sảnh, hoặc đăng nhập để lưu trữ thư viện riêng của mình.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  setShowAuthModal(false);
                  if (onOpenAuth) onOpenAuth();
                }}
                className="flex-1 py-2.5 px-4 rounded-full bg-[#181816] hover:bg-black text-white text-[13px] font-medium transition-all flex items-center justify-center gap-1.5"
              >
                <span>Đăng nhập ngay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setShowAuthModal(false)}
                className="py-2.5 px-4 rounded-full border border-[#D5CFC2] hover:bg-[#EAE5DA] text-[13px] font-medium text-[#1A1815] transition-colors"
              >
                Để sau
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
