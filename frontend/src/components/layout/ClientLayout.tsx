import React from 'react';
import { Outlet } from 'react-router-dom';
import { TopNavbar } from './TopNavbar';
import { PlayerBar } from './PlayerBar';
import { QueueDrawer } from './QueueDrawer';
import { LyricsOverlay } from './LyricsOverlay';

interface ClientLayoutProps {
  onOpenAuth?: () => void;
}

export const ClientLayout: React.FC<ClientLayoutProps> = ({ onOpenAuth }) => {
  return (
    <div className="min-h-screen bg-[#F4F3EE] text-[#0D0D0D] font-sans-ui selection:bg-[#FF3700] selection:text-white flex flex-col relative">
      
      {/* Persistent Top Navigation Bar */}
      <TopNavbar onOpenAuth={onOpenAuth} />

      {/* Main Content View with padding for bottom persistent player bar */}
      <main className="flex-1 pb-32">
        <Outlet />
      </main>

      {/* Global Bottom Audio Player Bar */}
      <PlayerBar />

      {/* Global Queue Drawer */}
      <QueueDrawer />

      {/* Global Realtime Synced Lyrics Overlay */}
      <LyricsOverlay />

    </div>
  );
};
