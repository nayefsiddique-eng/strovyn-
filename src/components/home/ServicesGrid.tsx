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
];

export const ServicesGrid: React.FC = () => {
  return (
    <section
      id="services"
      aria-label="Painting Services"
      className="w-full bg-[#0A0A0A] text-white py-20 sm:py-28 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">
                What We Do
              </span>
            </div>
            <h2 className="font-display uppercase text-4xl sm:text-6xl lg:text-7xl leading-[0.9] tracking-[-0.02em]">
              <span className="block text-white">Services Built</span>
              <span className="block text-[#CC0000]">On Craft</span>
            </h2>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-300 hover:text-white border-b border-white/20 hover:border-[#CC0000] pb-1.5 self-start md:self-end transition-colors"
          >
            <span>All 6 Painting Services</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {featuredServices.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className={`${service.span} group relative min-h-[340px] sm:min-h-[420px] rounded-xl overflow-hidden border border-white/10 bg-[#141414] flex flex-col justify-end p-6 sm:p-8`}
            >
              <Image
                src={service.image}
                alt={service.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />

              <span className="absolute top-6 right-6 font-mono text-sm text-white/70 group-hover:text-white transition-colors">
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
