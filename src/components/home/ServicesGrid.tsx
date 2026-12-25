'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

const featuredServices = [
  {
    number: '01',
    title: 'Interior Painting',
    slug: 'interior-architectural-painting',
    description:
      'Walls, ceilings, doors and trim — crisp cut lines, clean masking and low-VOC matte or satin finishes.',
    tags: ['Walls', 'Ceilings', 'Doors', 'Trim'],
    image: '/images/painting/painter-interior-roller.jpg',
    alt: 'Painter rolling smooth matte interior wall paint with clean masking tape in Adelaide',
    span: 'lg:col-span-7',
  },
  {
    number: '02',
    title: 'Exterior Painting',
    slug: 'exterior-facade-restoration',
    description:
      'Rendered walls, cladding and fascia — weatherproof coatings chosen for Adelaide sun and coastal air.',
    tags: ['Render Walls', 'Cladding', 'Fences'],
    image: '/images/painting/exterior-adelaide-painting.jpg',
    alt: 'Freshly painted contemporary Adelaide home exterior with rendered facade and charcoal trim',
    span: 'lg:col-span-5',
  },
  {
    number: '03',
    title: 'Commercial',
    slug: 'commercial-hospitality-finishes',
    description:
      'Offices, retail fit-outs and hospitality spaces — delivered cleanly and on schedule with minimal disruption.',
    tags: ['Offices', 'Retail', 'Fit-Outs'],
    image: '/images/painting/commercial-painting-interior.jpg',
    alt: 'Adelaide commercial studio interior prepared for painting with drop sheets and clean matte walls',
    span: 'lg:col-span-5',
  },
  {
    number: '04',
    title: 'Heritage & Renovations',
    slug: 'historic-heritage-conservation',
    description:
      'Adelaide villas, sandstone cottages and full home repaints — patient preparation and period-true finishes.',
    tags: ['Villas', 'Repaints', 'Restorations'],
    image: '/images/painting/heritage-plaster-prep.jpg',
    alt: 'Restored Adelaide heritage hallway with ornate plaster cornices and protective drop sheets',
    span: 'lg:col-span-7',
  },
  {
    number: '05',
    title: 'Roof Painting Adelaide',
    slug: 'roof-painting-adelaide',
    description:
      'Tile and Colorbond metal roof painting with thorough pressure washing, primers, and trade-grade roof membranes.',
    tags: ['Tile Roofs', 'Metal & Colorbond', 'Fascia & Gutters'],
    image: '/images/roof/01-roof-hero-monument.webp',
    alt: 'Adelaide residence featuring a freshly coated Monument charcoal tiled roof and matching gutters',
    span: 'lg:col-span-12',
  },
];

export const ServicesGrid: React.FC = () => {
  return (
    <section
      id="services"
      aria-label="Painting Services"
      className="w-full bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white py-20 sm:py-28 border-b border-black/10 dark:border-white/10 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
                What We Do
              </span>
            </div>
            <h2 className="font-display uppercase text-4xl sm:text-5xl lg:text-6xl leading-[0.94] tracking-[-0.02em]">
              <span className="block text-[#20211F] dark:text-white">Services Built</span>
              <span className="block text-[#CC0000]">On Craft</span>
            </h2>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#20211F] dark:text-zinc-300 hover:text-[#CC0000] dark:hover:text-white border-b border-black/20 dark:border-white/20 hover:border-[#CC0000] pb-1.5 self-start md:self-end transition-colors"
          >
            <span>Explore All Services</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {featuredServices.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className={`${service.span} group relative aspect-[4/3] sm:aspect-auto ${
                service.span === 'lg:col-span-12' ? 'sm:min-h-[340px]' : 'sm:min-h-[400px]'
              } rounded-xl overflow-hidden border border-black/10 dark:border-white/12 hover:border-[#A31900] dark:hover:border-[#CC0000]/75 bg-[#141111] flex flex-col justify-end p-6 sm:p-8 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]`}
            >
              <Image
                src={service.image}
                alt={service.alt}
                fill
                quality={85}
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />

              <span className="absolute top-6 right-6 font-mono text-sm text-white/75 group-hover:text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                &#8599;
              </span>

              <div className="relative z-10">
                <span className="font-mono text-xs text-[#F43125] block mb-2">
                  {service.number}
                </span>
                <h3 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight mb-2.5">
                  {service.title}
                </h3>
                <p className="font-sans text-sm sm:text-base text-zinc-300 max-w-md leading-relaxed mb-4">
                  {service.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {service.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-white/20 bg-black/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesGrid;
