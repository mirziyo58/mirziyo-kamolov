import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useTheme } from '../../../contexts/ThemeContext';
import { useData } from '../../../contexts/DataContext';
import type { Language } from '../../../i18n';

interface LogEntry {
  id: number;
  kind: 'cmd' | 'output';
  text: string;
}

const COMMANDS = ['help', 'about', 'projects', 'bots', 'contact', 'theme', 'lang', 'clear'];

export default function TerminalApp() {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme, toggleTheme } = useTheme();
  const { projects, bots } = useData();

  const [entries, setEntries] = useState<LogEntry[]>(() => [
    { id: 1, kind: 'output', text: t.desktop.appsContent.terminal.welcome },
    { id: 2, kind: 'output', text: t.desktop.appsContent.terminal.hint },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const nextIdRef = useRef(3);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  const append = (kind: LogEntry['kind'], text: string) => {
    const id = nextIdRef.current++;
    setEntries((prev) => [...prev, { id, kind, text }]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    append('cmd', `mirziyo@os:~$ ${trimmed}`);
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev]);
    setHistoryIdx(-1);

    const [cmd, argRaw] = trimmed.split(/\s+/);
    const command = cmd.toLowerCase();
    const arg = argRaw?.toLowerCase();
    const tc = t.desktop.appsContent.terminal;

    switch (command) {
      case 'help':
        append('output', tc.helpList);
        break;
      case 'about':
        append('output', `${t.home.name} — Frontend Developer\n${t.home.motto}\n${t.desktop.appsContent.about.intro}`);
        break;
      case 'projects':
        append(
          'output',
          projects.map((p, i) => `${i + 1}. ${p.title[language]} — ${p.shortDesc[language]}`).join('\n')
        );
        break;
      case 'bots':
        append(
          'output',
          bots.map((b, i) => `${i + 1}. ${b.name[language]} (${b.handle})`).join('\n')
        );
        break;
      case 'contact':
        append('output', tc.contactText);
        break;
      case 'theme': {
        if (arg === 'dark' || arg === 'light') {
          setTheme(arg);
          append('output', `${tc.themeSwitched} ${arg}`);
        } else {
          const next = theme === 'dark' ? 'light' : 'dark';
          toggleTheme();
          append('output', `${tc.themeSwitched} ${next}`);
        }
        break;
      }
      case 'lang': {
        if (arg === 'uz' || arg === 'en' || arg === 'ru') {
          setLanguage(arg as Language);
          append('output', `${tc.langSwitched} ${arg.toUpperCase()}`);
        } else {
          const order: Language[] = ['uz', 'en', 'ru'];
          const next = order[(order.indexOf(language) + 1) % order.length];
          setLanguage(next);
          append('output', `${tc.langSwitched} ${next.toUpperCase()}`);
        }
        break;
      }
      case 'clear':
        setEntries([]);
        break;
      default:
        append('output', `${command}: ${tc.unknownCommand}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const parts = input.trimStart().split(/\s+/);
      if (parts.length === 1) {
        const match = COMMANDS.find((c) => c.startsWith(parts[0].toLowerCase()));
        if (match) setInput(match);
      } else if (parts[0].toLowerCase() === 'theme') {
        const match = ['dark', 'light'].find((opt) => opt.startsWith((parts[1] || '').toLowerCase()));
        if (match) setInput(`theme ${match}`);
      } else if (parts[0].toLowerCase() === 'lang') {
        const match = ['uz', 'en', 'ru'].find((opt) => opt.startsWith((parts[1] || '').toLowerCase()));
        if (match) setInput(`lang ${match}`);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex h-full min-h-[280px] flex-col bg-[#080C17] p-4 font-mono text-xs text-[#E2E8F8] sm:text-sm"
    >
      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {entries.map((entry) => (
          <pre
            key={entry.id}
            className={`whitespace-pre-wrap break-words font-mono leading-relaxed ${
              entry.kind === 'cmd' ? 'text-[#20C8E5]' : 'text-[#CBD5E1]'
            }`}
          >
            {entry.text}
          </pre>
        ))}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCommand(input);
          setInput('');
        }}
        className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3"
      >
        <span className="shrink-0 text-[#7667FF]">mirziyo@os:~$</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          spellCheck={false}
          autoComplete="off"
          aria-label="Terminal input"
          className="min-w-0 flex-1 bg-transparent font-mono text-xs text-[#F1F5FF] outline-none sm:text-sm"
        />
      </form>
    </div>
  );
}
