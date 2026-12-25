import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Check, MessageCircle, ShieldCheck, ArrowUpRight, AlertCircle } from 'lucide-react';
import { COMPANY_INFO, WHATSAPP_DETAILS } from '@/lib/constants';
import { SERVICES_DATA } from '@/data/servicesData';

const CANONICAL_URL = 'https://strovyn.com/services/roof-painting-adelaide';

export const metadata: Metadata = {
  title: {
    absolute: 'Roof Painting Adelaide | Roof Restoration Painters | STROVYN Painting Co.',
  },
  description:
    'Roof painting and roof restoration coating in Adelaide by STROVYN Painting Co. Tile and metal roof painting in Monument, Basalt and Surfmist, with pressure washing, preparation and trade-grade roof membrane coatings. Book a free measure and quote.',
  keywords: [
    'roof painting Adelaide',
    'roof painter Adelaide',
    'roof restoration Adelaide',
    'tile roof painting',
    'Colorbond roof painting',
    'metal roof painting',
    'roof painter Enfield',
    'northern suburbs roof painter',
  ],
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    type: 'website',
    url: CANONICAL_URL,
    siteName: COMPANY_INFO.name,
    title: 'Roof Painting Adelaide | Roof Restoration Painters | STROVYN Painting Co.',
    description:
      'Roof painting and roof restoration coating in Adelaide by STROVYN Painting Co. Tile and metal roof painting in Monument, Basalt and Surfmist with patient preparation.',
    images: ['/images/roof/01-roof-hero-monument.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Roof Painting Adelaide | Roof Restoration Painters | STROVYN Painting Co.',
    description:
      'Tile and metal roof painting in Adelaide delivered with patient preparation, surface-specific primers and trade-grade roof membrane coatings.',
    images: ['/images/roof/01-roof-hero-monument.webp'],
  },
};

const ROOF_APPROACH_PRINCIPLES = [
  {
    number: '01',
    title: 'Colour, Considered In Real Light',
    body: 'Monument for depth. Basalt for softness. Surfmist for coastal light. We test roof colour against your walls, gutters, fascia and driveway in Adelaide sun, not under showroom lights, so the finish belongs to the house.',
  },
  {
    number: '02',
    title: 'Written Quotes & Clear Accountability',
    body: 'Every roof starts with a walkthrough, photos, a clear written scope and honest timeframes. You know the surface, the coating system specified, the colour, and how the work will be staged.',
  },
  {
    number: '03',
    title: 'Prep First, Finish Lasts',
    body: 'Lasting beauty is won long before the final coat. We pressure wash and clean the whole roof, scrub where needed, remove peeling paint, prepare and prime the surface properly so the coating bonds evenly and the colour reads clean from the street.',
  },
  {
    number: '04',
    title: 'Trade-Grade Roof Coatings',
    body: 'We specify proven roof membrane systems suited to Adelaide heat, UV and coastal air. Flexible, weather-tested coatings in satin and low-sheen finishes, chosen for tile or metal, colour depth and long-term colour hold.',
  },
] as const;

const ROOF_SERVICE_CARDS = [
  {
    number: '01',
    title: 'Tile Roof Painting',
    description:
      'Concrete and terracotta tile roofs recoated in deep charcoal, warm grey, classic red and custom colour matches.',
    tags: ['Concrete Tiles', 'Terracotta', 'Satin Membrane'],
  },
  {
    number: '02',
    title: 'Metal & Colorbond Roof Painting',
    description:
      'Corrugated and profiled metal roofs refreshed with coating systems made for metal, in Monument, Basalt, Surfmist and heritage tones.',
    tags: ['Corrugated Iron', 'Metal Profiles', 'Adhesion Primed'],
  },
  {
    number: '03',
    title: 'Roof Restoration Coating',
    description:
      'A complete colour restoration from faded and patchy to even, rich and street-ready.',
    tags: ['Full Roof Wash', 'Sealer & Topcoats', 'Even Colour'],
  },
  {
    number: '04',
    title: 'Fascia, Gutters & Eaves Painting',
    description:
      'The lines around the roof, painted to match or contrast cleanly. Fascia, gutters, downpipes, eaves and trim finished as one composition.',
    tags: ['Fascia & Eaves', 'Gutters', 'Downpipes'],
  },
  {
    number: '05',
    title: 'Heritage Roof Colour',
    description:
      'Colour advice for villas, cottages and character homes, respecting stone, brick and original detail.',
    tags: ['Sandstone Villas', 'Character Homes', 'Period Palettes'],
  },
  {
    number: '06',
    title: 'Commercial Roof Painting',
    description:
      'Warehouses, retail and strata roofs coated with staged planning and clean site execution.',
    tags: ['Commercial', 'Strata', 'Staged Delivery'],
  },
] as const;

const ROOF_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Inspection & Written Quote',
    description:
      'We walk the roofline, photograph tiles or sheets, ridge, valleys, flashings and gutters, note peeling or chalky old coating, and give a written scope with coating system and colour.',
  },
  {
    step: '02',
    title: 'Pressure Wash Whole Roof',
    description:
      'High-pressure cleaning ridge to gutter removes dirt, dust, moss, lichen, mould, bird droppings, chalky residue and loose coating. Gutters cleared after wash. Roof left to dry fully, usually 24–48 hours depending on weather.',
  },
  {
    step: '03',
    title: 'Scrub & Remove Peeling Paint',
    description:
      'Stubborn lichen, droppings and grime scrubbed where needed. Peeling, flaking and lifting old paint removed back to a sound surface, edges feathered, so new coating bonds and does not peel with the old layer.',
  },
  {
    step: '04',
    title: 'Primer / Sealer',
    description:
      'Tile roofs get penetrating sealer for porous concrete tile. Metal and Colorbond roofs get metal adhesion primer. Primer locks down dust and chalk, seals the surface and gives membrane something solid to grip.',
  },
  {
    step: '05',
    title: 'Spray Paint Whole Roof',
    description:
      'Two coats of flexible acrylic roof membrane spray applied for even coverage across tile profile, valleys and sheets. First coat builds colour and seal, second coat rich UV-stable colour finish. Gardens, windows and walls masked and protected from overspray.',
  },
  {
    step: '06',
    title: 'Final Check & Clean-Up',
    description:
      'Walkthrough inspection, crisp lines at fascia, gutters and trim, site cleaned, colour checked in daylight.',
  },
] as const;

const ROOF_SIGNS = [
  'Faded patchy colour across north and west roof planes',
  'Chalky surface residue lifting onto gutters or hands',
  'Moss or lichen colonising damp tile ridges and valleys',
  'Peeling or flaking old roof coating from previous repaint',
  'Bird droppings staining along ridges, aerials and solar clearances',
  'Dated roof colour ageing an otherwise clean facade and trim',
] as const;

const COATING_SYSTEMS = [
  {
    label: 'Roof Membrane Coatings for Tile',
    detail:
      'Flexible acrylic roof membrane formulated for concrete and terracotta tiles — UV-resilient and colourfast under harsh Adelaide summer sun.',
  },
  {
    label: 'Metal Roof Coatings',
    detail:
      'Adhesion-primed exterior roof systems engineered for Colorbond-profiled sheets and weathered galvanised metal surfaces.',
  },
  {
    label: 'Surface-Specific Primers & Sealers',
    detail:
      'Penetrating masonry sealers for porous concrete tile, binding sealers for chalky previously painted roofs, and corrosion-inhibiting metal primers.',
  },
  {
    label: 'Fascia, Gutter & Exterior Trim Enamels',
    detail:
      'Hard-wearing waterborne exterior enamels for fascia boards, gutters, downpipes, eaves, and veranda trim finished to match or frame your roof tone.',
  },
] as const;

const POPULAR_ROOF_COLOURS = [
  {
    name: 'Monument',
    hex: '#363837',
    note: 'Deep architectural charcoal suited to warm white render, limestone and timber accents.',
  },
  {
    name: 'Basalt',
    hex: '#5B5F5E',
    note: 'Softer volcanic mid-grey balancing contrast against brick and neutral facades.',
  },
  {
    name: 'Woodland Grey',
    hex: '#4B4E46',
    note: 'Warm olive-charcoal grounding Adelaide Hills, garden and heritage surrounds.',
  },
  {
    name: 'Surfmist',
    hex: '#D5D7D2',
    note: 'Light coastal off-white reflecting heat across modern beachside and bright facades.',
  },
  {
    name: 'Shale Grey',
    hex: '#BDBFB8',
    note: 'Soft silvered mid-light grey pairing cleanly with crisp white fascia and eaves.',
  },
  {
    name: 'Manor Red',
    hex: '#5E2823',
    note: 'Traditional heritage red calibrated for character bungalows, cottages and stone homes.',
  },
  {
    name: 'Jasper',
    hex: '#6C6255',
    note: 'Warm earthy stone-brown blending naturally with warm brick, mortar and sandstone.',
  },
  {
    name: 'Night Sky',
    hex: '#22252A',
    note: 'Crisp near-black accent finish for bold contemporary elevations and dark trim.',
  },
] as const;

const ROOF_GALLERY = [
  {
    number: '01',
    title: 'Monument Tile Roof — Adelaide Specification',
    caption: 'Deep charcoal roof membrane balanced against warm neutral render and natural timber trim.',
    image: '/images/roof/01-roof-hero-monument.webp',
    alt: 'Illustrative architectural photograph of an Adelaide home with freshly coated Monument charcoal tiled roof and warm rendered exterior',
  },
  {
    number: '02',
    title: 'Roof Coating In Progress',
    caption: 'Controlled airless membrane application following full wash, peeling removal and surface priming.',
    image: '/images/roof/02-roof-painter-coating.webp',
    alt: 'Illustrative photograph of a roof painter in safety harness and respirator applying uniform charcoal membrane coating on concrete roof tiles',
  },
  {
    number: '03',
    title: 'Charcoal Metal Roof',
    caption: 'Corrugated metal roof coated in low-sheen charcoal with matching fascia and gutters.',
    image: '/images/roof/03-metal-corrugated-roof.webp',
    alt: 'Illustrative architectural photograph of a modern Adelaide home with a charcoal corrugated metal roof and matching fascia',
  },
  {
    number: '04',
    title: 'Roof Colour Study',
    caption: 'Monument, Basalt, Surfmist and Manor Red evaluated side by side on corrugated and tile profiles in natural daylight.',
    image: '/images/roof/04-roof-colour-comparison.webp',
    alt: 'Illustrative daylight colour study comparing Monument, Basalt, Surfmist and Manor Red finishes on metal and tile roof samples',
  },
  {
    number: '05',
    title: 'Heritage Roof Finish Study',
    caption: 'Charcoal-slate roof coating paired with crisp ivory veranda trim and sandstone masonry.',
    image: '/images/roof/05-heritage-finished-roof.webp',
    alt: 'Illustrative architectural photograph of a heritage Adelaide sandstone villa with a freshly coated slate charcoal roof',
  },
] as const;

const ROOF_FAQS = [
  {
    question: 'How long does roof painting take?',
    answer:
      'Most Adelaide homes are staged over several days depending on size, surface and weather. Your written scope gives honest timeframes.',
  },
  {
    question: 'What colours work best in Adelaide?',
    answer:
      'Monument and Basalt suit modern render and brick. Surfmist suits coastal and light facades. Manor Red suits classic tile homes. We test in your light.',
  },
  {
    question: 'Tile or metal, can both be painted?',
    answer:
      'Yes. Tile and metal need different preparation and primer systems. Every roof is pressure washed and cleaned whole before painting, specified in your quote.',
  },
  {
    question: 'Will roof painting change how hot my home feels?',
    answer:
      'Colour choice affects heat reflection. Lighter colours reflect more sun, darker colours give depth. We talk through the trade-off honestly.',
  },
  {
    question: 'Do you paint fascia and gutters too?',
    answer: 'Yes, as part of a complete roof and exterior composition.',
  },
  {
    question: 'Where do you work?',
    answer:
      'Adelaide Metro, northern suburbs including Enfield, Salisbury, Mawson Lakes, Para Hills, Modbury, Golden Grove, Port Adelaide, plus Hills and coast by enquiry.',
  },
] as const;

export default function RoofPaintingAdelaidePage() {
  const roofJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['HomeAndConstructionBusiness', 'LocalBusiness'],
        '@id': `${CANONICAL_URL}#localbusiness`,
        name: COMPANY_INFO.name,
        url: CANONICAL_URL,
        telephone: WHATSAPP_DETAILS.internationalRaw,
        email: COMPANY_INFO.contact.email,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Adelaide',
          addressRegion: 'SA',
          addressCountry: 'AU',
        },
        areaServed: [
          { '@type': 'City', name: 'Adelaide, SA' },
          { '@type': 'Place', name: 'Enfield, SA' },
          { '@type': 'Place', name: 'Salisbury, SA' },
          { '@type': 'Place', name: 'Mawson Lakes, SA' },
          { '@type': 'Place', name: 'Para Hills, SA' },
          { '@type': 'Place', name: 'Modbury, SA' },
          { '@type': 'Place', name: 'Golden Grove, SA' },
          { '@type': 'Place', name: 'Port Adelaide, SA' },
        ],
        makesOffer: {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Roof Painting Adelaide',
            serviceType: 'Roof Painting & Restoration Coating',
            description:
              'Tile and metal roof painting in Adelaide using high-pressure cleaning, peeling paint removal, surface-specific primers, and flexible acrylic roof membrane coatings.',
            provider: { '@id': 'https://strovyn.com/#business' },
            areaServed: { '@type': 'City', name: 'Adelaide, SA' },
            url: CANONICAL_URL,
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://strovyn.com/' },
          { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://strovyn.com/services' },
          { '@type': 'ListItem', position: 3, name: 'Roof Painting Adelaide', item: CANONICAL_URL },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: ROOF_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <main className="w-full min-h-screen bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-[#F5F3EF] transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(roofJsonLd) }}
      />

      {/* 1. HERO SECTION */}
      <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-20 border-b border-black/10 dark:border-white/10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <nav
          aria-label="Breadcrumb"
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-6 flex flex-wrap items-center gap-2"
        >
          <Link href="/" className="hover:text-[#CC0000] dark:hover:text-white transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/services" className="hover:text-[#CC0000] dark:hover:text-white transition-colors">
            Services
          </Link>
          <span>/</span>
          <span className="text-[#CC0000] dark:text-[#F43125] font-medium">Roof Painting Adelaide</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-6 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#CC0000] dark:text-[#F43125]">
                ROOF PAINTING &middot; ADELAIDE &amp; SOUTH AUSTRALIA
              </span>
            </div>
            <h1 className="font-display uppercase text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[0.94] tracking-[-0.02em] text-[#20211F] dark:text-white mb-6">
              A NEW STANDARD, FROM THE ROOF DOWN.
            </h1>
            <p className="font-sans text-base sm:text-lg text-[#67645F] dark:text-zinc-300 max-w-2xl leading-relaxed">
              Roof painting across Adelaide, delivered with patient preparation, trade-grade roof
              coatings and clean execution. Tile and metal roofs, finished in colour that lifts the
              whole home.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              href="/contact?service=roof-painting"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-7 py-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-all duration-200 active:scale-[0.98]"
            >
              <span>Book a Free Measure &amp; Quote</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Link>
            <a
              href={WHATSAPP_DETAILS.getDirectChatUrl('Roof Painting Adelaide')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-700/40 bg-emerald-800 hover:bg-emerald-700 text-white px-7 py-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Enquiry</span>
            </a>
          </div>
        </div>

        {/* Hero Photograph */}
        <div className="mt-10 sm:mt-12">
          <div className="relative w-full aspect-[16/9] max-h-[560px] rounded-t-xl sm:rounded-xl overflow-hidden border border-black/10 dark:border-white/15 bg-[#141414]">
            <Image
              src="/images/roof/01-roof-hero-monument.webp"
              alt="Freshly coated Monument charcoal tiled roof on a contemporary Adelaide home by STROVYN Painting Co. (illustrative architectural photograph)"
              fill
              priority
              fetchPriority="high"
              quality={85}
              sizes="(max-width: 1280px) 100vw, 1216px"
              className="object-cover"
            />
            <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <div className="hidden sm:flex absolute bottom-8 left-8 right-8 flex-row items-end justify-between gap-3">
              <div className="max-w-xl text-white">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F43125] block mb-1">
                  Illustrative Architectural Study &middot; Monument Tile Specification
                </span>
                <p className="font-sans text-base text-zinc-200">
                  Deep Monument charcoal tiled roof calibrated against warm rendered walls and crisp fascia trim.
                </p>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] px-3 py-1.5 bg-black/70 border border-white/15 text-zinc-200 self-end">
                Tile &amp; Metal Systems
              </span>
            </div>
          </div>
          <div className="sm:hidden rounded-b-xl border-x border-b border-black/10 dark:border-white/15 bg-white dark:bg-[#141414] p-4 space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CC0000] dark:text-[#F43125] block">
              Illustrative Study &middot; Monument Tile
            </span>
            <p className="font-sans text-xs text-[#67645F] dark:text-zinc-300 leading-relaxed">
              Deep Monument charcoal tiled roof calibrated against warm rendered walls and crisp fascia trim.
            </p>
          </div>
        </div>
      </section>

      {/* 2. INTRO & FOUR STROVYN ROOF APPROACH PRINCIPLES */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-black/10 dark:border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 mb-14">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
                The Strovyn Roof Approach
              </span>
            </div>
            <h2 className="font-display uppercase text-4xl sm:text-5xl leading-[0.95] tracking-tight text-[#20211F] dark:text-white">
              The Roof Sets The Tone.
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-5 font-sans text-base sm:text-lg text-[#20211F]/85 dark:text-zinc-300 leading-relaxed">
            <p>
              Before the front door opens, the roof speaks. Faded tiles, chalky metal and tired colour
              can age a home years beyond its walls. A considered roof coating brings the whole facade
              back into balance, sharp against render, brick, stone and trim.
            </p>
            <p>
              Strovyn serves Adelaide and greater South Australia with pride. From character cottages
              and tiled family homes to modern coastal builds, we turn up when we say we will and stand
              behind every finish.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {ROOF_APPROACH_PRINCIPLES.map((item) => (
            <article
              key={item.number}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] p-6 sm:p-7 flex flex-col justify-between transition-colors hover:border-[#CC0000]/50"
            >
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#F43125] block mb-4">
                  {item.number}
                </span>
                <h3 className="font-display uppercase text-2xl tracking-tight text-[#20211F] dark:text-white mb-3">
                  {item.title}
                </h3>
                <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 leading-relaxed">
                  {item.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. SIX ROOF PAINTING SERVICE CARDS */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-black/10 dark:border-white/10">
        <div className="max-w-2xl mb-12 sm:mb-14">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#CC0000] dark:text-[#F43125]">
              Roof Coating Scope
            </span>
          </div>
          <h2 className="font-display uppercase text-4xl sm:text-5xl leading-[0.95] tracking-tight text-[#20211F] dark:text-white">
            Specialist Roof &amp; Roofline Services
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {ROOF_SERVICE_CARDS.map((card) => (
            <article
              key={card.number}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors hover:border-[#CC0000]/50"
            >
              <div>
                <span className="font-mono text-xs text-[#CC0000] dark:text-[#F43125] block mb-3">
                  {card.number}
                </span>
                <h3 className="font-display uppercase text-2xl text-[#20211F] dark:text-white tracking-tight mb-3">
                  {card.title}
                </h3>
                <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 leading-relaxed">
                  {card.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-3 border-t border-black/10 dark:border-white/10">
                {card.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 bg-[#F5F3EF] dark:bg-[#0A0A0A] border border-black/10 dark:border-white/10 text-[#67645F] dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. SIX-STEP ROOF PAINTING PROCESS + SIGNS A ROOF REQUIRES PAINTING */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-black/10 dark:border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Process 01-06 */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#CC0000] dark:text-[#F43125]">
                  Sequential Roof Method
                </span>
              </div>
              <h2 className="font-display uppercase text-4xl sm:text-5xl leading-[0.95] tracking-tight text-[#20211F] dark:text-white mb-3">
                Six-Step Roof Painting Process
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300">
                Every stage is sequenced so priming and membrane coats bond cleanly to sound roof substrates.
              </p>
            </div>

            <div className="space-y-4">
              {ROOF_PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl flex gap-4 p-5 bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10"
                >
                  <span className="font-mono text-sm font-semibold text-[#CC0000] dark:text-[#F43125] shrink-0 pt-0.5">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-sans font-semibold text-base text-[#20211F] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl p-5 bg-[#ECE8E1]/70 dark:bg-[#181816] border border-black/10 dark:border-white/10 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#CC0000] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs sm:text-sm font-sans text-[#20211F]/85 dark:text-zinc-300 leading-relaxed">
                <strong className="font-semibold text-[#20211F] dark:text-white block mb-1">
                  Adelaide Weather &amp; Rainwater Care Protocol
                </strong>
                We do not pressure wash or spray in rain, strong wind that could carry overspray, or
                extreme heat where membrane dries before levelling cleanly. Rainwater tank downpipes are
                disconnected prior to washing where required.
              </div>
            </div>
          </div>

          {/* Signs Your Roof Needs Painting */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10 p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#CC0000] dark:text-[#F43125] mb-2">
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Roof Assessment Indicators</span>
                </div>
                <h2 className="font-display uppercase text-3xl text-[#20211F] dark:text-white tracking-tight">
                  Signs Your Roof Is Ready For Coat Work
                </h2>
                <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 mt-2">
                  If your tiles or metal sheets are structurally sound but showing surface fatigue, timely
                  preparation and roof coating protects presentation before flaking accelerates:
                </p>
              </div>

              <ul className="space-y-3 border-t border-black/10 dark:border-white/10 pt-5">
                {ROOF_SIGNS.map((sign) => (
                  <li
                    key={sign}
                    className="flex items-start gap-3 font-sans text-sm text-[#20211F]/90 dark:text-zinc-200"
                  >
                    <Check className="w-4 h-4 text-[#CC0000] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{sign}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-black/10 dark:border-white/10 space-y-3">
                <Link
                  href="/#quote"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] transition-colors"
                >
                  <span>Build Your Roof Quote Scope</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67645F] dark:text-zinc-400 text-center">
                  Written coating specification included with every measure &amp; quote.
                </p>
              </div>
            </div>

            {/* Process preview visual */}
            <div className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-[#141414]">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/roof/02-roof-painter-coating.webp"
                  alt="Illustrative photograph of roof painter applying deep charcoal membrane coating to clean concrete tiles"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover"
                />
              </div>
              <div className="p-4 border-t border-white/10 text-zinc-300">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F43125] block">
                  Illustrative Process Study
                </span>
                <p className="font-sans text-xs mt-1">
                  Harnessed airless spray coating over thoroughly cleaned, primed concrete roof tiles.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. COATINGS, PRIMER SYSTEMS & POPULAR ROOF COLOURS */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-black/10 dark:border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#CC0000] dark:text-[#F43125]">
                  Paints &amp; Primer Systems
                </span>
              </div>
              <h2 className="font-display uppercase text-4xl sm:text-5xl leading-[0.95] tracking-tight text-[#20211F] dark:text-white mb-4">
                Coatings Specified For Adelaide Light
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 leading-relaxed">
                Colours are inspired by popular Australian roof palettes and custom matched in
                trade-grade roof membrane and exterior enamel formulations calibrated for local UV
                and coastal exposure.
              </p>
            </div>

            <div className="space-y-3">
              {COATING_SYSTEMS.map((sys) => (
                <div
                  key={sys.label}
                  className="p-4 rounded-xl bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10"
                >
                  <h3 className="font-sans font-semibold text-sm text-[#20211F] dark:text-white">
                    {sys.label}
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-[#67645F] dark:text-zinc-300 mt-1 leading-relaxed">
                    {sys.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Roof Colours Grid */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#67645F] dark:text-zinc-400 block mb-1">
                  Approved Roof Palette
                </span>
                <h3 className="font-display uppercase text-3xl text-[#20211F] dark:text-white tracking-tight">
                  Popular Adelaide Roof Colours
                </h3>
              </div>
              <Link
                href="/#finish-studio"
                className="font-mono text-xs uppercase tracking-[0.16em] text-[#CC0000] dark:text-[#F43125] hover:underline"
              >
                Explore In Finish Studio &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {POPULAR_ROOF_COLOURS.map((colour) => (
                <div
                  key={colour.name}
                  className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] p-4 flex items-start gap-4"
                >
                  <span
                    className="w-14 h-14 rounded-lg border border-black/15 dark:border-white/20 shrink-0 shadow-inner"
                    style={{ backgroundColor: colour.hex }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-display uppercase text-xl text-[#20211F] dark:text-white tracking-tight">
                        {colour.name}
                      </h4>
                      <span className="font-mono text-[10px] text-[#67645F] dark:text-zinc-400">
                        {colour.hex}
                      </span>
                    </div>
                    <p className="font-sans text-xs text-[#67645F] dark:text-zinc-300 mt-1 leading-relaxed">
                      {colour.note}
                    </p>
                    <Link
                      href={`/contact?service=roof-painting&finish=${encodeURIComponent(colour.name)}&hex=${encodeURIComponent(colour.hex)}`}
                      className="inline-block mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#CC0000] dark:text-[#F43125] hover:underline"
                    >
                      Enquire In {colour.name} &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#67645F] dark:text-zinc-400">
              Custom colour matching available on request. Colour names reference popular Australian architectural roof palettes matched in trade-grade coatings.
            </p>
          </div>
        </div>
      </section>

      {/* 6. ILLUSTRATIVE TRANSFORMATION & ARCHITECTURAL IMAGE GALLERY */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-black/10 dark:border-white/10">
        <div className="max-w-3xl mb-12">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#CC0000] dark:text-[#F43125]">
              Illustrative Roof Finish Study (Conceptual)
            </span>
          </div>
          <h2 className="font-display uppercase text-4xl sm:text-5xl leading-[0.95] tracking-tight text-[#20211F] dark:text-white mb-4">
            Before STROVYN. After STROVYN.
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-300 leading-relaxed">
            Illustrative architectural study contrasting faded, patchy weathered roof tone during
            application against an even charcoal satin roof membrane finish. Separate from STROVYN&apos;s
            verified completed client case studies in{' '}
            <Link href="/projects" className="text-[#CC0000] dark:text-[#F43125] underline underline-offset-4">
              Our Work
            </Link>.
          </p>
        </div>

        {/* Conceptual Before / After Pairing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          <article className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414]">
            <div className="relative aspect-[16/10] bg-[#141414]">
              <Image
                src="/images/roof/02-roof-painter-coating.webp"
                alt="Illustrative study showing faded weathered concrete roof tile contrast beside newly sprayed charcoal roof membrane"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-cover"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/80 text-white font-mono text-[10px] uppercase tracking-[0.18em]">
                Illustrative Study &middot; Preparation &amp; Application
              </span>
            </div>
            <div className="p-5 border-t border-black/10 dark:border-white/10">
              <h3 className="font-display uppercase text-2xl text-[#20211F] dark:text-white">
                Before / In Progress: Faded, Patchy Colour
              </h3>
              <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 mt-1">
                Washed and prepared roof profile receiving sealed two-coat roof membrane application.
              </p>
            </div>
          </article>

          <article className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414]">
            <div className="relative aspect-[16/10] bg-[#141414]">
              <Image
                src="/images/roof/03-metal-corrugated-roof.webp"
                alt="Illustrative architectural photograph of a rich, even charcoal corrugated metal roof finish on an Adelaide home"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-cover"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#CC0000] text-white font-mono text-[10px] uppercase tracking-[0.18em]">
                Illustrative Study &middot; Completed Tone
              </span>
            </div>
            <div className="p-5 border-t border-black/10 dark:border-white/10">
              <h3 className="font-display uppercase text-2xl text-[#20211F] dark:text-white">
                After Coating: Rich, Even Roof Finish
              </h3>
              <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 mt-1">
                Consistent low-sheen colour paired with freshly finished fascia, gutters and facade lines.
              </p>
            </div>
          </article>
        </div>

        {/* Full Architectural Roof Gallery */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#67645F] dark:text-zinc-400 block mb-1">
              Architectural Image Gallery (Illustrative Renders &amp; Photography)
            </span>
            <h3 className="font-display uppercase text-3xl text-[#20211F] dark:text-white">
              Tile, Metal &amp; Heritage Roof Profiles
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ROOF_GALLERY.map((item) => (
            <figure
              key={item.number}
              className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-[#141414]">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/75 text-white font-mono text-[10px] uppercase tracking-[0.18em]">
                  {item.number} &middot; Illustrative
                </span>
              </div>
              <figcaption className="p-5 border-t border-black/10 dark:border-white/10 flex-1">
                <h4 className="font-display uppercase text-xl text-[#20211F] dark:text-white">
                  {item.title}
                </h4>
                <p className="font-sans text-xs sm:text-sm text-[#67645F] dark:text-zinc-300 mt-1.5 leading-relaxed">
                  {item.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-black/10 dark:border-white/10">
        <div className="max-w-2xl mb-12">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#CC0000] dark:text-[#F43125]">
              Adelaide Roof Painting FAQ
            </span>
          </div>
          <h2 className="font-display uppercase text-4xl sm:text-5xl leading-[0.95] tracking-tight text-[#20211F] dark:text-white">
            Common Questions Answered
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {ROOF_FAQS.map((faq) => (
            <article
              key={faq.question}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141414] p-6"
            >
              <h3 className="font-sans font-semibold text-base sm:text-lg text-[#20211F] dark:text-white mb-2">
                {faq.question}
              </h3>
              <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 leading-relaxed">
                {faq.answer}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 8. BOTTOM CONVERSION CTA & INTERNAL LINKS */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-2xl bg-[#141414] text-white p-8 sm:p-12 lg:p-14 border border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#F43125] block">
              Free On-Site Measure &amp; Written Quote
            </span>
            <h2 className="font-display uppercase text-4xl sm:text-5xl leading-[0.95] tracking-tight">
              See Your Home From The Street Again.
            </h2>
            <p className="font-sans text-base text-zinc-300 max-w-xl leading-relaxed">
              Book a free measure and quote. Written scope, considered colour, clean execution.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs text-zinc-300">
              <a href={`tel:${WHATSAPP_DETAILS.internationalRaw}`} className="hover:text-white underline underline-offset-4">
                {WHATSAPP_DETAILS.displayNumber}
              </a>
              <span aria-hidden="true">&middot;</span>
              <a href={`mailto:${COMPANY_INFO.contact.email}`} className="hover:text-white underline underline-offset-4">
                {COMPANY_INFO.contact.email}
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              href="/contact?service=roof-painting"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#CC0000] hover:bg-white text-white hover:text-[#0A0A0A] px-7 py-4 font-mono text-xs uppercase tracking-[0.18em] transition-colors"
            >
              <span>Book a Free Measure &amp; Quote</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={WHATSAPP_DETAILS.getDirectChatUrl('Roof Painting Adelaide')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white px-7 py-4 font-mono text-xs uppercase tracking-[0.18em] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Enquiry &middot; {WHATSAPP_DETAILS.displayNumber}</span>
            </a>
          </div>
        </div>

        {/* Related Services Internal Navigation */}
        <div className="mt-10 pt-8 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono uppercase tracking-[0.16em]">
          <span className="text-[#67645F] dark:text-zinc-400">
            Related Adelaide Painting Services:
          </span>
          <div className="flex flex-wrap gap-4 sm:gap-6">
            {SERVICES_DATA.filter((s) => s.slug !== 'roof-painting-adelaide').map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="text-[#20211F] dark:text-zinc-200 hover:text-[#CC0000] dark:hover:text-[#F43125] transition-colors"
              >
                {s.title} &rarr;
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
