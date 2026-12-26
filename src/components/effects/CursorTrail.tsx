import { useEffect, useRef } from 'react';
import { useSettings } from '../../contexts/SettingsContext';

interface TrailPoint {
  x: number;
  y: number;
  life: number;
  color: string;
}

export function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { shouldAnimate } = useSettings();

  useEffect(() => {
    if (!shouldAnimate || typeof window === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let points: TrailPoint[] = [];
    let rafId = 0;
    let toggle = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      toggle = !toggle;
      points.push({
        x: e.clientX,
        y: e.clientY,
        life: 1,
        color: toggle ? '#7667FF' : '#20C8E5',
      });
      if (points.length > 24) points.shift();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      points = points
        .map((p) => ({ ...p, life: p.life - 0.048 }))
        .filter((p) => p.life > 0);

      for (const p of points) {
        ctx.save();
        ctx.globalAlpha = p.life * 0.55;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5 + p.life * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    tick();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [shouldAnimate]);

  if (!shouldAnimate) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] hidden md:block"
    />
  );
}
