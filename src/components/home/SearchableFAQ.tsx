'use client';

import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  category:
    | 'Surface Preparation'
    | 'Quotes & Process'
    | 'Paints & Finishes'
    | 'Adelaide Service';
}

const FAQ_DATA: FAQItem[] = [
  {
    category: 'Surface Preparation',
    question: 'What does your surface preparation process include?',
    answer:
      'Every lasting finish starts before the first coat. We cover floors and furniture, patch cracks and dents, spot-prime bare or repaired areas, and sand with HEPA dust extraction so walls look smooth even in bright Adelaide daylight.',
  },
  {
    category: 'Surface Preparation',
    question: 'How do you prevent roller marks or patches in bright natural light?',
    answer:
      'We inspect walls under directional light during sanding, maintain wet edges during rolling, and apply full even coats suited to the sheen level and room aspect.',
  },
  {
    category: 'Quotes & Process',
    question: 'Do you offer free on-site quotes across Adelaide?',
    answer:
      'Yes. We provide free on-site walkthroughs and written quotes across greater Adelaide — from North Adelaide, Norwood, and Unley to Glenelg and the Adelaide Hills.',
  },
  {
    category: 'Quotes & Process',
    question: 'What happens at handover when painting is complete?',
    answer:
      'We walk through every room with you in natural daylight, check cut lines and trim, leave labelled touch-up paint, and leave your home clean and tidy.',
  },
  {
    category: 'Paints & Finishes',
    question: 'Do you use low-VOC, low-odour interior paints?',
    answer:
      'Yes. We specify proven low-VOC, low-odour interior acrylics and hard-wearing waterborne enamels so rooms can be comfortably lived in right away.',
  },
  {
    category: 'Paints & Finishes',
    question: 'Do you paint interior doors, skirtings, and timber trim?',
    answer:
      'Yes. We finish doors, skirtings, window architraves, and interior timber trim using durable satin or semi-gloss waterborne enamels and fine brush or spray techniques.',
  },
  {
    category: 'Adelaide Service',
    question: 'Which suburbs and regions of South Australia do you cover?',
    answer:
      'We service greater Adelaide including North Adelaide, Norwood, Unley, Burnside, Prospect, Glenelg, Brighton, Blackwood, Crafers, Stirling, Mount Barker, Gawler, and McLaren Vale.',
  },
];

export const SearchableFAQ: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const categories = [
    'All',
    'Surface Preparation',
    'Quotes & Process',
    'Paints & Finishes',
    'Adelaide Service',
  ];

  const filtered = FAQ_DATA.filter((item) => {
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch =
      item.question.toLowerCase().includes(search.toLowerCase()) ||
      item.answer.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      className="w-full bg-[#ECE8E1] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white py-20 sm:py-28 border-b border-black/10 dark:border-white/10 transition-colors duration-200"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
              Common Questions
            </span>
          </div>
          <h2 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl leading-[0.94] tracking-[-0.02em] text-[#20211F] dark:text-white mb-4">
            Frequently Asked <span className="text-[#CC0000]">Questions</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 max-w-xl leading-relaxed">
            Clear answers on surface preparation, free Adelaide quotes, low-VOC
            paints, and our handover walkthrough.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#67645F] dark:text-zinc-500"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Search frequently asked questions"
              placeholder="Search painting questions, prep, quotes, suburbs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#FFFFFF] dark:bg-[#141414] border border-black/15 dark:border-white/15 pl-11 pr-4 py-3 text-xs sm:text-sm font-sans text-[#20211F] dark:text-white placeholder:text-[#67645F] dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#CC0000]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`font-mono text-[10px] uppercase tracking-[0.16em] px-3.5 py-2.5 min-h-[44px] inline-flex items-center border transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#CC0000] text-white border-[#CC0000]'
                    : 'bg-[#FFFFFF] dark:bg-[#141414] text-[#20211F] dark:text-zinc-300 border-black/15 dark:border-white/15 hover:border-[#20211F] dark:hover:border-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {filtered.map((item, index) => {
            const isExpanded = expandedIndex === index;
            return (
              <div
                key={item.question}
                className="rounded-lg bg-[#FFFFFF] dark:bg-[#141414] border border-black/10 dark:border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedIndex(isExpanded ? null : index)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 bg-[#CC0000] shrink-0" aria-hidden="true" />
                    <span className="font-sans text-sm sm:text-base text-[#20211F] dark:text-white font-semibold leading-snug">
                      {item.question}
                    </span>
                  </div>
                  {isExpanded ? (
                    <ChevronUp size={18} className="text-[#F43125] flex-shrink-0" />
                  ) : (
                    <ChevronDown size={18} className="text-zinc-400 flex-shrink-0" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 sm:px-6 sm:pb-6 text-sm font-sans text-[#67645F] dark:text-zinc-400 leading-relaxed border-t border-black/10 dark:border-white/10">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="p-8 text-center rounded-lg bg-[#FFFFFF] dark:bg-[#141414] border border-black/10 dark:border-white/10 text-sm text-[#67645F] dark:text-zinc-400">
              No FAQ matched your search. Ask STRO or request a free Adelaide quote below.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SearchableFAQ;
