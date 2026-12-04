import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { listPublishedFeaturedConnections } from '@/lib/cms/featuredConnectionsService';

export async function FeaturedConnectionsSection() {
  const connections = await listPublishedFeaturedConnections();
  if (connections.length === 0) {
    return null;
  }

  return (
    <section
      id="featured-connections"
      aria-labelledby="featured-connections-heading"
      className="w-full py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F5F3EF] dark:bg-[#0A0A0A] border-b border-black/10 dark:border-white/10 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-10 sm:mb-14">
          <div className="flex items-center gap-3 mb-3">
            <span className="h-[1.5px] w-7 bg-[#CC0000]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#F43125]">
              COLLABORATORS &amp; INDUSTRY NETWORK
            </span>
          </div>
          <h2
            id="featured-connections-heading"
            className="font-display text-3xl sm:text-5xl uppercase tracking-tight leading-[0.98] text-[#20211F] dark:text-[#F5F3EF]"
          >
            People &amp; Partners We Value
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 mt-4 leading-relaxed">
            Highlighting the professionals and businesses we&apos;ve had the pleasure of working
            alongside.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {connections.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10 p-6 transition-colors duration-200 hover:border-[#CC0000]/60 dark:hover:border-[#F43125]/60"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  {item.image_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.image_url}
                      alt={item.display_name}
                      className="w-14 h-14 object-cover border border-black/10 dark:border-white/15 bg-[#F5F3EF] dark:bg-zinc-900 shrink-0"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-14 h-14 bg-[#F5F3EF] dark:bg-zinc-900 border border-black/10 dark:border-white/15 flex items-center justify-center font-display text-xl text-[#20211F] dark:text-[#F5F3EF] shrink-0"
                    >
                      {item.display_name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CC0000] dark:text-[#F43125] block">
                      {item.connection_type}
                    </span>
                    <h3 className="font-serif text-xl text-[#20211F] dark:text-white truncate">
                      {item.display_name}
                    </h3>
                  </div>
                </div>

                <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 leading-relaxed">
                  {item.relationship_description}
                </p>
              </div>

              {(item.website_url || item.linked_project_slug) && (
                <div className="mt-6 pt-4 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em]">
                  {item.website_url && (
                    <a
                      href={item.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${item.display_name} website (opens in new tab)`}
                      className="inline-flex items-center gap-1.5 text-[#20211F] dark:text-[#F5F3EF] hover:text-[#CC0000] dark:hover:text-[#F43125] transition-colors"
                    >
                      <span>Visit Website</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {item.linked_project_slug && (
                    <Link
                      href={`/projects/${item.linked_project_slug}`}
                      className="text-[#8E6B47] dark:text-[#C9B28F] hover:underline"
                    >
                      View Project: {item.linked_project_title}
                    </Link>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
