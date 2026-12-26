import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Search } from 'lucide-react';
import { DESKTOP_APPS, type AppId } from '../../data/desktopApps';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useData } from '../../contexts/DataContext';
import { HiddenStar } from '../effects/HiddenStar';

interface StartMenuProps {
  onLaunchApp: (id: AppId) => void;
  onBackToRoom: () => void;
  onClose: () => void;
}

export function StartMenu({ onLaunchApp, onBackToRoom, onClose }: StartMenuProps) {
  const { t } = useLanguage();
  const { shouldAnimate } = useSettings();
  const { siteSettings } = useData();
  const [query, setQuery] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (menuRef.current && !menuRef.current.contains(target) && !target.closest('[data-start-trigger]')) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [onClose]);

  const normalized = query.trim().toLowerCase();
  const filteredApps = DESKTOP_APPS.filter((app) =>
    t.desktop.apps[app.id].toLowerCase().includes(normalized)
  );

  return (
    <motion.div
      ref={menuRef}
      role="dialog"
      aria-label={t.desktop.start}
      initial={shouldAnimate ? { opacity: 0, y: 12, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={shouldAnimate ? { opacity: 0, y: 10, scale: 0.97 } : { opacity: 0 }}
      transition={{ duration: shouldAnimate ? 0.16 : 0.01, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel fixed bottom-16 left-2 z-50 w-[min(340px,calc(100vw-16px))] rounded-2xl p-4 shadow-2xl sm:left-3"
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <span className="font-display text-base font-bold">
          <span className="neon-gradient-text">{siteSettings.brandLogo || 'Mirziyo OS'}</span>
        </span>
        <HiddenStar id="start-menu" />
      </div>

      {/* App Search */}
      <div className="relative mb-3">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.desktop.searchPlaceholder}
          className="w-full rounded-xl border border-[var(--surface-border)] bg-slate-900/5 py-2.5 pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5"
        />
      </div>

      {/* Apps Grid */}
      <div className="grid max-h-[260px] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
        {filteredApps.length > 0 ? (
          filteredApps.map((app) => {
            const Icon = app.icon;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  onLaunchApp(app.id);
                  onClose();
                }}
                className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-slate-900/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] dark:hover:bg-white/10"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--surface-border)] bg-white/70 dark:bg-[#0D1426]/80"
                  style={{ color: app.accent }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate">{t.desktop.apps[app.id]}</span>
              </button>
            );
          })
        ) : (
          <p className="col-span-2 py-6 text-center text-xs text-[var(--text-muted)]">
            {t.desktop.noAppsFound}
          </p>
        )}
      </div>

      {/* Footer: Back to Room */}
      <div className="mt-3 border-t border-[var(--surface-border)] pt-3">
        <button
          type="button"
          onClick={() => {
            onClose();
            onBackToRoom();
          }}
          className="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/60 hover:text-[var(--accent-secondary)] dark:bg-white/5"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.desktop.backToRoom}</span>
        </button>
      </div>
    </motion.div>
  );
}
