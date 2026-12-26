import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { playOsSound } from '../utils/sound';
import { useSettings } from './SettingsContext';

export type StarId = 'home-top' | 'home-bottom' | 'room-hud' | 'desktop-corner' | 'start-menu';
export const TOTAL_STARS = 5;
const STORAGE_KEY = 'mirziyo_os_found_stars';

interface SecretsContextValue {
  foundStars: StarId[];
  collectStar: (id: StarId) => void;
  resetStars: () => void;
  secretModalOpen: boolean;
  setSecretModalOpen: (open: boolean) => void;
  toastCount: number | null;
}

const SecretsContext = createContext<SecretsContextValue | null>(null);

function loadStars(): StarId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StarId[]) : [];
  } catch {
    return [];
  }
}

export function SecretsProvider({ children }: { children: ReactNode }) {
  const { soundEnabled } = useSettings();
  const [foundStars, setFoundStars] = useState<StarId[]>(loadStars);
  const [secretModalOpen, setSecretModalOpen] = useState(false);
  const [toastCount, setToastCount] = useState<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(foundStars));
    } catch {
      // Ignore storage errors
    }
  }, [foundStars]);

  const collectStar = useCallback(
    (id: StarId) => {
      setFoundStars((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        playOsSound('notify', soundEnabled);
        setToastCount(next.length);
        window.setTimeout(() => setToastCount(null), 2600);
        if (next.length >= TOTAL_STARS) {
          window.setTimeout(() => setSecretModalOpen(true), 450);
        }
        return next;
      });
    },
    [soundEnabled]
  );

  const resetStars = useCallback(() => {
    setFoundStars([]);
    setSecretModalOpen(false);
  }, []);

  const value = useMemo<SecretsContextValue>(
    () => ({
      foundStars,
      collectStar,
      resetStars,
      secretModalOpen,
      setSecretModalOpen,
      toastCount,
    }),
    [foundStars, collectStar, resetStars, secretModalOpen, toastCount]
  );

  return <SecretsContext.Provider value={value}>{children}</SecretsContext.Provider>;
}

export function useSecrets() {
  const ctx = useContext(SecretsContext);
  if (!ctx) {
    throw new Error('useSecrets must be used inside SecretsProvider');
  }
  return ctx;
}
