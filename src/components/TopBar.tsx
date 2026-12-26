import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useData } from '../contexts/DataContext';
import { useSettings } from '../contexts/SettingsContext';
import { runCircularThemeTransition } from '../utils/themeTransition';
import { LanguageSwitcher } from './LanguageSwitcher';

function formatClock(date: Date, includeSeconds: boolean): string {
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    ...(includeSeconds ? { second: '2-digit' } : {}),
    hour12: false,
  });
}

export function TopBar() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const { siteSettings } = useData();
  const { shouldAnimate } = useSettings();
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const shortTime = formatClock(now, false);
  const fullTime = formatClock(now, true);

  return (
    <header className="glass-topbar fixed top-0 right-0 left-0 z-30">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="font-display whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-[var(--text-primary)] transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:text-xl"
        >
          <span className="neon-gradient-text">{siteSettings.brandLogo || t.topBar.brand}</span>
        </Link>

        {/* Controls: Clock, Language, Theme */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <time
            aria-label={t.topBar.clockLabel}
            className="whitespace-nowrap shrink-0 font-mono text-xs font-medium tabular-nums text-[var(--text-secondary)] sm:text-sm"
          >
            <span className="sm:hidden">{shortTime}</span>
            <span className="hidden sm:inline">{fullTime}</span>
          </time>

          <LanguageSwitcher />

          <button
            type="button"
            onClick={(e) => runCircularThemeTransition(e, toggleTheme, shouldAnimate)}
            aria-label={theme === 'dark' ? t.topBar.themeToLight : t.topBar.themeToDark}
            title={theme === 'dark' ? t.topBar.themeToLight : t.topBar.themeToDark}
            className="flex h-[38px] w-[38px] cursor-pointer shrink-0 items-center justify-center rounded-xl border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-secondary)]/60 hover:text-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] dark:bg-white/5"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
