import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DESKTOP_APPS,
  getDefaultIconPositions,
  type AppId,
  type IconPosition,
} from '../data/desktopApps';
import { useLanguage } from '../contexts/LanguageContext';
import { useSettings } from '../contexts/SettingsContext';
import { playOsSound } from '../utils/sound';
import { Wallpaper } from '../components/desktop/Wallpaper';
import { DesktopIcon } from '../components/desktop/DesktopIcon';
import { ContextMenu } from '../components/desktop/ContextMenu';
import { Window, type WindowRect } from '../components/desktop/Window';
import { Taskbar } from '../components/desktop/Taskbar';
import { StartMenu } from '../components/desktop/StartMenu';
import { WelcomeToast } from '../components/desktop/WelcomeToast';
import { HiddenStar } from '../components/effects/HiddenStar';

// Every app is lazy-loaded strictly when opened
const LazyAboutApp = lazy(() => import('../components/desktop/apps/AboutApp'));
const LazyProjectsApp = lazy(() => import('../components/desktop/apps/ProjectsApp'));
const LazyBotsApp = lazy(() => import('../components/desktop/apps/BotsApp'));
const LazyChromeApp = lazy(() => import('../components/desktop/apps/ChromeApp'));
const LazyPlayMarketApp = lazy(() => import('../components/desktop/apps/PlayMarketApp'));
const LazyFilesApp = lazy(() => import('../components/desktop/apps/FilesApp'));
const LazyNotepadApp = lazy(() => import('../components/desktop/apps/NotepadApp'));
const LazyCalculatorApp = lazy(() => import('../components/desktop/apps/CalculatorApp'));
const LazyPaintApp = lazy(() => import('../components/desktop/apps/PaintApp'));
const LazyCalendarApp = lazy(() => import('../components/desktop/apps/CalendarApp'));
const LazyTerminalApp = lazy(() => import('../components/desktop/apps/TerminalApp'));
const LazyMailApp = lazy(() => import('../components/desktop/apps/MailApp'));
const LazyGameApp = lazy(() => import('../components/desktop/apps/GameApp'));
const LazyMusicApp = lazy(() => import('../components/desktop/apps/MusicApp'));
const LazySettingsApp = lazy(() =>
  import('../components/desktop/apps/SettingsApp').then((m) => ({ default: m.SettingsApp }))
);

const ICON_POS_KEY = 'mirziyo_os_icon_positions';
const TASKBAR_HEIGHT = 56;

interface OpenWindowState {
  id: AppId;
  rect: WindowRect;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
}

function loadIconPositions(): Record<AppId, IconPosition> {
  const defaults = getDefaultIconPositions();
  try {
    const raw = localStorage.getItem(ICON_POS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<Record<AppId, IconPosition>>;
    const merged = { ...defaults };
    for (const app of DESKTOP_APPS) {
      const p = parsed[app.id];
      if (p && typeof p.x === 'number' && typeof p.y === 'number') {
        merged[app.id] = { x: p.x, y: p.y };
      }
    }
    return merged;
  } catch {
    return defaults;
  }
}

function computeInitialRect(id: AppId, openCount: number): WindowRect {
  const meta = DESKTOP_APPS.find((a) => a.id === id);
  const w = Math.min(meta?.defaultSize.width ?? 560, window.innerWidth - 36);
  const h = Math.min(
    meta?.defaultSize.height ?? 420,
    window.innerHeight - TASKBAR_HEIGHT - 44
  );
  const offset = (openCount % 5) * 28;
  const x = Math.max(
    16,
    Math.min(window.innerWidth - w - 16, Math.round((window.innerWidth - w) / 2) + offset - 30)
  );
  const y = Math.max(
    16,
    Math.min(
      window.innerHeight - TASKBAR_HEIGHT - h - 16,
      Math.round((window.innerHeight - TASKBAR_HEIGHT - h) / 2) + offset - 20
    )
  );
  return { x, y, width: w, height: h };
}

function AppLoadingFallback({ label }: { label: string }) {
  return (
    <div className="flex h-full min-h-[220px] items-center justify-center p-6 text-xs text-[var(--text-muted)]">
      {label}
    </div>
  );
}

export function DesktopPage() {
  const { t } = useLanguage();
  const { soundEnabled, toggleSound, shouldAnimate } = useSettings();
  const navigate = useNavigate();

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [iconPositions, setIconPositions] = useState<Record<AppId, IconPosition>>(loadIconPositions);
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null);
  const [windows, setWindows] = useState<OpenWindowState[]>([]);
  const [focusedId, setFocusedId] = useState<AppId | null>(null);
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [chromeIncomingUrl, setChromeIncomingUrl] = useState<{ url: string; nonce: number } | null>(null);
  const zCounterRef = useRef(20);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ICON_POS_KEY, JSON.stringify(iconPositions));
    } catch {
      // Ignore storage errors
    }
  }, [iconPositions]);

  useEffect(() => {
    playOsSound('notify', soundEnabled);
    const timer = window.setTimeout(() => setShowWelcome(false), 4500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bringToFront = useCallback((id: AppId) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: nextZ, isMinimized: false } : w))
    );
    setFocusedId(id);
  }, []);

  const openApp = useCallback(
    (id: AppId) => {
      setIsStartOpen(false);
      setContextMenu(null);
      setWindows((prev) => {
        const existing = prev.find((w) => w.id === id);
        zCounterRef.current += 1;
        const nextZ = zCounterRef.current;
        if (existing) {
          return prev.map((w) =>
            w.id === id ? { ...w, zIndex: nextZ, isMinimized: false } : w
          );
        }
        return [
          ...prev,
          {
            id,
            rect: computeInitialRect(id, prev.length),
            zIndex: nextZ,
            isMinimized: false,
            isMaximized: false,
          },
        ];
      });
      setFocusedId(id);
      playOsSound('open', soundEnabled);
    },
    [soundEnabled]
  );

  const closeWindow = useCallback(
    (id: AppId) => {
      setWindows((prev) => prev.filter((w) => w.id !== id));
      setFocusedId((curr) => (curr === id ? null : curr));
      playOsSound('close', soundEnabled);
    },
    [soundEnabled]
  );

  const minimizeWindow = useCallback(
    (id: AppId) => {
      setWindows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w))
      );
      setFocusedId((curr) => (curr === id ? null : curr));
      playOsSound('click', soundEnabled);
    },
    [soundEnabled]
  );

  const toggleMaximize = useCallback(
    (id: AppId) => {
      zCounterRef.current += 1;
      const nextZ = zCounterRef.current;
      setWindows((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, isMaximized: !w.isMaximized, zIndex: nextZ } : w
        )
      );
      setFocusedId(id);
      playOsSound('click', soundEnabled);
    },
    [soundEnabled]
  );

  const updateWindowRect = useCallback((id: AppId, rect: WindowRect) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, rect } : w)));
  }, []);

  const handleTaskbarAppClick = useCallback(
    (id: AppId) => {
      const target = windows.find((w) => w.id === id);
      if (!target) return;
      if (target.isMinimized) {
        bringToFront(id);
      } else if (focusedId === id) {
        minimizeWindow(id);
      } else {
        bringToFront(id);
      }
    },
    [windows, focusedId, bringToFront, minimizeWindow]
  );

  const handleResetIcons = useCallback(() => {
    setIconPositions(getDefaultIconPositions());
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
    playOsSound('click', soundEnabled);
  }, [soundEnabled]);

  const handleToggleSound = useCallback(() => {
    const willEnable = !soundEnabled;
    toggleSound();
    if (willEnable) playOsSound('click', true);
  }, [soundEnabled, toggleSound]);

  const openUrlInChrome = useCallback(
    (url: string) => {
      setChromeIncomingUrl({ url, nonce: Date.now() });
      openApp('chrome');
    },
    [openApp]
  );

  const renderAppContent = (id: AppId) => {
    switch (id) {
      case 'about':
        return <LazyAboutApp />;
      case 'projects':
        return <LazyProjectsApp />;
      case 'bots':
        return <LazyBotsApp />;
      case 'chrome':
        return (
          <LazyChromeApp
            renderOsApp={(appId) => (
              <Suspense fallback={<AppLoadingFallback label={t.desktop.appsContent.loadingApp} />}>
                {renderAppContent(appId)}
              </Suspense>
            )}
            onOpenOsApp={(appId) => openApp(appId)}
            incomingUrl={chromeIncomingUrl}
          />
        );
      case 'playMarket':
        return <LazyPlayMarketApp onOpenInChrome={openUrlInChrome} />;
      case 'files':
        return <LazyFilesApp />;
      case 'notepad':
        return <LazyNotepadApp />;
      case 'calculator':
        return <LazyCalculatorApp />;
      case 'paint':
        return <LazyPaintApp />;
      case 'calendar':
        return <LazyCalendarApp />;
      case 'terminal':
        return <LazyTerminalApp />;
      case 'mail':
        return <LazyMailApp />;
      case 'game':
        return <LazyGameApp />;
      case 'music':
        return <LazyMusicApp />;
      case 'settings':
        return <LazySettingsApp onResetIcons={handleResetIcons} />;
    }
  };

  return (
    <main
      onPointerDown={() => {
        setSelectedIcon(null);
        setContextMenu(null);
      }}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest('section[role="dialog"], footer, button')) {
          return;
        }
        e.preventDefault();
        setIsStartOpen(false);
        setContextMenu({ x: e.clientX, y: e.clientY });
      }}
      className="relative h-svh w-full overflow-hidden select-none"
    >
      <Wallpaper />
      <HiddenStar id="desktop-corner" className="fixed top-3 right-3 z-20" />

      <motion.div
        key={refreshKey}
        initial={shouldAnimate ? { opacity: 0, scale: 0.965, y: 10 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className={
          isMobile
            ? 'relative z-10 grid h-[calc(100svh-56px)] grid-cols-3 content-start gap-3 overflow-y-auto px-4 pt-6 pb-8 sm:grid-cols-4'
            : 'relative z-10 h-[calc(100svh-56px)] w-full'
        }
      >
        {DESKTOP_APPS.map((app) => (
          <DesktopIcon
            key={app.id}
            app={app}
            label={t.desktop.apps[app.id]}
            position={iconPositions[app.id]}
            isSelected={selectedIcon === app.id}
            isMobile={isMobile}
            onSelect={() => setSelectedIcon(app.id)}
            onOpen={() => openApp(app.id)}
            onPositionChange={(pos) =>
              setIconPositions((prev) => ({ ...prev, [app.id]: pos }))
            }
          />
        ))}
      </motion.div>

      <AnimatePresence>
        {windows.map((win) => {
          const meta = DESKTOP_APPS.find((a) => a.id === win.id);
          if (!meta) return null;
          return (
            <Window
              key={win.id}
              id={win.id}
              title={t.desktop.apps[win.id]}
              icon={meta.icon}
              accent={meta.accent}
              rect={win.rect}
              zIndex={win.zIndex}
              isFocused={focusedId === win.id}
              isMaximized={win.isMaximized}
              isMinimized={win.isMinimized}
              isMobile={isMobile}
              onFocus={() => bringToFront(win.id)}
              onClose={() => closeWindow(win.id)}
              onMinimize={() => minimizeWindow(win.id)}
              onToggleMaximize={() => toggleMaximize(win.id)}
              onRectChange={(rect) => updateWindowRect(win.id, rect)}
            >
              <Suspense fallback={<AppLoadingFallback label={t.desktop.appsContent.loadingApp} />}>
                {renderAppContent(win.id)}
              </Suspense>
            </Window>
          );
        })}
      </AnimatePresence>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onRefresh={handleRefresh}
          onOpenSettings={() => openApp('settings')}
        />
      )}

      <AnimatePresence>
        {isStartOpen && (
          <StartMenu
            onLaunchApp={openApp}
            onBackToRoom={() => navigate('/room')}
            onClose={() => setIsStartOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showWelcome && <WelcomeToast onClose={() => setShowWelcome(false)} />}
      </AnimatePresence>

      <Taskbar
        isStartOpen={isStartOpen}
        onToggleStart={() => {
          setIsStartOpen((prev) => !prev);
          setContextMenu(null);
          playOsSound('click', soundEnabled);
        }}
        openWindows={windows.map((w) => ({
          id: w.id,
          isMinimized: w.isMinimized,
          isFocused: focusedId === w.id,
        }))}
        onTaskbarAppClick={handleTaskbarAppClick}
        onBackToRoom={() => navigate('/room')}
        onToggleSound={handleToggleSound}
      />
    </main>
  );
}
