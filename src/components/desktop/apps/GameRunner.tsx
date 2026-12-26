import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react';
import type { PlayGame } from '../../../data/playGames';
import { useLanguage } from '../../../contexts/LanguageContext';

const BEST_KEY_PREFIX = 'mirziyo_os_game_best_';

function readBest(id: string): number {
  try {
    return Number(localStorage.getItem(BEST_KEY_PREFIX + id) || '0') || 0;
  } catch {
    return 0;
  }
}

function saveBest(id: string, score: number): number {
  const next = Math.max(readBest(id), score);
  try {
    localStorage.setItem(BEST_KEY_PREFIX + id, String(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

const COPY = {
  uz: { back: 'Do‘konga qaytish', score: 'Natija', best: 'Rekord', start: 'Boshlash', restart: 'Qaytadan', over: 'O‘yin tugadi', win: 'Yutdingiz!', draw: 'Durang!', lose: 'Yutqazdingiz' },
  en: { back: 'Back to Store', score: 'Score', best: 'Best', start: 'Start', restart: 'Restart', over: 'Game Over', win: 'You Win!', draw: 'Draw!', lose: 'AI Wins' },
  ru: { back: 'В магазин', score: 'Счёт', best: 'Рекорд', start: 'Старт', restart: 'Заново', over: 'Конец игры', win: 'Победа!', draw: 'Ничья!', lose: 'Поражение' },
};

// 1. Reaction / Target Tap Game
function ReactionGame({ game, onScore }: { game: PlayGame; onScore: (n: number) => void }) {
  const [target, setTarget] = useState({ x: 50, y: 50 });
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!active) return;
    if (timeLeft <= 0) {
      setActive(false);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [active, timeLeft]);

  useEffect(() => {
    if (!active) return;
    const ms = Math.max(480, 1250 - game.config.speed * 130);
    const id = window.setInterval(() => {
      setTarget({ x: 12 + Math.random() * 76, y: 15 + Math.random() * 70 });
    }, ms);
    return () => window.clearInterval(id);
  }, [active, game.config.speed]);

  const hit = () => {
    if (!active) return;
    const next = score + 1;
    setScore(next);
    onScore(next);
    setTarget({ x: 12 + Math.random() * 76, y: 15 + Math.random() * 70 });
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-5 font-mono text-xs text-slate-300">
        <span>⏱ {timeLeft}s</span>
        <span>🎯 {score}</span>
      </div>
      <div
        className="relative h-64 w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#080D1B]"
        style={{ boxShadow: `inset 0 0 36px ${game.config.accent}22` }}
      >
        {active ? (
          <button
            type="button"
            onClick={hit}
            style={{
              left: `${target.x}%`,
              top: `${target.y}%`,
              background: `linear-gradient(135deg, ${game.config.accent}, ${game.config.accent2})`,
            }}
            className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-xl text-white shadow-lg transition-transform active:scale-90"
          >
            {game.config.symbol}
          </button>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <p className="text-sm font-semibold text-white">{timeLeft === 0 ? `${score} pts` : game.title}</p>
            <button
              type="button"
              onClick={() => {
                setScore(0);
                setTimeLeft(20);
                setActive(true);
              }}
              className="neon-button cursor-pointer rounded-xl px-5 py-2 text-xs font-semibold text-white"
            >
              {timeLeft === 0 ? '↻' : '▶'} Start
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// 2. Memory Card Match Game
function MemoryGame({ game, onScore }: { game: PlayGame; onScore: (n: number) => void }) {
  const pool = ['⚡', '🚀', '💎', '🔥', '🎮', '🌟', '🎯', '🪐'];
  const pairsCount = game.config.gridSize >= 16 ? 8 : 6;

  const createDeck = () => {
    const items = pool.slice(0, pairsCount);
    return [...items, ...items]
      .sort(() => Math.random() - 0.5)
      .map((icon, idx) => ({ id: idx, icon, matched: false }));
  };

  const [deck, setDeck] = useState(createDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);

  const flip = (idx: number) => {
    if (flipped.length >= 2 || flipped.includes(idx) || deck[idx].matched) return;
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (deck[a].icon === deck[b].icon) {
        setDeck((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c)));
        const nextMatches = matches + 1;
        setMatches(nextMatches);
        onScore(nextMatches * 10);
        setFlipped([]);
      } else {
        window.setTimeout(() => setFlipped([]), 620);
      }
    }
  };

  const reset = () => {
    setDeck(createDeck());
    setFlipped([]);
    setMoves(0);
    setMatches(0);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-4 font-mono text-xs text-slate-300">
        <span>Moves: {moves}</span>
        <span>Pairs: {matches}/{pairsCount}</span>
        <button type="button" onClick={reset} className="cursor-pointer rounded-lg border border-white/15 px-2.5 py-1 hover:bg-white/10">
          ↻
        </button>
      </div>
      <div className={`grid gap-2 ${pairsCount === 8 ? 'grid-cols-4' : 'grid-cols-4'} w-full max-w-sm`}>
        {deck.map((card, idx) => {
          const open = flipped.includes(idx) || card.matched;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flip(idx)}
              style={
                open
                  ? { background: `linear-gradient(135deg, ${game.config.accent}, ${game.config.accent2})` }
                  : undefined
              }
              className={`flex aspect-square cursor-pointer items-center justify-center rounded-xl border text-2xl transition-transform active:scale-95 ${
                open ? 'border-white/30 text-white' : 'border-white/10 bg-[#121A31] text-slate-500 hover:border-white/25'
              }`}
            >
              {open ? card.icon : '?'}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// 3. Speed Math Quiz Game
function MathGame({ game, onScore }: { game: PlayGame; onScore: (n: number) => void }) {
  const maxNum = 6 + game.config.difficulty * 6;
  const makeQ = () => {
    const a = 2 + Math.floor(Math.random() * maxNum);
    const b = 1 + Math.floor(Math.random() * maxNum);
    const ops = game.config.difficulty >= 3 ? ['+', '-', '×'] : ['+', '-'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    const ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
    const opts = new Set<number>([ans]);
    while (opts.size < 4) {
      opts.add(ans + (Math.floor(Math.random() * 11) - 5 || 2));
    }
    return { text: `${a} ${op} ${b} = ?`, ans, options: Array.from(opts).sort(() => Math.random() - 0.5) };
  };

  const [q, setQ] = useState(makeQ);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const pick = (val: number) => {
    if (val === q.ans) {
      const next = score + 10 + streak * 2;
      setScore(next);
      setStreak((s) => s + 1);
      onScore(next);
    } else {
      setStreak(0);
    }
    setQ(makeQ());
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-4">
      <div className="flex gap-5 font-mono text-xs text-slate-300">
        <span>Score: {score}</span>
        <span>Streak: {streak}🔥</span>
      </div>
      <div
        className="w-full rounded-2xl border border-white/15 bg-[#080D1B] py-8 text-center font-mono text-3xl font-bold text-white"
        style={{ boxShadow: `inset 0 0 32px ${game.config.accent}28` }}
      >
        {q.text}
      </div>
      <div className="grid w-full grid-cols-2 gap-2.5">
        {q.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => pick(opt)}
            style={{ borderColor: `${game.config.accent2}55` }}
            className="h-12 cursor-pointer rounded-xl border bg-white/[0.04] font-mono text-lg font-bold text-white hover:bg-white/10 active:scale-95"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

// 4. Tic-Tac-Toe Strategy AI Game
function TicTacToeGame({ game, onScore }: { game: PlayGame; onScore: (n: number) => void }) {
  const [board, setBoard] = useState<(null | 'X' | 'O')[]>(Array(9).fill(null));
  const [wins, setWins] = useState(0);
  const [status, setStatus] = useState('');
  const { language } = useLanguage();
  const c = COPY[language];

  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  const checkWinner = (b: (null | 'X' | 'O')[]) => {
    for (const [a, m, z] of lines) {
      if (b[a] && b[a] === b[m] && b[a] === b[z]) return b[a];
    }
    return b.every(Boolean) ? 'draw' : null;
  };

  const play = (idx: number) => {
    if (board[idx] || status) return;
    const next = [...board];
    next[idx] = 'X';
    let res = checkWinner(next);
    if (res === 'X') {
      setBoard(next);
      setStatus(c.win);
      const nw = wins + 1;
      setWins(nw);
      onScore(nw * 25);
      return;
    }
    if (res === 'draw') {
      setBoard(next);
      setStatus(c.draw);
      return;
    }

    const empty = next.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
    if (empty.length > 0) {
      // Smart AI prefers winning move, blocking move, center, or random
      let move = empty[Math.floor(Math.random() * empty.length)];
      if (next[4] === null && game.config.difficulty >= 2) move = 4;
      for (const i of empty) {
        const test = [...next];
        test[i] = 'X';
        if (checkWinner(test) === 'X') move = i;
      }
      for (const i of empty) {
        const test = [...next];
        test[i] = 'O';
        if (checkWinner(test) === 'O') move = i;
      }
      next[move] = 'O';
    }
    res = checkWinner(next);
    setBoard(next);
    if (res === 'O') setStatus(c.lose);
    else if (res === 'draw') setStatus(c.draw);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="font-mono text-xs text-slate-300">{status || `Wins: ${wins}`}</p>
      <div className="grid w-60 grid-cols-3 gap-2">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            onClick={() => play(i)}
            style={{ color: cell === 'X' ? game.config.accent2 : game.config.accent }}
            className="flex aspect-square cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#0D1426] font-display text-3xl font-bold hover:bg-white/10"
          >
            {cell}
          </button>
        ))}
      </div>
      {status && (
        <button
          type="button"
          onClick={() => {
            setBoard(Array(9).fill(null));
            setStatus('');
          }}
          className="neon-button cursor-pointer rounded-xl px-5 py-2 text-xs font-semibold text-white"
        >
          {c.restart}
        </button>
      )}
    </div>
  );
}

// 5. Canvas Action Engines (snake, breaker, runner, shooter, pong, catcher)
function CanvasArcadeEngine({ game, onScore }: { game: PlayGame; onScore: (n: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [running, setRunning] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [runSeed, setRunSeed] = useState(0);
  const dirRef = useRef({ x: 1, y: 0 });
  const inputXRef = useRef(0.5);
  const jumpRef = useRef(false);
  const fireRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const { accent, accent2, speed } = game.config;
    const eng = game.engine;

    let raf = 0;
    let frame = 0;
    let alive = true;
    let currentScore = 0;
    const addScore = (pts: number) => {
      currentScore += pts;
      setScore(currentScore);
      onScore(currentScore);
    };

    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        dirRef.current = dirRef.current.x === 1 && eng === 'snake' ? dirRef.current : { x: -1, y: 0 };
        inputXRef.current = Math.max(0.08, inputXRef.current - 0.12);
      }
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        dirRef.current = dirRef.current.x === -1 && eng === 'snake' ? dirRef.current : { x: 1, y: 0 };
        inputXRef.current = Math.min(0.92, inputXRef.current + 0.12);
      }
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w' || e.key === ' ') {
        if (eng === 'snake' && dirRef.current.y !== 1) dirRef.current = { x: 0, y: -1 };
        jumpRef.current = true;
        fireRef.current = true;
      }
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        if (eng === 'snake' && dirRef.current.y !== -1) dirRef.current = { x: 0, y: 1 };
      }
    };
    window.addEventListener('keydown', onKey);

    // State per engine
    const cells = 16;
    const cellW = W / cells;
    const snake = [{ x: 6, y: 8 }, { x: 5, y: 8 }, { x: 4, y: 8 }];
    let food = { x: 11, y: 6 };

    const ball = { x: W / 2, y: H * 0.65, vx: (2.2 + speed * 0.45) * (Math.random() > 0.5 ? 1 : -1), vy: -(2.6 + speed * 0.4) };
    const bricks: { x: number; y: number; w: number; h: number; alive: boolean }[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        bricks.push({ x: 16 + c * 52, y: 24 + r * 20, w: 46, h: 14, alive: true });
      }
    }

    let runnerY = H - 36;
    let runnerVy = 0;
    const obstacles: { x: number; w: number; h: number }[] = [];

    const bullets: { x: number; y: number }[] = [];
    const enemies: { x: number; y: number; r: number }[] = [];

    const aiPaddle = { x: W / 2 - 36 };

    const loop = () => {
      if (!alive || !running) return;
      frame += 1;
      ctx.fillStyle = '#070B16';
      ctx.fillRect(0, 0, W, H);

      if (eng === 'snake') {
        if (frame % Math.max(4, 10 - speed) === 0) {
          const head = {
            x: (snake[0].x + dirRef.current.x + cells) % cells,
            y: (snake[0].y + dirRef.current.y + cells) % cells,
          };
          if (snake.some((s) => s.x === head.x && s.y === head.y)) {
            alive = false;
            setGameOver(true);
            return;
          }
          snake.unshift(head);
          if (head.x === food.x && head.y === food.y) {
            addScore(10);
            food = { x: Math.floor(Math.random() * cells), y: Math.floor(Math.random() * cells) };
          } else {
            snake.pop();
          }
        }
        ctx.fillStyle = accent2;
        ctx.fillRect(food.x * cellW + 3, food.y * cellW + 3, cellW - 6, cellW - 6);
        snake.forEach((s, i) => {
          ctx.fillStyle = i === 0 ? accent2 : accent;
          ctx.fillRect(s.x * cellW + 1, s.y * cellW + 1, cellW - 2, cellW - 2);
        });
      } else if (eng === 'breaker' || eng === 'pong') {
        const pw = 76;
        const px = inputXRef.current * (W - pw);
        ball.x += ball.vx;
        ball.y += ball.vy;
        if (ball.x < 7 || ball.x > W - 7) ball.vx *= -1;
        if (eng === 'breaker' && ball.y < 7) ball.vy *= -1;
        if (ball.y > H - 24 && ball.x >= px - 6 && ball.x <= px + pw + 6 && ball.vy > 0) {
          ball.vy = -Math.abs(ball.vy);
          addScore(5);
        }
        if (eng === 'pong') {
          aiPaddle.x += (ball.x - 36 - aiPaddle.x) * (0.04 + speed * 0.015);
          if (ball.y < 24 && ball.x >= aiPaddle.x && ball.x <= aiPaddle.x + 72 && ball.vy < 0) {
            ball.vy = Math.abs(ball.vy);
          }
          if (ball.y < 0) {
            addScore(15);
            ball.x = W / 2;
            ball.y = H / 2;
            ball.vy = Math.abs(ball.vy);
          }
          ctx.fillStyle = accent;
          ctx.fillRect(aiPaddle.x, 12, 72, 10);
        } else {
          bricks.forEach((b) => {
            if (!b.alive) return;
            if (ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
              b.alive = false;
              ball.vy *= -1;
              addScore(10);
            }
            ctx.fillStyle = accent;
            ctx.fillRect(b.x, b.y, b.w, b.h);
          });
          if (bricks.every((b) => !b.alive)) bricks.forEach((b) => (b.alive = true));
        }
        if (ball.y > H + 10) {
          alive = false;
          setGameOver(true);
          return;
        }
        ctx.fillStyle = accent2;
        ctx.fillRect(px, H - 18, pw, 10);
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      } else if (eng === 'runner') {
        if (jumpRef.current && runnerY >= H - 36) runnerVy = -11.5;
        jumpRef.current = false;
        runnerVy += 0.65;
        runnerY = Math.min(H - 36, runnerY + runnerVy);
        if (frame % Math.max(36, 78 - speed * 8) === 0) {
          obstacles.push({ x: W + 10, w: 18 + Math.random() * 14, h: 22 + Math.random() * 18 });
        }
        ctx.fillStyle = accent2;
        ctx.fillRect(46, runnerY, 22, 24);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(0, H - 12, W, 12);
        for (let i = obstacles.length - 1; i >= 0; i--) {
          const o = obstacles[i];
          o.x -= 3.2 + speed * 0.55;
          ctx.fillStyle = accent;
          ctx.fillRect(o.x, H - 12 - o.h, o.w, o.h);
          if (o.x < 68 && o.x + o.w > 46 && runnerY + 24 > H - 12 - o.h) {
            alive = false;
            setGameOver(true);
            return;
          }
          if (o.x + o.w < 0) {
            obstacles.splice(i, 1);
            addScore(10);
          }
        }
      } else {
        // shooter & catcher
        const sx = inputXRef.current * (W - 28);
        if (eng === 'shooter' && (fireRef.current || frame % 16 === 0)) {
          fireRef.current = false;
          bullets.push({ x: sx + 14, y: H - 34 });
        }
        if (frame % Math.max(20, 48 - speed * 5) === 0) {
          enemies.push({ x: 18 + Math.random() * (W - 36), y: -12, r: 10 });
        }
        ctx.fillStyle = accent2;
        ctx.fillRect(sx, H - 28, 28, 12);
        for (let i = bullets.length - 1; i >= 0; i--) {
          bullets[i].y -= 6.5;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bullets[i].x - 2, bullets[i].y, 4, 10);
          if (bullets[i].y < -12) bullets.splice(i, 1);
        }
        for (let i = enemies.length - 1; i >= 0; i--) {
          const en = enemies[i];
          en.y += 1.6 + speed * 0.4;
          ctx.beginPath();
          ctx.arc(en.x, en.y, en.r, 0, Math.PI * 2);
          ctx.fillStyle = accent;
          ctx.fill();
          if (eng === 'catcher' && en.y >= H - 32 && en.x >= sx - 8 && en.x <= sx + 36) {
            enemies.splice(i, 1);
            addScore(10);
            continue;
          }
          if (eng === 'shooter') {
            const hitIdx = bullets.findIndex((b) => Math.hypot(b.x - en.x, b.y - en.y) < en.r + 6);
            if (hitIdx >= 0) {
              bullets.splice(hitIdx, 1);
              enemies.splice(i, 1);
              addScore(10);
              continue;
            }
          }
          if (en.y > H + 10) {
            enemies.splice(i, 1);
            if (eng === 'shooter') {
              alive = false;
              setGameOver(true);
              return;
            }
          }
        }
      }

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => {
      alive = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [game, running, runSeed, onScore]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-4 font-mono text-xs text-slate-300">
        <span>Score: {score}</span>
        {gameOver && <span className="font-semibold text-rose-400">Game Over</span>}
      </div>
      <canvas
        ref={canvasRef}
        width={340}
        height={240}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          inputXRef.current = Math.max(0.04, Math.min(0.96, (e.clientX - rect.left) / rect.width));
        }}
        onPointerDown={() => {
          jumpRef.current = true;
          fireRef.current = true;
        }}
        className="w-full max-w-[340px] touch-none rounded-2xl border border-white/15 bg-[#070B16]"
      />
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setScore(0);
            setGameOver(false);
            setRunning(true);
            dirRef.current = { x: 1, y: 0 };
            setRunSeed((n) => n + 1);
          }}
          className="neon-button inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restart</span>
        </button>
        {game.engine === 'snake' && (
          <div className="flex gap-1.5">
            {([['↑', 0, -1], ['↓', 0, 1], ['←', -1, 0], ['→', 1, 0]] as const).map(([lbl, dx, dy]) => (
              <button
                key={lbl}
                type="button"
                onClick={() => { dirRef.current = { x: dx, y: dy }; }}
                className="h-9 w-9 cursor-pointer rounded-lg border border-white/15 bg-white/5 text-sm text-white"
              >
                {lbl}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function GameRunner({ game, onBack }: { game: PlayGame; onBack: () => void }) {
  const { language } = useLanguage();
  const c = COPY[language];
  const [best, setBest] = useState(() => readBest(game.id));
  const [score, setScore] = useState(0);

  const handleScore = (next: number) => {
    setScore(next);
    if (next > best) {
      setBest(saveBest(game.id, next));
    }
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#20C8E5]/60"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{c.back}</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="text-lg">{game.config.symbol}</span>
          <h2 className="font-display text-sm font-bold text-white sm:text-base">{game.title}</h2>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-[#20C8E5]">
          <span>{c.score}: {score}</span>
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            {best}
          </span>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center">
        {game.engine === 'reaction' ? (
          <ReactionGame game={game} onScore={handleScore} />
        ) : game.engine === 'memory' ? (
          <MemoryGame game={game} onScore={handleScore} />
        ) : game.engine === 'math' ? (
          <MathGame game={game} onScore={handleScore} />
        ) : game.engine === 'tictactoe' ? (
          <TicTacToeGame game={game} onScore={handleScore} />
        ) : (
          <CanvasArcadeEngine game={game} onScore={handleScore} />
        )}
      </div>
    </div>
  );
}
