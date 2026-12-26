import { useState } from 'react';
import { Delete } from 'lucide-react';

function compute(a: number, b: number, op: string): number {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
    default: return b;
  }
}

export default function CalculatorApp() {
  const [display, setDisplay] = useState('0');
  const [stored, setStored] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const inputDigit = (d: string) => {
    if (resetNext || display === '0') {
      setDisplay(d === '.' ? '0.' : d);
      setResetNext(false);
    } else if (d === '.' && display.includes('.')) {
      return;
    } else {
      setDisplay(display + d);
    }
  };

  const applyOp = (nextOp: string) => {
    const val = parseFloat(display);
    if (stored === null) {
      setStored(val);
    } else if (op && !resetNext) {
      const res = compute(stored, val, op);
      setStored(res);
      setDisplay(Number.isNaN(res) ? 'Error' : String(Number(res.toPrecision(12))));
    }
    setOp(nextOp);
    setResetNext(true);
  };

  const equals = () => {
    if (stored === null || !op) return;
    const val = parseFloat(display);
    const res = compute(stored, val, op);
    const formatted = Number.isNaN(res) ? 'Error' : String(Number(res.toPrecision(12)));
    setHistory((h) => [`${stored} ${op} ${val} = ${formatted}`, ...h].slice(0, 4));
    setDisplay(formatted);
    setStored(null);
    setOp(null);
    setResetNext(true);
  };

  const clear = () => {
    setDisplay('0');
    setStored(null);
    setOp(null);
    setResetNext(false);
  };

  const btnCls =
    'flex h-12 cursor-pointer items-center justify-center rounded-xl border border-[var(--surface-border)] bg-slate-900/5 font-mono text-base font-semibold text-[var(--text-primary)] transition-transform hover:bg-white/10 active:scale-95 dark:bg-white/[0.04]';

  return (
    <div className="mx-auto flex h-full w-full max-w-xs flex-col justify-between gap-3 p-4">
      <div className="space-y-1 rounded-2xl border border-[var(--surface-border)] bg-[#080C18] p-4 text-right">
        <div className="min-h-[16px] font-mono text-[10px] text-slate-400">
          {stored !== null && op ? `${stored} ${op}` : history[0] || ''}
        </div>
        <div className="overflow-x-auto font-mono text-3xl font-bold text-white tabular-nums">
          {display}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <button type="button" onClick={clear} className={`${btnCls} text-rose-400`}>C</button>
        <button type="button" onClick={() => setDisplay((d) => String(-parseFloat(d || '0')))} className={btnCls}>±</button>
        <button type="button" onClick={() => setDisplay((d) => String(parseFloat(d || '0') / 100))} className={btnCls}>%</button>
        <button type="button" onClick={() => applyOp('÷')} className={`${btnCls} text-[#20C8E5]`}>÷</button>

        {['7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => inputDigit(d)} className={btnCls}>{d}</button>
        ))}
        <button type="button" onClick={() => applyOp('×')} className={`${btnCls} text-[#20C8E5]`}>×</button>

        {['4', '5', '6'].map((d) => (
          <button key={d} type="button" onClick={() => inputDigit(d)} className={btnCls}>{d}</button>
        ))}
        <button type="button" onClick={() => applyOp('-')} className={`${btnCls} text-[#20C8E5]`}>−</button>

        {['1', '2', '3'].map((d) => (
          <button key={d} type="button" onClick={() => inputDigit(d)} className={btnCls}>{d}</button>
        ))}
        <button type="button" onClick={() => applyOp('+')} className={`${btnCls} text-[#20C8E5]`}>+</button>

        <button type="button" onClick={() => inputDigit('0')} className={btnCls}>0</button>
        <button type="button" onClick={() => inputDigit('.')} className={btnCls}>.</button>
        <button type="button" onClick={() => setDisplay((d) => (d.length > 1 ? d.slice(0, -1) : '0'))} className={btnCls} aria-label="Backspace">
          <Delete className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={equals} className="neon-button flex h-12 cursor-pointer items-center justify-center rounded-xl font-mono text-lg font-bold text-white">=</button>
      </div>
    </div>
  );
}
