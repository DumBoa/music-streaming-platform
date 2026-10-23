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
    <div className="min-h-screen bg-[#F5F2EB] text-[#1A1815] font-sans-ui selection:bg-[#1A1815] selection:text-white flex flex-col relative">
      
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
