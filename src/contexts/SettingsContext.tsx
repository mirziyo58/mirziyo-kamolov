import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

export type WallpaperId = 'aurora' | 'cyberGrid' | 'sunsetPulse';

interface SettingsState {
  wallpaper: WallpaperId;
  soundEnabled: boolean;
  animationsEnabled: boolean;
}

interface SettingsContextValue extends SettingsState {
  setWallpaper: (id: WallpaperId) => void;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setAnimationsEnabled: (enabled: boolean) => void;
  toggleAnimations: () => void;
  /** True only when user has animations enabled AND OS prefers-reduced-motion is false */
  shouldAnimate: boolean;
}

const STORAGE_KEY = 'mirziyo_os_settings';

const DEFAULT_SETTINGS: SettingsState = {
  wallpaper: 'aurora',
  soundEnabled: true,
  animationsEnabled: true,
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

function loadInitialSettings(): SettingsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SettingsState>;
    const wallpaper: WallpaperId =
      parsed.wallpaper === 'aurora' ||
      parsed.wallpaper === 'cyberGrid' ||
      parsed.wallpaper === 'sunsetPulse'
        ? parsed.wallpaper
        : DEFAULT_SETTINGS.wallpaper;
    return {
      wallpaper,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      animationsEnabled:
        typeof parsed.animationsEnabled === 'boolean' ? parsed.animationsEnabled : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SettingsState>(loadInitialSettings);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      ...settings,
      setWallpaper: (wallpaper) => setSettings((prev) => ({ ...prev, wallpaper })),
      setSoundEnabled: (soundEnabled) => setSettings((prev) => ({ ...prev, soundEnabled })),
      toggleSound: () => setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled })),
      setAnimationsEnabled: (animationsEnabled) =>
        setSettings((prev) => ({ ...prev, animationsEnabled })),
      toggleAnimations: () =>
        setSettings((prev) => ({ ...prev, animationsEnabled: !prev.animationsEnabled })),
      shouldAnimate: settings.animationsEnabled && !prefersReduced,
    }),
    [settings, prefersReduced]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return ctx;
}
