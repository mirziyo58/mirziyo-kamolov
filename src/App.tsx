import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { DataProvider } from './contexts/DataContext';
import { SecretsProvider } from './contexts/SecretsContext';
import { BootScreen } from './components/BootScreen';
import { ParticleBackground } from './components/ParticleBackground';
import { TopBar } from './components/TopBar';
import { CursorTrail } from './components/effects/CursorTrail';
import { SecretWindowModal } from './components/effects/SecretWindowModal';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary routes to boost initial load speed
const LazyRoomPage = lazy(() =>
  import('./pages/RoomPage').then((m) => ({ default: m.RoomPage }))
);
const LazyDesktopPage = lazy(() =>
  import('./pages/DesktopPage').then((m) => ({ default: m.DesktopPage }))
);
const LazyAdminPage = lazy(() => import('./pages/AdminPage'));
const LazyNotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const BOOT_SESSION_KEY = 'mirziyo_os_booted';

function shouldShowBootScreen(): boolean {
  try {
    return sessionStorage.getItem(BOOT_SESSION_KEY) !== 'true';
  } catch {
    return true;
  }
}

function RouteFallback() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-[var(--surface-canvas)] text-xs text-[var(--text-muted)]">
      Mirziyo OS...
    </div>
  );
}

function AppShell() {
  const [showBoot, setShowBoot] = useState<boolean>(shouldShowBootScreen);
  const location = useLocation();
  const isRoomRoute = location.pathname === '/room';
  const isDesktopRoute = location.pathname === '/desktop';
  const isAdminRoute = location.pathname === '/admin';

  const handleBootComplete = () => {
    try {
      sessionStorage.setItem(BOOT_SESSION_KEY, 'true');
    } catch {
      // Ignore storage access errors
    }
    setShowBoot(false);
  };

  return (
    <div className="relative min-h-svh w-full overflow-x-hidden bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {!isRoomRoute && !isDesktopRoute && <ParticleBackground />}
      {!isDesktopRoute && <TopBar />}

      <CursorTrail />
      <SecretWindowModal />

      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/room" element={<LazyRoomPage />} />
          <Route path="/desktop" element={<LazyDesktopPage />} />
          <Route path="/admin" element={<LazyAdminPage />} />
          <Route path="*" element={<LazyNotFoundPage />} />
        </Routes>
      </Suspense>

      <AnimatePresence>
        {showBoot && !isAdminRoute && (
          <BootScreen key="boot-screen" onComplete={handleBootComplete} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <LanguageProvider>
          <SettingsProvider>
            <DataProvider>
              <SecretsProvider>
                <BrowserRouter>
                  <AppShell />
                </BrowserRouter>
              </SecretsProvider>
            </DataProvider>
          </SettingsProvider>
        </LanguageProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
