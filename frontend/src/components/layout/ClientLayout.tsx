import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import { PlayerBar } from './PlayerBar';
import { QueueDrawer } from './QueueDrawer';
import { LyricsOverlay } from './LyricsOverlay';
import { usePlayerStore } from '../../store/usePlayerStore';

interface ClientLayoutProps {
  onOpenAuth?: () => void;
}

export const ClientLayout: React.FC<ClientLayoutProps> = ({ onOpenAuth }) => {
  const { isQueueOpen } = usePlayerStore();

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] font-sans-ui selection:bg-[#FF5733] selection:text-white flex relative transition-colors duration-200">
      {/* Persistent Left Sidebar (Desktop) & Bottom Nav (Mobile) */}
      <Sidebar />

      {/* Center Main Column */}
      <div
        className={`flex-1 flex flex-col min-w-0 lg:pl-60 transition-[padding] duration-200 ${
          isQueueOpen ? 'xl:pr-[340px]' : ''
        }`}
      >
        {/* Sticky Glass Top Header */}
        <TopNavbar onOpenAuth={onOpenAuth} />

        {/* Main Content View with padding for floating bottom player bar */}
        <main className="flex-1 pb-40 lg:pb-32">
          <Outlet />
        </main>
      </div>

      {/* Right Docked Lyrics & Queue Drawer (matching reference 3-column layout) */}
      <QueueDrawer />

      {/* Global Floating Bottom Audio Player Bar */}
      <PlayerBar />

      {/* Fullscreen Realtime Synced Lyrics Overlay */}
      <LyricsOverlay />
    </div>
  );
};
