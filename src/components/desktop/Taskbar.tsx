import { useEffect, useState } from 'react';
import { ArrowLeft, LayoutGrid, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { DESKTOP_APPS, type AppId } from '../../data/desktopApps';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useSettings } from '../../contexts/SettingsContext';
import { runCircularThemeTransition } from '../../utils/themeTransition';
import { LANGUAGES } from '../../i18n';

export interface OpenWindowSummary {
  id: AppId;
  isMinimized: boolean;
  isFocused: boolean;
}

interface TaskbarProps {
  isStartOpen: boolean;
  onToggleStart: () => void;
  openWindows: OpenWindowSummary[];
  onTaskbarAppClick: (id: AppId) => void;
  onBackToRoom: () => void;
  onToggleSound: () => void;
}

export function Taskbar({
  isStartOpen,
  onToggleStart,
  openWindows,
  onTaskbarAppClick,
  onBackToRoom,
  onToggleSound,
}: TaskbarProps) {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { soundEnabled, shouldAnimate } = useSettings();
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const timeStr = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const dateStr = now.toLocaleDateString(
    language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'uz-UZ',
    { day: '2-digit', month: '2-digit' }
  );

  const cycleLanguage = () => {
    const idx = LANGUAGES.findIndex((l) => l.code === language);
    const next = LANGUAGES[(idx + 1) % LANGUAGES.length];
    setLanguage(next.code);
  };

  return (
    <footer className="glass-topbar fixed right-0 bottom-0 left-0 z-40 border-t border-b-0 border-[var(--surface-border)]">
      <div className="flex h-14 items-center justify-between gap-2 px-2 sm:px-3">
        {/* Left: Start + Back to Room + Open Apps */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            data-start-trigger="true"
            onClick={onToggleStart}
            aria-expanded={isStartOpen}
            className={`inline-flex h-10 cursor-pointer shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] sm:px-3.5 ${
              isStartOpen
                ? 'neon-button text-white'
                : 'border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/50 dark:bg-white/5'
            }`}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.desktop.start}</span>
          </button>

          <button
            type="button"
            onClick={onBackToRoom}
            title={t.desktop.backToRoom}
            aria-label={t.desktop.backToRoom}
            className="inline-flex h-10 cursor-pointer shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/50 hover:text-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] dark:bg-white/5 sm:px-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">{t.desktop.backToRoom}</span>
          </button>

          <span aria-hidden="true" className="hidden h-6 w-px shrink-0 bg-[var(--surface-border)] sm:block" />

          {/* Open apps strip */}
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {openWindows.map((win) => {
              const meta = DESKTOP_APPS.find((a) => a.id === win.id);
              if (!meta) return null;
              const Icon = meta.icon;
              return (
                <button
                  key={win.id}
                  type="button"
                  onClick={() => onTaskbarAppClick(win.id)}
                  title={t.desktop.apps[win.id]}
                  className={`inline-flex h-10 max-w-[140px] cursor-pointer shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
                    win.isFocused && !win.isMinimized
                      ? 'bg-[var(--accent-primary)]/18 text-[var(--text-primary)] ring-1 ring-[var(--accent-primary)]/50'
                      : win.isMinimized
                        ? 'text-[var(--text-muted)] hover:bg-slate-900/8 dark:hover:bg-white/8'
                        : 'text-[var(--text-secondary)] hover:bg-slate-900/8 dark:hover:bg-white/8'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" style={{ color: meta.accent }} aria-hidden="true" />
                  <span className="hidden truncate sm:inline">{t.desktop.apps[win.id]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Sound, Language, Theme, Clock & Date */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? t.desktop.soundOn : t.desktop.soundOff}
            title={soundEnabled ? t.desktop.soundOn : t.desktop.soundOff}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/50 hover:text-[var(--accent-secondary)] dark:bg-white/5"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={cycleLanguage}
            aria-label={t.topBar.languageLabel}
            className="flex h-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-2.5 font-mono text-xs font-semibold text-[var(--text-primary)] uppercase transition-colors hover:border-[var(--accent-secondary)]/50 dark:bg-white/5"
          >
            {language}
          </button>

          <button
            type="button"
            onClick={(e) => runCircularThemeTransition(e, toggleTheme, shouldAnimate)}
            aria-label={theme === 'dark' ? t.topBar.themeToLight : t.topBar.themeToDark}
            title={theme === 'dark' ? t.topBar.themeToLight : t.topBar.themeToDark}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/50 hover:text-[var(--accent-secondary)] dark:bg-white/5"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <div className="ml-1 flex flex-col items-end justify-center pr-1 font-mono leading-tight tabular-nums">
            <span className="text-xs font-semibold text-[var(--text-primary)]">{timeStr}</span>
            <span className="text-[10px] text-[var(--text-muted)]">{dateStr}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
