import { useEffect, useRef, useState } from 'react';
import { Download, Eraser, Trash2 } from 'lucide-react';

const COLORS = ['#20C8E5', '#7667FF', '#FFFFFF', '#F43F5E', '#10B981', '#F59E0B', '#38BDF8', '#EC4899'];

export default function PaintApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [color, setColor] = useState('#20C8E5');
  const [size, setSize] = useState(5);
  const [eraser, setEraser] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#090D1A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.strokeStyle = eraser ? '#090D1A' : color;
    ctx.lineWidth = eraser ? size * 3 : size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#090D1A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'mirziyo-os-art.png';
    a.click();
  };

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => { setColor(swatch); setEraser(false); }}
              style={{ backgroundColor: swatch }}
              aria-label={swatch}
              className={`h-6 w-6 cursor-pointer rounded-full border-2 ${
                !eraser && color === swatch ? 'border-white scale-110' : 'border-transparent'
              }`}
            />
          ))}
          <input
            type="range"
            min={2}
            max={20}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            aria-label="Brush size"
            className="ml-2 w-20 accent-[#20C8E5]"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setEraser((v) => !v)}
            className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-xs ${
              eraser
                ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/20 text-white'
                : 'border-[var(--surface-border)] text-[var(--text-primary)]'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={clear}
            className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 text-rose-400"
            aria-label="Clear"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={downloadPng}
            className="neon-button inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-xs font-semibold text-white"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PNG</span>
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={680}
        height={380}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        className="w-full flex-1 cursor-crosshair touch-none rounded-2xl border border-white/15 bg-[#090D1A]"
      />
    </div>
  );
}
