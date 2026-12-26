import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Code2, ExternalLink, Folder, Globe, Search } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useSettings } from '../../../contexts/SettingsContext';
import { useData } from '../../../contexts/DataContext';
import type { ProjectCategory, ProjectItem } from '../../../data/projects';

const CATEGORY_GRADIENTS: Record<Exclude<ProjectCategory, 'all'>, string> = {
  web: 'from-[#161B3A] via-[#1C1E4A] to-[#0B2D3E]',
  ui: 'from-[#1E1438] via-[#2A1B4E] to-[#112A3E]',
  tools: 'from-[#0E2433] via-[#133245] to-[#1F244D]',
};

function extractHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'mirziyo.os';
  }
}

function ProjectThumbnail({
  src,
  alt,
  category,
  liveUrl,
}: {
  src: string;
  alt: string;
  category: Exclude<ProjectCategory, 'all'>;
  liveUrl: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex aspect-[4/3] w-full flex-col items-center justify-center gap-2.5 bg-gradient-to-br px-4 text-center ${CATEGORY_GRADIENTS[category]}`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[var(--accent-secondary)] shadow-lg">
          <Globe className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="font-display text-base font-bold text-white line-clamp-1">{alt}</span>
        <span className="font-mono text-[10px] text-[#94A3B8] truncate max-w-full">
          {extractHost(liveUrl)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="aspect-[4/3] w-full object-cover"
    />
  );
}

export default function ProjectsApp() {
  const { t, language } = useLanguage();
  const { shouldAnimate } = useSettings();
  const { projects } = useData();
  const content = t.desktop.appsContent.projects;

  const [category, setCategory] = useState<ProjectCategory>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  const normalized = query.trim().toLowerCase();
  const filtered = projects.filter((proj) => {
    const matchCategory = category === 'all' || proj.category === category;
    const matchQuery =
      !normalized ||
      proj.title[language].toLowerCase().includes(normalized) ||
      proj.shortDesc[language].toLowerCase().includes(normalized) ||
      proj.technologies.some((tech) => tech.toLowerCase().includes(normalized));
    return matchCategory && matchQuery;
  });

  if (selected) {
    return (
      <motion.div
        initial={shouldAnimate ? { opacity: 0, x: 14 } : { opacity: 1, x: 0 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: shouldAnimate ? 0.2 : 0.01 }}
        className="space-y-5 p-5 sm:p-6"
      >
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/55 hover:text-[var(--accent-secondary)] dark:bg-white/5"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{content.back}</span>
        </button>

        <div className="overflow-hidden rounded-2xl border border-[var(--surface-border)]">
          <ProjectThumbnail
            src={selected.image}
            alt={selected.title[language]}
            category={selected.category}
            liveUrl={selected.liveUrl}
          />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span>{selected.isSample ? t.desktop.appsContent.sampleBadge : content[selected.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{extractHost(selected.liveUrl)}</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {selected.title[language]}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {selected.fullDesc[language]}
          </p>
        </div>

        <div className="space-y-1.5 border-t border-[var(--surface-border)] pt-4">
          <h3 className="text-xs font-semibold text-[var(--text-muted)]">
            {content.technologies}
          </h3>
          <p className="font-mono text-xs text-[var(--accent-secondary)]">
            {selected.technologies.join(' · ')}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href={selected.liveUrl}
            target={selected.liveUrl.startsWith('#') ? undefined : '_blank'}
            rel={selected.liveUrl.startsWith('#') ? undefined : 'noopener noreferrer'}
            onClick={(e) => {
              if (selected.liveUrl.startsWith('#')) e.preventDefault();
            }}
            className="neon-button inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 text-xs font-semibold text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{content.liveDemo}</span>
          </a>
          <a
            href={selected.repoUrl}
            target={selected.repoUrl.startsWith('#') ? undefined : '_blank'}
            rel={selected.repoUrl.startsWith('#') ? undefined : 'noopener noreferrer'}
            onClick={(e) => {
              if (selected.repoUrl.startsWith('#')) e.preventDefault();
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/60 dark:bg-white/5"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{content.sourceCode}</span>
          </a>
        </div>
      </motion.div>
    );
  }

  const categories: ProjectCategory[] = ['all', 'web', 'ui', 'tools'];

  return (
    <div className="space-y-5 p-5 sm:p-6">
      {/* Search + Filter Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={content.searchPlaceholder}
            className="w-full rounded-xl border border-[var(--surface-border)] bg-slate-900/5 py-2 pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5"
          />
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 p-1 dark:bg-white/5">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[32px] cursor-pointer whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {content[cat]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Project Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => setSelected(proj)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 text-left transition-colors hover:border-[var(--accent-secondary)]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] dark:bg-white/[0.03]"
            >
              <div className="overflow-hidden border-b border-[var(--surface-border)]">
                <ProjectThumbnail
                  src={proj.image}
                  alt={proj.title[language]}
                  category={proj.category}
                  liveUrl={proj.liveUrl}
                />
              </div>
              <div className="space-y-1.5 p-3.5">
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <Folder className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                  <span>{proj.isSample ? t.desktop.appsContent.sampleBadge : content[proj.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate font-mono text-[10px]">{proj.technologies.slice(0, 2).join(', ')}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-secondary)]">
                  {proj.title[language]}
                </h3>
                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {proj.shortDesc[language]}
                </p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-sm text-[var(--text-muted)]">{content.empty}</p>
      )}
    </div>
  );
}
