import { ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { PRESS_SCALE, PRESS_TRANSITION } from '../config/motion';
import type { NewsArticle } from '../data/news';
import eagleAppHomeBanner from '../assets/eagleappheadbanner.png';

interface NewsListRowProps {
  key?: string;
  article: NewsArticle;
  onOpen: (article: NewsArticle) => void;
  showExcerpt?: boolean;
}

export default function NewsListRow({
  article,
  onOpen,
  showExcerpt = false,
}: NewsListRowProps) {
  return (
    <motion.button
      id={`news-row-${article.id}`}
      type="button"
      onClick={() => onOpen(article)}
      aria-label={`Read news: ${article.title}`}
      whileTap={{ scale: PRESS_SCALE }}
      transition={PRESS_TRANSITION}
      className="news-list-row group grid w-full grid-cols-[72px_minmax(0,1fr)] items-start gap-3 overflow-hidden rounded-2xl border border-[var(--ui-line)] hover:border-[var(--ui-accent)] hover:bg-[var(--ui-hover)] bg-[var(--ui-control)] p-2.5 text-left shadow-[0_2px_7px_rgba(0,0,0,0.055)] transition-colors sm:grid-cols-[88px_minmax(0,1fr)] sm:p-3"
    >
      <img
        src={article.image}
        alt=""
        loading="lazy"
        decoding="async"
        className={`news-list-image h-16 w-[72px] self-start rounded-xl object-cover sm:h-[72px] sm:w-[88px] ${article.image === eagleAppHomeBanner ? 'object-left' : 'object-top'}`}
      />

      <span className="min-w-0 self-start">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--ui-muted)]">
          <span className="text-[var(--ui-accent)]">{article.category}</span>
          <span>{article.dateLabel}</span>
          {article.publicationChannel === 'prototype' && (
            <span className="rounded-full bg-foreground/[0.06] px-1.5 py-0.5 text-[var(--ui-muted)]">
              Prototype sample
            </span>
          )}
        </span>

        <span className="mt-1 flex items-center gap-1">
          <span className="news-list-title line-clamp-3 flex-1 text-sm font-extrabold leading-snug text-[var(--ui-ink)] sm:text-[15px]">
            {article.title}
          </span>
          <ChevronRight
            size={16}
            aria-hidden="true"
            className="shrink-0 text-[var(--ui-accent)] transition-transform group-hover:translate-x-0.5"
          />
        </span>

        {showExcerpt && (
          <span className="news-list-excerpt mt-1 line-clamp-2 text-xs font-medium leading-relaxed text-[var(--ui-muted)]">
            {article.excerpt}
          </span>
        )}
      </span>
    </motion.button>
  );
}
