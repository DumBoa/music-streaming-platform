import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ClientLayout } from './components/layout/ClientLayout';
import { HomePage } from './pages/client/HomePage';
import { SearchPage } from './pages/client/SearchPage';
import { ProfilePage } from './pages/client/ProfilePage';
import { AuthLayout } from './layouts/AuthLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

const TrackDetailPage = lazy(() => import('./pages/details/TrackDetailPage'));
const AlbumDetailPage = lazy(() => import('./pages/details/AlbumDetailPage'));
const ArtistDetailPage = lazy(() => import('./pages/details/ArtistDetailPage'));
const PlaylistDetailPage = lazy(() => import('./pages/details/PlaylistDetailPage'));
const LibraryPage = lazy(() => import('./pages/details/LibraryPage'));
const SettingsPage = lazy(() => import('./pages/details/SettingsPage'));
const SubscriptionPage = lazy(() => import('./pages/details/SubscriptionPage'));

const StudioLayout = lazy(() =>
  import('./components/studio/StudioLayout').then((m) => ({ default: m.StudioLayout }))
);
const StudioPage = lazy(() =>
  import('./pages/studio/StudioPage').then((m) => ({ default: m.StudioPage }))
);
const TrackInsightsPage = lazy(() =>
  import('./pages/studio/TrackInsightsPage').then((m) => ({ default: m.TrackInsightsPage }))
);
const AdminPage = lazy(() =>
  import('./pages/admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);

const RouteFallback = () => (
  <div className="min-h-[45vh] flex items-center justify-center p-8 font-mono text-xs text-[var(--ink-muted)]">
    Đang tải giao diện...
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* ─── Client Layout ────────────────────────────────────────────────── */}
          <Route path="/" element={<ClientLayout />}>
            <Route index element={<HomePage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="track/:id" element={<TrackDetailPage />} />
            <Route path="album/:id" element={<AlbumDetailPage />} />
            <Route path="playlist/:id" element={<PlaylistDetailPage />} />
            <Route path="artist/:id" element={<ArtistDetailPage />} />
            <Route
              path="profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="library"
              element={
                <ProtectedRoute>
                  <LibraryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="subscription"
              element={
                <ProtectedRoute>
                  <SubscriptionPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* ─── Auth Layout ──────────────────────────────────────────────────── */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* ─── Creator Studio (USER: giới hạn 60 phút, ARTIST/ADMIN: không giới hạn) ── */}
          <Route
            path="/studio"
            element={
              <ProtectedRoute>
                <StudioLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudioPage />} />
            <Route path="tracks/:trackId/insights" element={<TrackInsightsPage />} />
            <Route path="*" element={<StudioPage />} />
          </Route>

          {/* ─── Admin Portal Layout (ADMIN) ──────────────────────────────────── */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminPage />
              </ProtectedRoute>
            }
          />

          {/* ─── Fallback Catch-all ──────────────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
