import '../styles/home-responsive.css';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Newspaper } from 'lucide-react';
import { IS_PROTOTYPE } from '../config/launchSports';
import { visibleNewsArticles } from '../data/news';
import type { NewsArticle } from '../data/news';
import NewsListRow from '../components/NewsListRow';

const NEWS_FILTERS = [
  { id: 'all', label: 'All news' },
  { id: 'recaps', label: 'Written recaps' },
  { id: 'reports', label: 'Video reports' },
] as const;
type NewsFilter = typeof NEWS_FILTERS[number]['id'];
const RECAP_CATEGORIES = new Set(['GAME RECAP', 'GAMEDAY RECAP', 'SPH CUP', 'SWIMMING']);

interface NewsScreenProps {
  selectedArticleId: string | null;
  onArticleChange: (id: string | null) => void;
}

export default function NewsScreen({ selectedArticleId, onArticleChange }: NewsScreenProps) {
  const articles = useMemo(() => visibleNewsArticles(IS_PROTOTYPE), []);
  const returnTo = useRef<{ id: string; top: number } | null>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const [activeFilter, setActiveFilter] = useState<NewsFilter>('all');
  const selectedArticle = articles.find((article) => article.id === selectedArticleId) || null;
  const filteredArticles = articles.filter((article) => {
    if (activeFilter === 'reports') return Boolean(article.youtubeVideoId || article.videoUrl);
    if (activeFilter === 'recaps') return RECAP_CATEGORIES.has(article.category);
    return true;
  });

  const openArticle = (article: NewsArticle) => {
    returnTo.current = { id: article.id, top: window.scrollY };
    onArticleChange(article.id);
  };

  // Keep the reader's position and keyboard focus when returning to a filtered list.
  useLayoutEffect(() => {
    if (selectedArticle) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      backButton.current?.focus({ preventScroll: true });
    } else if (returnTo.current) {
      const { id, top } = returnTo.current;
      window.scrollTo({ top, behavior: 'instant' });
      document.getElementById(`news-row-${id}`)?.focus({ preventScroll: true });
      returnTo.current = null;
    } else {
      // Articles opened from Home have no previous list position.
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [selectedArticle]);

  if (selectedArticle) {
    const isSample = selectedArticle.publicationChannel === 'prototype';

    return (
      <article className="news-article mt-4 space-y-5 px-4 pb-8 sm:px-6 lg:px-8">
        <button
          type="button"
          ref={backButton}
          onClick={() => onArticleChange(null)}
          className="news-back inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-bold"
        >
          <ArrowLeft size={15} />
          Back to News
        </button>

        <div className="overflow-hidden rounded-[2rem] border border-border/10 bg-subcard shadow-[0_5px_14px_rgba(0,0,0,0.12)]">
          {selectedArticle.posterImages ? (
            <div className="border-b border-border/10 bg-foreground/[0.025] p-5 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#5A1C2C] px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                  {selectedArticle.category}
                </span>
                <span className="text-xs font-bold uppercase tracking-wide text-[var(--ui-muted)]">
                  {selectedArticle.dateLabel}
                </span>
              </div>
              <h2 className="mt-4 max-w-4xl text-2xl font-black uppercase leading-tight tracking-wide text-foreground sm:text-4xl">
                {selectedArticle.title}
              </h2>
            </div>
          ) : (
            <div className="relative flex min-h-64 items-end overflow-hidden bg-black sm:min-h-96">
              <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/95 via-black/60 to-black/10" />
              <img
                src={selectedArticle.image}
                alt={selectedArticle.imageAlt}
                className="absolute inset-0 h-full w-full object-cover object-top opacity-90"
              />
              <div className="relative z-20 w-full p-5 pt-16 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#5A1C2C] px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                    {selectedArticle.category}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wide text-white">
                    {selectedArticle.dateLabel}
                  </span>
                </div>
                <h2 className="mt-4 max-w-4xl text-2xl font-black uppercase leading-tight tracking-wide text-white sm:text-4xl">
                  {selectedArticle.title}
                </h2>
              </div>
            </div>
          )}

          <div className="news-article-content space-y-6 p-5 sm:p-8">
            {isSample && (
              <div className="rounded-2xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs font-bold leading-relaxed text-amber-700 dark:text-amber-200">
                Prototype sample — this is not published school news and will not appear on the production website.
              </div>
            )}

            <p className="max-w-3xl text-lg font-bold leading-relaxed text-foreground/72">
              {selectedArticle.excerpt}
            </p>

            {selectedArticle.posterImages && (
              <div
                className="news-poster-grid"
                data-poster-count={selectedArticle.posterImages.length}
                aria-label={`${selectedArticle.category} posters`}
              >
                {selectedArticle.posterImages.map((poster) => (
                  <img
                    key={poster.src}
                    src={poster.src}
                    alt={poster.alt}
                    loading="lazy"
                    className="h-auto w-full rounded-2xl border border-border/10 bg-white object-contain shadow-[0_3px_10px_rgba(0,0,0,0.10)]"
                  />
                ))}
              </div>
            )}

            {selectedArticle.videoUrl && (
              <a href={selectedArticle.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-xl bg-brand-maroon px-5 py-3 text-sm font-bold text-white">
                Watch Sports Report ↗
              </a>
            )}

            {selectedArticle.youtubeVideoId && (
              <div className="aspect-video max-w-3xl overflow-hidden rounded-2xl border border-border/10 bg-black shadow-[0_3px_10px_rgba(0,0,0,0.10)]">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${selectedArticle.youtubeVideoId}`}
                  title={`${selectedArticle.title} video`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            )}

            <div className="news-article-copy max-w-3xl space-y-4 text-sm font-medium leading-7 text-[var(--ui-muted)] sm:text-base">
              {selectedArticle.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              {selectedArticle.sections?.map((section) => (
                <section key={section.heading} className="space-y-4 pt-3">
                  <h3 className="text-xl font-black leading-tight tracking-wide text-foreground sm:text-2xl">
                    {section.heading}
                  </h3>

                  {section.paragraphs?.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}

                  {section.highlights && (
                    <ul className="space-y-3 pl-5 marker:text-[#B5413F]">
                      {section.highlights.map((highlight) => (
                        <li key={highlight.label} className="pl-1">
                          <strong className="font-black text-foreground/78">{highlight.label}:</strong>{' '}
                          {highlight.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="news-screen mt-4 space-y-6 px-4 pb-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5A1C2C]/20">
          <Newspaper className="text-foreground/80" size={20} />
        </div>
        <h2 className="text-xl font-black uppercase tracking-widest text-foreground">EAGLES NEWS</h2>
      </div>

      {articles.length > 0 && (
        <div className="news-filters" role="group" aria-label="Filter news by format">
          {NEWS_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={activeFilter === filter.id}
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      )}

      {articles.length === 0 ? (
        <section className="rounded-[2rem] border border-border/10 bg-subcard px-6 py-14 text-center shadow-[0_4px_12px_rgba(0,0,0,0.09)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border/10 bg-foreground/[0.035] text-[#B5413F]">
            <Newspaper size={25} />
          </div>
          <h2 className="mt-5 text-3xl font-black uppercase tracking-[0.12em] text-foreground">
            Coming Soon
          </h2>
          <h3 className="mt-3 text-sm font-medium uppercase tracking-[0.08em] text-[var(--ui-muted)]">
            No news published yet
          </h3>
          <p className="mx-auto mt-3 max-w-md text-sm font-medium leading-relaxed text-[var(--ui-muted)]">
            Approved Eagles Athletics stories will appear here when they are ready.
          </p>
        </section>
      ) : (
        <div className="news-story-grid space-y-2">
          {filteredArticles.length === 0 && (
            <p role="status" className="py-8 text-center text-sm text-[var(--ui-muted)]">
              No {activeFilter === 'reports' ? 'video reports' : 'written recaps'} published yet.
            </p>
          )}
          {filteredArticles.map((post) => (
            <NewsListRow
              key={post.id}
              article={post}
              onOpen={openArticle}
              showExcerpt
            />
          ))}
        </div>
      )}
    </div>
  );
}
