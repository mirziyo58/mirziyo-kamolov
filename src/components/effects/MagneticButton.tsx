import { useRef, useState, type ReactNode } from 'react';
import { useSettings } from '../../contexts/SettingsContext';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.24,
}: MagneticButtonProps) {
  const { shouldAnimate } = useSettings();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!shouldAnimate || e.pointerType === 'touch') return;
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({
      x: Math.max(-10, Math.min(10, (e.clientX - cx) * strength)),
      y: Math.max(-8, Math.min(8, (e.clientY - cy) * strength)),
    });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: shouldAnimate
          ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)'
          : 'none',
      }}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}
