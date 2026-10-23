import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ClientLayout } from './components/layout/ClientLayout';
import { HomePage } from './pages/client/HomePage';
import { SearchPage } from './pages/client/SearchPage';
import {
  TrackDetailPage,
  AlbumDetailPage,
  ArtistDetailPage,
  PlaylistDetailPage,
  LibraryPage,
  SettingsPage,
  SubscriptionPage
} from './pages/client/DetailPages';
import { AuthLayout } from './layouts/AuthLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { StudioPage } from './pages/studio/StudioPage';
import { AdminPage } from './pages/admin/AdminPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ─── Client Layout (9 Màn hình chính & Global Player Bar) ──────────── */}
        <Route path="/" element={<ClientLayout />}>
          <Route index element={<HomePage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="track/:id" element={<TrackDetailPage />} />
          <Route path="album/:id" element={<AlbumDetailPage />} />
          <Route path="playlist/:id" element={<PlaylistDetailPage />} />
          <Route path="artist/:id" element={<ArtistDetailPage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="subscription" element={<SubscriptionPage />} />
        </Route>

        {/* ─── Auth Layout (3 Màn hình: Đăng nhập, Đăng ký + OTP, Đặt lại mật khẩu) ─── */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* ─── Artist Studio Layout ────────────────────────────────────────── */}
        <Route path="/studio" element={<StudioPage />} />
        <Route path="/studio/*" element={<StudioPage />} />

        {/* ─── Admin Portal Layout ─────────────────────────────────────────── */}
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/*" element={<AdminPage />} />

        {/* ─── Fallback Catch-all ──────────────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
