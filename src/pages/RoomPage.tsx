import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Coffee, Hand, Monitor, Moon, Sun, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSettings } from '../contexts/SettingsContext';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { detectWebGLCapabilities } from '../utils/webgl';
import { playOsSound } from '../utils/sound';
import { HiddenStar } from '../components/effects/HiddenStar';
import type { CoffeePhase } from '../components/room/DeveloperCharacter';

const LazyRoomScene = lazy(() => import('../components/room/RoomScene'));

interface BoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Gracefully show fallback UI if WebGL initialization fails
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function RoomPage() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { soundEnabled } = useSettings();
  const prefersReduced = usePrefersReducedMotion();
  const navigate = useNavigate();

  const caps = detectWebGLCapabilities();
  const [webglFailed, setWebglFailed] = useState(!caps.supported);
  const [sceneReady, setSceneReady] = useState(false);
  const [loadPct, setLoadPct] = useState(12);
  const [isDay, setIsDay] = useState(theme === 'light');
  const [isWaving, setIsWaving] = useState(false);
  const [coffeePhase, setCoffeePhase] = useState<CoffeePhase>('idle');
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const waveTimerRef = useRef<number | null>(null);
  const coffeeTimersRef = useRef<number[]>([]);

  // Sync initial day/night subtly when user switches the global theme toggle
  useEffect(() => {
    setIsDay(theme === 'light');
  }, [theme]);

  // Smooth staged progress percentage until lazy Three.js scene signals ready
  useEffect(() => {
    if (webglFailed || sceneReady) return;
    const interval = window.setInterval(() => {
      setLoadPct((prev) => {
        if (prev >= 92) return prev;
        return Math.min(92, prev + Math.max(2, Math.round((95 - prev) * 0.2)));
      });
    }, 110);
    return () => window.clearInterval(interval);
  }, [webglFailed, sceneReady]);

  const handleSceneReady = useCallback(() => {
    setLoadPct(100);
    window.setTimeout(() => setSceneReady(true), prefersReduced ? 50 : 260);
  }, [prefersReduced]);

  const clearCoffeeTimers = useCallback(() => {
    coffeeTimersRef.current.forEach((id) => window.clearTimeout(id));
    coffeeTimersRef.current = [];
  }, []);

  const handleCharacterClick = useCallback(() => {
    clearCoffeeTimers();
    setCoffeePhase('idle');
    setIsWaving(true);
    playOsSound('click', soundEnabled);
    if (waveTimerRef.current) {
      window.clearTimeout(waveTimerRef.current);
    }
    waveTimerRef.current = window.setTimeout(() => {
      setIsWaving(false);
    }, 4200);
  }, [clearCoffeeTimers, soundEnabled]);

  const handleCoffeeClick = useCallback(() => {
    if (coffeePhase !== 'idle') return;
    if (waveTimerRef.current) {
      window.clearTimeout(waveTimerRef.current);
      waveTimerRef.current = null;
    }
    setIsWaving(false);
    clearCoffeeTimers();
    playOsSound('click', soundEnabled);
    setCoffeePhase('reaching');

    coffeeTimersRef.current = [
      window.setTimeout(() => setCoffeePhase('sipping'), 580),
      window.setTimeout(() => setCoffeePhase('returning'), 3100),
      window.setTimeout(() => setCoffeePhase('idle'), 3850),
    ];
  }, [coffeePhase, clearCoffeeTimers, soundEnabled]);

  const handleKeyboardClick = useCallback(() => {
    playOsSound('open', soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (waveTimerRef.current) {
        window.clearTimeout(waveTimerRef.current);
      }
      clearCoffeeTimers();
    };
  }, [clearCoffeeTimers]);

  const handleEnterDesktop = useCallback(() => {
    navigate('/desktop');
  }, [navigate]);

  const handleContextLost = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const fallbackCard = (
    <div className="relative z-10 flex min-h-svh items-center justify-center px-4 pt-20 pb-10">
      <section className="glass-panel w-full max-w-md rounded-3xl px-6 py-10 text-center sm:px-10">
        <div
          aria-hidden="true"
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--surface-border)] bg-amber-500/12 text-amber-400"
        >
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="font-display mt-5 text-2xl font-bold text-[var(--text-primary)]">
          {t.room.webglFallbackTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {t.room.webglFallbackDesc}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/desktop"
            className="neon-button inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-semibold text-white"
          >
            <Monitor className="h-4 w-4" aria-hidden="true" />
            <span>{t.room.openDesktop}</span>
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--surface-border)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.room.backHome}</span>
          </Link>
        </div>
      </section>
    </div>
  );

  if (webglFailed) {
    return fallbackCard;
  }

  return (
    <main className="relative h-svh w-full overflow-hidden bg-[#080B14]">
      {/* Lazy 3D Viewport */}
      <div className="absolute inset-0 z-0">
        <SceneErrorBoundary fallback={fallbackCard}>
          <Suspense fallback={null}>
            <LazyRoomScene
              isDay={isDay}
              isWaving={isWaving}
              coffeePhase={coffeePhase}
              reducedMotion={prefersReduced}
              onToggleDayNight={() => setIsDay((prev) => !prev)}
              onCharacterClick={handleCharacterClick}
              onCoffeeClick={handleCoffeeClick}
              onKeyboardClick={handleKeyboardClick}
              onHoverChange={setHoveredLabel}
              onEnterDesktop={handleEnterDesktop}
              onContextLost={handleContextLost}
              onReady={handleSceneReady}
            />
          </Suspense>
        </SceneErrorBoundary>
      </div>

      {/* Loading Overlay with Percentage Progress */}
      {!sceneReady && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-20 flex flex-col items-center justify-center bg-[#080B14] px-6 text-[#F1F5FF]"
        >
          <p className="font-display text-2xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-[#7667FF] to-[#20C8E5] bg-clip-text text-transparent">
              {t.room.loading}
            </span>
          </p>
          <div className="mt-6 w-full max-w-xs">
            <div className="mb-2 flex items-center justify-between font-mono text-xs text-[#94A3B8]">
              <span>Mirziyo OS</span>
              <span className="tabular-nums text-[#20C8E5]">{loadPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="neon-progress-bar h-full rounded-full transition-[width] duration-150"
                style={{ width: `${loadPct}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Subtle Hover Tooltip (solid translucent surface, no backdrop-filter over WebGL) */}
      {sceneReady && hoveredLabel && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed top-20 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-xl border border-[#20C8E5]/45 bg-[#0A1020]/90 px-4 py-1.5 text-xs font-medium text-[#F1F5FF] shadow-lg"
        >
          {hoveredLabel}
        </div>
      )}

      {/* Unified Bottom Control Dock (no side panels occluding the 3D scene) */}
      {sceneReady && (
        <div className="pointer-events-none fixed right-0 bottom-4 left-0 z-20 flex flex-col items-center gap-2 px-3 sm:bottom-5">
          <p className="hidden rounded-lg bg-[#080B14]/70 px-3 py-1 text-xs text-[#C5D0E6] sm:block">
            {t.room.hint}
          </p>

          <nav
            aria-label={t.room.title}
            className="pointer-events-auto flex max-w-[96vw] items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/14 bg-[#0B1122]/88 p-1.5 shadow-2xl sm:gap-2"
          >
            <Link
              to="/"
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 text-xs font-medium text-[#E2E8F8] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C8E5] sm:px-3.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.room.backHome}</span>
            </Link>

            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-white/12" />

            <button
              type="button"
              onClick={() => setIsDay((prev) => !prev)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 text-xs font-medium text-[#E2E8F8] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C8E5] sm:px-3.5"
            >
              {isDay ? (
                <Moon className="h-3.5 w-3.5 text-[#9B90FF]" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
              )}
              <span>{isDay ? t.room.lampToNight : t.room.lampToDay}</span>
            </button>

            <button
              type="button"
              onClick={handleCharacterClick}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 text-xs font-medium text-[#E2E8F8] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C8E5] sm:px-3.5"
            >
              <Hand className="h-3.5 w-3.5 text-[#20C8E5]" aria-hidden="true" />
              <span>{t.room.waveButton}</span>
            </button>

            <button
              type="button"
              onClick={handleCoffeeClick}
              disabled={coffeePhase !== 'idle'}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3 text-xs font-medium text-[#E2E8F8] transition-colors hover:bg-white/10 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C8E5] sm:px-3.5"
            >
              <Coffee className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
              <span>{t.room.coffeeButton}</span>
            </button>

            <button
              type="button"
              onClick={handleEnterDesktop}
              className="neon-button inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3.5 text-xs font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C8E5] sm:px-4"
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.room.openDesktop}</span>
            </button>
          </nav>

          <HiddenStar id="room-hud" className="pointer-events-auto fixed top-20 right-4 z-20" />
        </div>
      )}
    </main>
  );
}
