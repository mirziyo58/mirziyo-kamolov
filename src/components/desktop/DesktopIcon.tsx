import { useRef, useState } from 'react';
import type { DesktopAppMeta, IconPosition } from '../../data/desktopApps';

interface DesktopIconProps {
  app: DesktopAppMeta;
  label: string;
  position: IconPosition;
  isSelected: boolean;
  isMobile: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onPositionChange: (pos: IconPosition) => void;
}

const TASKBAR_CLEARANCE = 64;
const ICON_WIDTH = 92;
const ICON_HEIGHT = 96;

export function DesktopIcon({
  app,
  label,
  position,
  isSelected,
  isMobile,
  onSelect,
  onOpen,
  onPositionChange,
}: DesktopIconProps) {
  const Icon = app.icon;
  const [dragging, setDragging] = useState(false);
  const dragOriginRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isMobile || e.button !== 0) return;
    e.stopPropagation();
    onSelect();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const origin = dragOriginRef.current;
    if (!origin || isMobile) return;

    const dx = e.clientX - origin.startX;
    const dy = e.clientY - origin.startY;
    if (!origin.moved && Math.hypot(dx, dy) > 5) {
      origin.moved = true;
      setDragging(true);
    }

    if (origin.moved) {
      const maxX = Math.max(8, window.innerWidth - ICON_WIDTH - 8);
      const maxY = Math.max(8, window.innerHeight - TASKBAR_CLEARANCE - ICON_HEIGHT - 8);
      const nextX = Math.min(maxX, Math.max(8, origin.origX + dx));
      const nextY = Math.min(maxY, Math.max(8, origin.origY + dy));
      onPositionChange({ x: nextX, y: nextY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isMobile) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragOriginRef.current = null;
    setDragging(false);
  };

  if (isMobile) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpen();
        }}
        className="flex flex-col items-center gap-2 rounded-2xl p-2 text-center transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)]"
      >
        <span
          className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#0D1426]/65 shadow-lg backdrop-blur-md dark:bg-[#0D1426]/70"
          style={{ color: app.accent }}
        >
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <span className="max-w-[76px] truncate text-xs font-medium text-[var(--text-primary)] drop-shadow-sm">
          {label}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        touchAction: 'none',
      }}
      className={`group absolute flex w-[92px] cursor-pointer select-none flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] ${
        dragging
          ? 'z-10 scale-[1.03] bg-[#7667FF]/18 ring-1 ring-[#20C8E5]/50'
          : isSelected
            ? 'bg-[#7667FF]/18 ring-1 ring-[#7667FF]/55'
            : 'hover:bg-slate-900/10 dark:hover:bg-white/10'
      }`}
    >
      <span
        className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--surface-border)] bg-white/75 shadow-md transition-transform group-hover:scale-105 dark:bg-[#0D1426]/75"
        style={{ color: app.accent }}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="w-full break-words text-xs leading-tight font-medium text-[var(--text-primary)]">
        {label}
      </span>
    </button>
  );
}
