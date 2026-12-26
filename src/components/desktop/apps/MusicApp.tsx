import { useEffect, useRef, useState } from 'react';
import { Music2, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useSettings } from '../../../contexts/SettingsContext';
import { MUSIC_TRACKS } from '../../../data/musicTracks';

export default function MusicApp() {
  const { t, language } = useLanguage();
  const { shouldAnimate } = useSettings();
  const content = t.desktop.appsContent.music;

  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false); // Never auto-plays
  const [volume, setVolume] = useState(0.45);
  const [bars, setBars] = useState<number[]>(() => Array.from({ length: 18 }, () => 18));

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const oscRefs = useRef<OscillatorNode[]>([]);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const track = MUSIC_TRACKS[trackIndex];

  const stopSynth = () => {
    oscRefs.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    oscRefs.current = [];
  };

  const stopAll = () => {
    stopSynth();
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
  };

  const startPlayback = () => {
    stopAll();

    if (track.audioUrl) {
      if (!audioElRef.current) {
        audioElRef.current = new Audio(track.audioUrl);
        audioElRef.current.loop = true;
      } else if (audioElRef.current.src !== track.audioUrl) {
        audioElRef.current.src = track.audioUrl;
      }
      audioElRef.current.volume = volume;
      audioElRef.current.play().catch(() => {
        setIsPlaying(false);
      });
      return;
    }

    // Gentle copyright-free Web Audio ambient chord synth fallback
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new Ctx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume * 0.06, ctx.currentTime);
    masterGain.connect(ctx.destination);
    gainRef.current = masterGain;

    oscRefs.current = track.notes.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.connect(masterGain);
      osc.start();
      return osc;
    });
  };

  // Start / stop playback when user toggles Play or switches track
  useEffect(() => {
    if (isPlaying) {
      startPlayback();
    } else {
      stopAll();
    }
    return () => {
      stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, trackIndex]);

  // Adjust live volume
  useEffect(() => {
    if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setTargetAtTime(volume * 0.06, audioCtxRef.current.currentTime, 0.06);
    }
    if (audioElRef.current) {
      audioElRef.current.volume = volume;
    }
  }, [volume]);

  // Visualizer bar animation
  useEffect(() => {
    if (!isPlaying || !shouldAnimate) {
      setBars(Array.from({ length: 18 }, (_, i) => (isPlaying ? 35 + ((i * 17) % 35) : 14)));
      return;
    }
    const timer = window.setInterval(() => {
      setBars(
        Array.from({ length: 18 }, (_, i) => {
          const wave = Math.sin(Date.now() * 0.005 + i * 0.55) * 0.5 + 0.5;
          return Math.round(16 + wave * 70 * (0.45 + volume * 0.55) + Math.random() * 14);
        })
      );
    }, 110);
    return () => window.clearInterval(timer);
  }, [isPlaying, shouldAnimate, volume]);

  const handlePrev = () => {
    setTrackIndex((prev) => (prev - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
  };

  const handleNext = () => {
    setTrackIndex((prev) => (prev + 1) % MUSIC_TRACKS.length);
  };

  return (
    <div className="space-y-5 p-5 sm:p-6">
      {/* Visualizer & Track Header */}
      <div className="rounded-2xl border border-[var(--surface-border)] bg-[#080B14] p-5 text-white">
        <div className="flex items-center gap-3.5">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10"
            style={{ color: track.accent }}
          >
            <Music2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-base font-bold">{track.title[language]}</h2>
            <p className="truncate text-xs text-[#94A3B8]">
              {track.artist[language]} · {isPlaying ? content.playing : content.paused}
            </p>
          </div>
        </div>

        {/* Visualizer Bars */}
        <div
          aria-hidden="true"
          className="mt-5 flex h-16 items-end justify-between gap-1"
        >
          {bars.map((heightPct, idx) => (
            <span
              key={idx}
              style={{
                height: `${Math.min(100, heightPct)}%`,
                background: idx % 2 === 0 ? '#7667FF' : '#20C8E5',
              }}
              className="flex-1 rounded-full transition-[height] duration-150"
            />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous track"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55 dark:bg-white/5"
          >
            <SkipBack className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? content.pause : content.play}
            className="neon-button flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl text-white"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Play className="h-5 w-5 translate-x-0.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next track"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55 dark:bg-white/5"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Volume2 className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
          <span className="sr-only">{content.volume}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-24 accent-[#20C8E5]"
          />
        </label>
      </div>

      {/* Track List */}
      <div className="space-y-1.5">
        {MUSIC_TRACKS.map((item, idx) => {
          const active = idx === trackIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTrackIndex(idx);
                setIsPlaying(true);
              }}
              className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-xl px-3.5 text-left text-xs font-medium transition-colors ${
                active
                  ? 'bg-[var(--accent-primary)]/18 text-[var(--text-primary)] ring-1 ring-[var(--accent-primary)]/40'
                  : 'text-[var(--text-secondary)] hover:bg-slate-900/5 dark:hover:bg-white/5'
              }`}
            >
              <span className="truncate">{item.title[language]}</span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {item.durationLabel}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-center text-[11px] text-[var(--text-muted)]">
        {content.royaltyFreeNote}
      </p>
    </div>
  );
}
