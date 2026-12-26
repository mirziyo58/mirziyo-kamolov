import { useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Copy, Minus, Square, X, type LucideIcon } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSettings } from '../../contexts/SettingsContext';

export interface WindowRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface WindowProps {
  id: string;
  title: string;
  icon: LucideIcon;
  accent: string;
  rect: WindowRect;
  zIndex: number;
  isFocused: boolean;
  isMaximized: boolean;
  isMinimized: boolean;
  isMobile: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onRectChange: (next: WindowRect) => void;
  children: ReactNode;
}

const TASKBAR_HEIGHT = 56;
const MIN_WIDTH = 320;
const MIN_HEIGHT = 220;

export function Window({
  id,
  title,
  icon: Icon,
  accent,
  rect,
  zIndex,
  isFocused,
  isMaximized,
  isMinimized,
  isMobile,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onRectChange,
  children,
}: WindowProps) {
  const { t } = useLanguage();
  const { shouldAnimate } = useSettings();

  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const resizeStateRef = useRef<{
    mode: 'e' | 's' | 'se';
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || isMaximized || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.x,
      origY: rect.y,
    };
  };

  const handleTitlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || isMobile || isMaximized) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    // Keep at least 110px of the title bar inside left/right and above taskbar
    const minX = -(rect.width - 120);
    const maxX = Math.max(0, window.innerWidth - 120);
    const maxY = Math.max(0, window.innerHeight - TASKBAR_HEIGHT - 44);

    onRectChange({
      ...rect,
      x: Math.min(maxX, Math.max(minX, drag.origX + dx)),
      y: Math.min(maxY, Math.max(0, drag.origY + dy)),
    });
  };

  const handleTitlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current = null;
  };

  const startResize = (mode: 'e' | 's' | 'se') => (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || isMaximized || e.button !== 0) return;
    e.stopPropagation();
    onFocus();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeStateRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origW: rect.width,
      origH: rect.height,
    };
  };

  const moveResize = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = resizeStateRef.current;
    if (!r || isMobile || isMaximized) return;
    e.stopPropagation();

    const dx = e.clientX - r.startX;
    const dy = e.clientY - r.startY;
    const maxW = Math.max(MIN_WIDTH, window.innerWidth - rect.x - 4);
    const maxH = Math.max(MIN_HEIGHT, window.innerHeight - TASKBAR_HEIGHT - rect.y - 4);

    const nextW = r.mode === 's' ? rect.width : Math.min(maxW, Math.max(MIN_WIDTH, r.origW + dx));
    const nextH = r.mode === 'e' ? rect.height : Math.min(maxH, Math.max(MIN_HEIGHT, r.origH + dy));

    onRectChange({ ...rect, width: nextW, height: nextH });
  };

  const endResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resizeStateRef.current = null;
  };

  const fullScreen = isMobile || isMaximized;

  return (
    <motion.section
      key={id}
      role="dialog"
      aria-label={title}
      onPointerDown={onFocus}
      initial={shouldAnimate ? { opacity: 0, scale: 0.94, y: 14 } : { opacity: 1, scale: 1, y: 0 }}
      animate={
        isMinimized
          ? shouldAnimate
            ? { opacity: 0, scale: 0.86, y: 80, pointerEvents: 'none' }
            : { opacity: 0, scale: 1, y: 0, pointerEvents: 'none' }
          : { opacity: 1, scale: 1, y: 0, pointerEvents: 'auto' }
      }
      exit={shouldAnimate ? { opacity: 0, scale: 0.94, y: 12 } : { opacity: 0 }}
      transition={{ duration: shouldAnimate ? 0.18 : 0.01, ease: [0.16, 1, 0.3, 1] }}
      style={{
        zIndex,
        ...(fullScreen
          ? {
              left: 0,
              top: 0,
              width: '100vw',
              height: `calc(100svh - ${TASKBAR_HEIGHT}px)`,
            }
          : {
              left: rect.x,
              top: rect.y,
              width: rect.width,
              height: rect.height,
            }),
      }}
      className={`glass-panel fixed flex flex-col overflow-hidden ${
        fullScreen ? 'rounded-none border-x-0 border-t-0' : 'rounded-2xl'
      } ${
        isFocused && !fullScreen
          ? 'ring-1 ring-[#20C8E5]/45'
          : ''
      }`}
    >
      {/* Window Title Bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onDoubleClick={() => {
          if (!isMobile) onToggleMaximize();
        }}
        className={`flex h-11 shrink-0 select-none items-center justify-between gap-2 border-b border-[var(--surface-border)] bg-slate-900/5 px-3 dark:bg-white/[0.04] ${
          !fullScreen ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        style={{ touchAction: 'none' }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Icon className="h-4 w-4 shrink-0" style={{ color: accent }} aria-hidden="true" />
          <span className="truncate font-display text-sm font-semibold text-[var(--text-primary)]">
            {title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onMinimize}
            aria-label={t.desktop.minimize}
            title={t.desktop.minimize}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-slate-900/10 hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] dark:hover:bg-white/10"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={onToggleMaximize}
              aria-label={isMaximized ? t.desktop.restore : t.desktop.maximize}
              title={isMaximized ? t.desktop.restore : t.desktop.maximize}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-slate-900/10 hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] dark:hover:bg-white/10"
            >
              {isMaximized ? (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={t.desktop.close}
            title={t.desktop.close}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-rose-500/85 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Window Body */}
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>

      {/* Resize Handles (desktop & non-maximized only) */}
      {!fullScreen && (
        <>
          <div
            onPointerDown={startResize('e')}
            onPointerMove={moveResize}
            onPointerUp={endResize}
            style={{ touchAction: 'none' }}
            className="absolute top-11 right-0 bottom-3 w-1.5 cursor-ew-resize"
          />
          <div
            onPointerDown={startResize('s')}
            onPointerMove={moveResize}
            onPointerUp={endResize}
            style={{ touchAction: 'none' }}
            className="absolute right-3 bottom-0 left-0 h-1.5 cursor-ns-resize"
          />
          <div
            onPointerDown={startResize('se')}
            onPointerMove={moveResize}
            onPointerUp={endResize}
            style={{ touchAction: 'none' }}
            className="absolute right-0 bottom-0 h-4 w-4 cursor-nwse-resize"
          />
        </>
      )}
    </motion.section>
  );
}
