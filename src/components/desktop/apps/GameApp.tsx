import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useSettings } from '../../../contexts/SettingsContext';
import { playOsSound } from '../../../utils/sound';

interface Point {
  x: number;
  y: number;
}

const GRID_SIZE = 16;
const HIGH_SCORE_KEY = 'mirziyo_os_snake_highscore';

function loadHighScore(): number {
  try {
    const val = Number(localStorage.getItem(HIGH_SCORE_KEY));
    return Number.isFinite(val) && val >= 0 ? val : 0;
  } catch {
    return 0;
  }
}

function randomFood(snake: Point[]): Point {
  let candidate: Point = { x: 0, y: 0 };
  for (let i = 0; i < 200; i++) {
    candidate = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    if (!snake.some((s) => s.x === candidate.x && s.y === candidate.y)) {
      return candidate;
    }
  }
  return candidate;
}

export default function GameApp() {
  const { t } = useLanguage();
  const { soundEnabled } = useSettings();
  const content = t.desktop.appsContent.game;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(loadHighScore);

  const snakeRef = useRef<Point[]>([
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ]);
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const nextDirRef = useRef<Point>({ x: 1, y: 0 });
  const foodRef = useRef<Point>({ x: 12, y: 8 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cell = size / GRID_SIZE;

    ctx.fillStyle = '#080B14';
    ctx.fillRect(0, 0, size, size);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(118, 103, 255, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      const p = i * cell;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    // Food glow
    const food = foodRef.current;
    ctx.save();
    ctx.shadowColor = '#20C8E5';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#20C8E5';
    ctx.beginPath();
    ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Snake segments
    snakeRef.current.forEach((seg, idx) => {
      ctx.save();
      const isHead = idx === 0;
      ctx.fillStyle = isHead ? '#A59BFF' : '#7667FF';
      if (isHead) {
        ctx.shadowColor = '#7667FF';
        ctx.shadowBlur = 10;
      }
      const pad = 2;
      ctx.beginPath();
      ctx.roundRect(seg.x * cell + pad, seg.y * cell + pad, cell - pad * 2, cell - pad * 2, 5);
      ctx.fill();
      ctx.restore();
    });
  }, []);

  const resetGame = useCallback(() => {
    const startSnake: Point[] = [
      { x: 8, y: 8 },
      { x: 7, y: 8 },
      { x: 6, y: 8 },
    ];
    snakeRef.current = startSnake;
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    foodRef.current = randomFood(startSnake);
    setScore(0);
    setStatus('playing');
    drawBoard();
    playOsSound('open', soundEnabled);
  }, [drawBoard, soundEnabled]);

  const queueDirection = useCallback((dx: number, dy: number) => {
    const curr = dirRef.current;
    if (curr.x === -dx && curr.y === -dy) return;
    nextDirRef.current = { x: dx, y: dy };
  }, []);

  useEffect(() => {
    drawBoard();
  }, [drawBoard]);

  // Game tick loop
  useEffect(() => {
    if (status !== 'playing') return;

    const speed = Math.max(95, 165 - Math.floor(score / 4) * 10);
    const interval = window.setInterval(() => {
      const nextDir = nextDirRef.current;
      dirRef.current = nextDir;

      const snake = snakeRef.current;
      const head = snake[0];
      const nextHead: Point = { x: head.x + nextDir.x, y: head.y + nextDir.y };

      const hitWall =
        nextHead.x < 0 || nextHead.x >= GRID_SIZE || nextHead.y < 0 || nextHead.y >= GRID_SIZE;
      const hitSelf = snake.some((s) => s.x === nextHead.x && s.y === nextHead.y);

      if (hitWall || hitSelf) {
        setStatus('over');
        playOsSound('close', soundEnabled);
        return;
      }

      const nextSnake = [nextHead, ...snake];
      if (nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y) {
        const nextScore = score + 1;
        setScore(nextScore);
        if (nextScore > highScore) {
          setHighScore(nextScore);
          try {
            localStorage.setItem(HIGH_SCORE_KEY, String(nextScore));
          } catch {
            // Ignore storage errors
          }
        }
        foodRef.current = randomFood(nextSnake);
        playOsSound('click', soundEnabled);
      } else {
        nextSnake.pop();
      }

      snakeRef.current = nextSnake;
      drawBoard();
    }, speed);

    return () => window.clearInterval(interval);
  }, [status, score, highScore, drawBoard, soundEnabled]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') queueDirection(0, -1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') queueDirection(0, 1);
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') queueDirection(-1, 0);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') queueDirection(1, 0);
      else if (e.code === 'Space') {
        setStatus((prev) => {
          if (prev === 'playing') return 'paused';
          if (prev === 'paused') return 'playing';
          return prev;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [queueDirection]);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const touch = e.touches[0];
    if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    const end = e.changedTouches[0];
    if (!start || !end) return;
    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) < 16 && Math.abs(dy) < 16) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? 1 : -1, 0);
    } else {
      queueDirection(0, dy > 0 ? 1 : -1);
    }
    touchStartRef.current = null;
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4 sm:p-5">
      {/* Header Scores */}
      <div className="flex w-full max-w-[320px] items-center justify-between font-mono text-xs tabular-nums">
        <span className="text-[var(--text-secondary)]">
          {content.score}: <strong className="text-[var(--accent-secondary)]">{score}</strong>
        </span>
        <span className="text-[var(--text-secondary)]">
          {content.highScore}: <strong className="text-[var(--accent-primary)]">{highScore}</strong>
        </span>
      </div>

      {/* Canvas Board */}
      <div className="relative overflow-hidden rounded-2xl border border-[#7667FF]/45 shadow-lg shadow-[#7667FF]/20">
        <canvas
          ref={canvasRef}
          width={288}
          height={288}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="block touch-none"
        />

        {(status === 'idle' || status === 'paused' || status === 'over') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#080B14]/78 px-4 text-center">
            {status === 'over' && (
              <p className="font-display text-lg font-bold text-rose-400">{content.gameOver}</p>
            )}
            <button
              type="button"
              onClick={status === 'paused' ? () => setStatus('playing') : resetGame}
              className="neon-button inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl px-5 text-xs font-semibold text-white"
            >
              {status === 'over' ? (
                <>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{content.restart}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{status === 'paused' ? content.resume : content.start}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Pause + Touch Controls */}
      <div className="flex w-full max-w-[320px] items-center justify-between gap-3">
        <button
          type="button"
          onClick={() =>
            setStatus((prev) => (prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev))
          }
          disabled={status !== 'playing' && status !== 'paused'}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40 dark:bg-white/5"
        >
          {status === 'playing' ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{content.pause}</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{content.resume}</span>
            </>
          )}
        </button>

        {/* Compact D-Pad for Mobile / Touch */}
        <div className="grid grid-cols-3 gap-1">
          <span />
          <button
            type="button"
            aria-label="Up"
            onClick={() => queueDirection(0, -1)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] active:bg-[#7667FF]/30 dark:bg-white/5"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
          <span />
          <button
            type="button"
            aria-label="Left"
            onClick={() => queueDirection(-1, 0)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] active:bg-[#7667FF]/30 dark:bg-white/5"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Down"
            onClick={() => queueDirection(0, 1)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] active:bg-[#7667FF]/30 dark:bg-white/5"
          >
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Right"
            onClick={() => queueDirection(1, 0)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] active:bg-[#7667FF]/30 dark:bg-white/5"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="text-center text-[11px] text-[var(--text-muted)]">{content.controlsHint}</p>
    </div>
  );
}
