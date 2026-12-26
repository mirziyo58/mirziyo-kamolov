import { useState } from 'react';
import { Moon, RotateCcw, Sun, Volume2, VolumeX, Zap } from 'lucide-react';
import { LANGUAGES } from '../../../i18n';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useTheme } from '../../../contexts/ThemeContext';
import { useSettings, type WallpaperId } from '../../../contexts/SettingsContext';
import { playOsSound } from '../../../utils/sound';
import { runCircularThemeTransition } from '../../../utils/themeTransition';

interface SettingsAppProps {
  onResetIcons: () => void;
}

const WALLPAPER_SWATCHES: { id: WallpaperId; gradient: string }[] = [
  { id: 'aurora', gradient: 'linear-gradient(135deg, #080B14 0%, #4C3FB8 50%, #0E8CA6 100%)' },
  { id: 'cyberGrid', gradient: 'linear-gradient(135deg, #090D20 0%, #1F4E78 52%, #7667FF 100%)' },
  { id: 'sunsetPulse', gradient: 'linear-gradient(135deg, #160A24 0%, #BE185D 50%, #20C8E5 100%)' },
];

export function SettingsApp({ onResetIcons }: SettingsAppProps) {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const {
    wallpaper,
    setWallpaper,
    soundEnabled,
    setSoundEnabled,
    animationsEnabled,
    setAnimationsEnabled,
    shouldAnimate,
  } = useSettings();

  const [resetNotice, setResetNotice] = useState(false);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) playOsSound('click', true);
  };

  const handleReset = () => {
    onResetIcons();
    setResetNotice(true);
    playOsSound('click', soundEnabled);
    window.setTimeout(() => setResetNotice(false), 2200);
  };

  return (
    <div className="space-y-6 p-5 sm:p-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          {t.desktop.settings.title}
        </h2>
      </div>

      {/* Language */}
      <div className="space-y-2.5 border-b border-[var(--surface-border)] pb-5">
        <label className="text-sm font-medium text-[var(--text-primary)]">
          {t.desktop.settings.language}
        </label>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setLanguage(lang.code);
                  playOsSound('click', soundEnabled);
                }}
                aria-pressed={active}
                className={`min-h-[40px] cursor-pointer rounded-xl px-4 text-xs font-semibold transition-colors ${
                  active
                    ? 'neon-button text-white'
                    : 'border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-white/5'
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Theme */}
      <div className="space-y-2.5 border-b border-[var(--surface-border)] pb-5">
        <span className="block text-sm font-medium text-[var(--text-primary)]">
          {t.desktop.settings.theme}
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={(e) => {
              runCircularThemeTransition(e, () => setTheme('dark'), shouldAnimate);
              playOsSound('click', soundEnabled);
            }}
            aria-pressed={theme === 'dark'}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
              theme === 'dark'
                ? 'neon-button text-white'
                : 'border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-white/5'
            }`}
          >
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.desktop.settings.dark}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              runCircularThemeTransition(e, () => setTheme('light'), shouldAnimate);
              playOsSound('click', soundEnabled);
            }}
            aria-pressed={theme === 'light'}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
              theme === 'light'
                ? 'neon-button text-white'
                : 'border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-white/5'
            }`}
          >
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.desktop.settings.light}</span>
          </button>
        </div>
      </div>

      {/* Wallpaper */}
      <div className="space-y-2.5 border-b border-[var(--surface-border)] pb-5">
        <span className="block text-sm font-medium text-[var(--text-primary)]">
          {t.desktop.settings.wallpaper}
        </span>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {WALLPAPER_SWATCHES.map((item) => {
            const active = wallpaper === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setWallpaper(item.id);
                  playOsSound('click', soundEnabled);
                }}
                aria-pressed={active}
                className={`cursor-pointer overflow-hidden rounded-xl border text-left transition-transform active:scale-[0.98] ${
                  active
                    ? 'border-[var(--accent-secondary)] ring-2 ring-[var(--accent-secondary)]/40'
                    : 'border-[var(--surface-border)] hover:border-[var(--accent-primary)]/50'
                }`}
              >
                <div className="h-14 w-full" style={{ background: item.gradient }} />
                <div className="bg-slate-900/5 px-3 py-2 text-xs font-medium text-[var(--text-primary)] dark:bg-white/5">
                  {t.desktop.wallpapers[item.id]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sound & Animations Toggles */}
      <div className="space-y-3 border-b border-[var(--surface-border)] pb-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-primary)]">
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            )}
            <span>{t.desktop.settings.sound}</span>
          </div>
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            className={`min-h-[36px] min-w-[92px] cursor-pointer rounded-xl px-3.5 text-xs font-semibold transition-colors ${
              soundEnabled
                ? 'bg-[var(--accent-primary)] text-white'
                : 'border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-secondary)] dark:bg-white/5'
            }`}
          >
            {soundEnabled ? t.desktop.settings.enabled : t.desktop.settings.disabled}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-primary)]">
            <Zap
              className={`h-4 w-4 ${animationsEnabled ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-muted)]'}`}
              aria-hidden="true"
            />
            <span>{t.desktop.settings.animations}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setAnimationsEnabled(!animationsEnabled);
              playOsSound('click', soundEnabled);
            }}
            aria-pressed={animationsEnabled}
            className={`min-h-[36px] min-w-[92px] cursor-pointer rounded-xl px-3.5 text-xs font-semibold transition-colors ${
              animationsEnabled
                ? 'bg-[var(--accent-primary)] text-white'
                : 'border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-secondary)] dark:bg-white/5'
            }`}
          >
            {animationsEnabled ? t.desktop.settings.enabled : t.desktop.settings.disabled}
          </button>
        </div>
      </div>

      {/* Reset Icon Positions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/55 hover:text-[var(--accent-secondary)] dark:bg-white/5"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.desktop.settings.resetIcons}</span>
        </button>

        {resetNotice && (
          <span className="text-xs font-medium text-[var(--accent-secondary)]">
            {t.desktop.settings.resetDone}
          </span>
        )}
      </div>
    </div>
  );
}
