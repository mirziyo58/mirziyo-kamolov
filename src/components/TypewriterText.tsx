import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

interface TypewriterTextProps {
  phrases: string[];
  className?: string;
}

export function TypewriterText({ phrases, className = '' }: TypewriterTextProps) {
  const prefersReduced = usePrefersReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [text, setText] = useState(() => (prefersReduced ? phrases[0] ?? '' : ''));
  const [isDeleting, setIsDeleting] = useState(false);

  // Reset cleanly when language / phrases change
  useEffect(() => {
    setPhraseIndex(0);
    setIsDeleting(false);
    setText(prefersReduced ? phrases[0] ?? '' : '');
  }, [phrases, prefersReduced]);

  useEffect(() => {
    if (prefersReduced || phrases.length === 0) {
      setText(phrases[0] ?? '');
      return;
    }

    const currentPhrase = phrases[phraseIndex % phrases.length];
    let delay = isDeleting ? 38 : 74;

    if (!isDeleting && text === currentPhrase) {
      delay = 1900;
    } else if (isDeleting && text === '') {
      delay = 360;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (text.length < currentPhrase.length) {
          setText(currentPhrase.slice(0, text.length + 1));
        } else {
          setIsDeleting(true);
        }
      } else {
        if (text.length > 0) {
          setText(currentPhrase.slice(0, text.length - 1));
        } else {
          setIsDeleting(false);
          setPhraseIndex((prev) => (prev + 1) % phrases.length);
        }
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [text, isDeleting, phraseIndex, phrases, prefersReduced]);

  return (
    <span className={`inline-flex min-h-[1.6em] items-center justify-center ${className}`}>
      <span className="font-mono">{text}</span>
      {!prefersReduced && (
        <span
          aria-hidden="true"
          className="ml-1 inline-block h-[1.1em] w-[2px] rounded-full bg-[var(--accent-secondary)] animate-pulse"
        />
      )}
    </span>
  );
}
