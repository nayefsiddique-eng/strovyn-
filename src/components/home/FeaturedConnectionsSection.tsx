import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { listPublishedFeaturedConnections } from '@/lib/cms/featuredConnectionsService';

function isNextOptimizableUrl(url: string): boolean {
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname.endsWith('.supabase.co') ||
        parsed.hostname === 'images.unsplash.com')
    );
  } catch {
    return false;
  }
}

export async function FeaturedConnectionsSection() {
  const connections = await listPublishedFeaturedConnections();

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
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#FF7A70]">
              STROVYN COMMUNITY
            </span>
          </div>
          <h2
            id="featured-connections-heading"
            className="font-display text-3xl sm:text-5xl uppercase tracking-tight leading-[0.98] text-[#20211F] dark:text-[#F5F3EF]"
          >
            People Behind Great Work.
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 mt-4 leading-relaxed">
            Celebrating the builders, craftspeople, professionals and businesses whose work
            deserves recognition.
          </p>
        </div>

        {connections.length === 0 ? (
          <div
            data-testid="community-spotlight-empty"
            className="bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10 p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="max-w-xl space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#FF7A70] block">
                Community Spotlight &mdash; Coming Soon
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#20211F] dark:text-white">
                Curated Trade &amp; Collaborator Profiles
              </h3>
              <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 leading-relaxed">
                We&rsquo;re preparing our first published features highlighting South Australian
                builders, architects, and specialist trades we respect and work alongside.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 self-start md:self-auto px-6 py-3 border border-black/20 dark:border-white/25 hover:border-[#CC0000] dark:hover:border-[#FF7A70] font-mono text-xs uppercase tracking-[0.18em] text-[#20211F] dark:text-[#F5F3EF] transition-colors shrink-0"
            >
              <span>Collaborate With Strovyn</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-6 ${
              connections.length === 1
                ? 'max-w-3xl'
                : connections.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {connections.map((item) => (
              <article
                key={item.id}
                data-testid="community-spotlight-card"
                className="flex flex-col justify-between bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10 p-6 transition-colors duration-200 hover:border-[#CC0000]/60 dark:hover:border-[#FF7A70]/60"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    {item.image_url ? (
                      isNextOptimizableUrl(item.image_url) ? (
                        <Image
                          src={item.image_url}
                          alt={item.display_name}
                          width={64}
                          height={64}
                          quality={85}
                          sizes="64px"
                          className="w-16 h-16 object-cover border border-black/10 dark:border-white/15 bg-[#F5F3EF] dark:bg-zinc-900 shrink-0"
                        />
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.image_url}
                          alt={item.display_name}
                          className="w-16 h-16 object-cover border border-black/10 dark:border-white/15 bg-[#F5F3EF] dark:bg-zinc-900 shrink-0"
                        />
                      )
                    ) : (
                      <div
                        aria-hidden="true"
                        className="w-16 h-16 bg-[#F5F3EF] dark:bg-zinc-900 border border-black/10 dark:border-white/15 flex items-center justify-center font-display text-xl text-[#20211F] dark:text-[#F5F3EF] shrink-0"
                      >
                        {item.display_name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CC0000] dark:text-[#FF7A70] block">
                        {item.connection_type}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl text-[#20211F] dark:text-white truncate">
                        {item.display_name}
                      </h3>
                    </div>
                  </div>

                  <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 leading-relaxed">
                    {item.relationship_description}
                  </p>

                  {item.work_images && item.work_images.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {item.work_images.slice(0, 3).map((workUrl, idx) =>
                        isNextOptimizableUrl(workUrl) ? (
                          <div
                            key={`${item.id}-work-${idx}`}
                            className="relative w-full h-20 border border-black/10 dark:border-white/15 bg-[#F5F3EF] dark:bg-zinc-900 overflow-hidden"
                          >
                            <Image
                              src={workUrl}
                              alt={`${item.display_name} work example ${idx + 1}`}
                              fill
                              quality={85}
                              sizes="128px"
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            key={`${item.id}-work-${idx}`}
                            src={workUrl}
                            alt={`${item.display_name} work example ${idx + 1}`}
                            className="w-full h-20 object-cover border border-black/10 dark:border-white/15 bg-[#F5F3EF] dark:bg-zinc-900"
                          />
                        )
                      )}
                    </div>
                  )}
                </div>

                {(item.website_url || item.social_url || item.linked_project_slug) && (
                  <div className="mt-6 pt-4 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em]">
                    <div className="flex flex-wrap items-center gap-4">
                      {item.website_url && (
                        <a
                          href={item.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit ${item.display_name} website (opens in new tab)`}
                          className="inline-flex items-center gap-1.5 text-[#20211F] dark:text-[#F5F3EF] hover:text-[#CC0000] dark:hover:text-[#FF7A70] transition-colors"
                        >
                          <span>Website</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                      {item.social_url && (
                        <a
                          href={item.social_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${item.display_name} social profile (opens in new tab)`}
                          className="inline-flex items-center gap-1.5 text-[#20211F] dark:text-[#F5F3EF] hover:text-[#CC0000] dark:hover:text-[#FF7A70] transition-colors"
                        >
                          <span>Social</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    {item.linked_project_slug && (
                      <Link
                        href={`/projects/${item.linked_project_slug}`}
                        className="text-[#8E6B47] dark:text-[#C9B28F] hover:underline"
                      >
                        Project: {item.linked_project_title}
                      </Link>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
