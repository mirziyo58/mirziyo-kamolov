import { useEffect, useRef } from 'react';
import { Image, RefreshCw, Settings, Check } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSettings, type WallpaperId } from '../../contexts/SettingsContext';

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onRefresh: () => void;
  onOpenSettings: () => void;
}

const WALLPAPER_OPTIONS: WallpaperId[] = ['aurora', 'cyberGrid', 'sunsetPulse'];

export function ContextMenu({ x, y, onClose, onRefresh, onOpenSettings }: ContextMenuProps) {
  const { t } = useLanguage();
  const { wallpaper, setWallpaper } = useSettings();
  const menuRef = useRef<HTMLDivElement>(null);

  // Clamp menu within viewport bounds so it never clips off screen
  const menuWidth = 224;
  const menuHeight = 250;
  const clampedX = Math.min(x, Math.max(8, window.innerWidth - menuWidth - 10));
  const clampedY = Math.min(y, Math.max(8, window.innerHeight - menuHeight - 66));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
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

  return (
    <div
      ref={menuRef}
      role="menu"
      style={{ left: clampedX, top: clampedY, width: menuWidth }}
      onContextMenu={(e) => e.preventDefault()}
      className="glass-panel fixed z-50 rounded-2xl p-1.5 text-sm shadow-2xl"
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onRefresh();
          onClose();
        }}
        className="flex min-h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-[var(--text-primary)] transition-colors hover:bg-slate-900/8 dark:hover:bg-white/10"
      >
        <RefreshCw className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
        <span>{t.desktop.contextMenu.refresh}</span>
      </button>

      <div className="my-1.5 h-px bg-[var(--surface-border)]" />

      <div className="px-3 py-1 text-xs font-medium text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <Image className="h-3.5 w-3.5" aria-hidden="true" />
          {t.desktop.contextMenu.wallpaper}
        </span>
      </div>

      {WALLPAPER_OPTIONS.map((id) => {
        const active = wallpaper === id;
        return (
          <button
            key={id}
            type="button"
            role="menuitemradio"
            aria-checked={active}
            onClick={() => {
              setWallpaper(id);
              onClose();
            }}
            className="flex min-h-[34px] w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-slate-900/8 dark:hover:bg-white/10"
          >
            <span>{t.desktop.wallpapers[id]}</span>
            {active && <Check className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />}
          </button>
        );
      })}

      <div className="my-1.5 h-px bg-[var(--surface-border)]" />

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onOpenSettings();
          onClose();
        }}
        className="flex min-h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-[var(--text-primary)] transition-colors hover:bg-slate-900/8 dark:hover:bg-white/10"
      >
        <Settings className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>{t.desktop.contextMenu.settings}</span>
      </button>
    </div>
  );
}
