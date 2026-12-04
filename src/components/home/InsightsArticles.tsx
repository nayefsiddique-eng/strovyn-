'use client';

import React from 'react';
import Link from 'next/link';
import { PublicArticleMedia } from '@/components/insights/PublicArticleMedia';
import type { PublicArticleSummary } from '@/lib/cms/publicArticles';

export interface InsightsArticlesProps {
  articles?: PublicArticleSummary[];
  isLoading?: boolean;
  className?: string;
}

export const InsightsArticles: React.FC<InsightsArticlesProps> = ({
  articles = [],
  isLoading = false,
  className = '',
}) => {
  return (
    <section
      id="insights"
      aria-label="Insights and Painting Guides"
      className={`w-full bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white py-20 sm:py-28 border-b border-black/10 dark:border-white/10 transition-colors duration-200 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
                Insights &amp; Guides
              </span>
            </div>
            <h2 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl leading-[0.94] tracking-[-0.02em] text-[#20211F] dark:text-white">
              Notes on Paint, <span className="text-[#CC0000]">Prep &amp; Craft</span>
            </h2>
          </div>

          <Link
            href="/insights"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#20211F] dark:text-zinc-300 hover:text-[#CC0000] dark:hover:text-white border-b border-black/20 dark:border-white/20 hover:border-[#CC0000] pb-1.5 self-start md:self-end transition-colors"
          >
            <span>View All Articles</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#141414] h-96 animate-pulse"
              />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#141414] p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-[#67645F] dark:text-zinc-400">
              Published Adelaide painting guides will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <article
                key={article.id}
                className="group rounded-xl border border-black/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#141414] overflow-hidden flex flex-col justify-between hover:border-[#CC0000]/50 dark:hover:border-white/30 transition-colors duration-200"
              >
                <div>
                  <Link
                    href={`/insights/${article.slug}`}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#18181B] block"
                  >
                    <PublicArticleMedia
                      src={article.coverImage}
                      alt={article.coverImageAlt}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="absolute top-4 left-4 z-10 font-mono text-[10px] bg-[#CC0000] text-white px-2.5 py-1 tracking-widest uppercase">
                      {article.category}
                    </span>
                  </Link>

                  <div className="p-6 flex flex-col gap-3">
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
                      <span>{article.category}</span>
                      <span>{article.readTimeLabel}</span>
                    </div>

                    <h3 className="font-sans font-semibold text-xl text-[#20211F] dark:text-white group-hover:text-[#CC0000] dark:group-hover:text-[#F43125] transition-colors tracking-tight leading-snug">
                      <Link href={`/insights/${article.slug}`}>
                        {article.title}
                      </Link>
                    </h3>

                    <p className="font-sans text-xs sm:text-sm text-[#67645F] dark:text-zinc-400 leading-relaxed line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between">
                  <Link
                    href={`/insights/${article.slug}`}
                    className="font-mono text-xs uppercase tracking-[0.16em] text-[#20211F] dark:text-zinc-300 group-hover:text-[#CC0000] dark:group-hover:text-white transition-colors inline-flex items-center gap-2"
                  >
                    <span>Read Article</span>
                    <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default InsightsArticles;
