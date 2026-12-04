'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  specifications: string[];
  substrates: string;
  image: string;
  tag: string;
}

export const servicesData: ServiceItem[] = [
  {
    id: 'interior',
    number: '01',
    title: 'Interior Residential & Architectural Painting',
    slug: 'interior-architectural-painting',
    shortDescription:
      'Smooth walls, crisp cut lines, and refined matte or satin finishes across Adelaide homes.',
    fullDescription:
      'Complete interior painting for living spaces, ceilings, walls, doors, and trim. We take extra care with surface preparation, dust-controlled sanding, and clean edges so every room looks sharp in natural Adelaide daylight.',
    specifications: [
      'Thorough Surface Preparation & Skim Filling',
      'Low-VOC Washable Matte & Satin Wall Paints',
      'Crisp Cut Lines Along Ceilings & Shadow Gaps',
      'Clean Drop-Sheet Protection & Dust Extraction',
    ],
    substrates: 'Plasterboard, hardwall plaster, timber trim, feature walls',
    image: '/images/painting/painter-interior-roller.jpg',
    tag: 'Adelaide Interiors',
  },
  {
    id: 'exterior',
    number: '02',
    title: 'Exterior House & Facade Painting',
    slug: 'exterior-facade-restoration',
    shortDescription:
      'Weatherproof exterior house painting built for Adelaide heat, UV, and coastal air.',
    fullDescription:
      'Durable exterior painting and render restoration for modern and character Adelaide homes. We wash, repair hairline cracks, prime weathered surfaces properly, and apply UV-resistant coatings built to last.',
    specifications: [
      'High-Pressure Washing & Surface Prep',
      'Flexible Crack Filling & Masonry Priming',
      'UV & Weather-Resistant Exterior Finishes',
      'Timber Fascia, Eaves, & Window Frame Coatings',
    ],
    substrates: 'Rendered masonry, brick, weatherboard, timber eaves & fascia',
    image: '/images/painting/exterior-adelaide-painting.jpg',
    tag: 'Adelaide Exteriors',
  },
  {
    id: 'millwork',
    number: '03',
    title: 'Cabinetry, Doors & Timber Trim',
    slug: 'fine-cabinetry-millwork',
    shortDescription:
      'Smooth, hard-wearing enamel and spray finishes for kitchens, wardrobes, and doors.',
    fullDescription:
      'Fine brush, roller, and spray finishes for kitchen cabinetry, built-in joinery, doors, skirtings, and window architraves. Properly sanded and primed between coats for a smooth, durable finish.',
    specifications: [
      'Hard-Wearing Waterborne & 2K Enamel Systems',
      'Fine Spray & Hand-Cut Trim Precision',
      'Flat, Satin, & Semi-Gloss Sheen Options',
      'Full Hardware Masking & Clean Work Zones',
    ],
    substrates: 'Kitchen cabinetry, MDF, solid timber doors, skirtings, architraves',
    image: '/images/painting/brushwork-trim-craftsmanship.jpg',
    tag: 'Doors & Joinery',
  },
  {
    id: 'plasters',
    number: '04',
    title: 'Feature Walls & Artisanal Finishes',
    slug: 'artisanal-plasters-lime-washes',
    shortDescription:
      'Hand-trowelled Venetian plaster, lime wash, and soft mineral wall textures.',
    fullDescription:
      'Bespoke lime wash and Venetian plaster feature walls that add warmth, subtle movement, and natural depth to dining rooms, entryways, and living spaces.',
    specifications: [
      'Authentic Lime Wash & Venetian Plaster',
      'Soft Matte Mineral & Marmorino Finishes',
      'Custom Colour Matching & Sample Boards',
      'Protective Natural Wax Sealing Where Needed',
    ],
    substrates: 'Prepared masonry, smooth plasterboard, cement render',
    image: '/images/architectural-paint-swatch.jpg',
    tag: 'Feature Finishes',
  },
  {
    id: 'heritage',
    number: '05',
    title: 'Heritage & Character Home Painting',
    slug: 'historic-heritage-conservation',
    shortDescription:
      'Careful restoration and repainting for Adelaide villas, bungalows, and heritage homes.',
    fullDescription:
      'Respectful preparation and painting for Adelaide sandstone villas, bluestone cottages, and character bungalows. We repair ornate cornices, strip failing paint safely, and match heritage colour schemes.',
    specifications: [
      'Gentle Preparation & Safe Old-Paint Removal',
      'Ornate Cornice, Ceiling Rose & Plaster Repair',
      'Breathable Heritage Exterior & Interior Systems',
      'Authentic Period Colour Palette Guidance',
    ],
    substrates: 'Lath and plaster, heritage render, timber fretwork, wrought iron',
    image: '/images/painting/heritage-plaster-prep.jpg',
    tag: 'Adelaide Heritage',
  },
  {
    id: 'commercial',
    number: '06',
    title: 'Commercial & Boutique Fit-Outs',
    slug: 'commercial-hospitality-finishes',
    shortDescription:
      'Clean, reliable painting for Adelaide offices, retail stores, clinics, and hospitality.',
    fullDescription:
      'Scheduled commercial painting delivered cleanly and on time with minimal disruption to staff or customers. Tough, low-odour, washable coatings suited to high-traffic Adelaide spaces.',
    specifications: [
      'Scuff-Resistant Washable Wall Coatings',
      'Low-Odour, Low-VOC Paints for Occupied Spaces',
      'Flexible After-Hours & Weekend Scheduling',
      'Clear Scope, Daily Clean-Up & On-Time Handover',
    ],
    substrates: 'Commercial drywall, retail fit-outs, timber trim, feature ceilings',
    image: '/images/architectural-pavilion.jpg',
    tag: 'Adelaide Commercial',
  },
];

export interface ServicesShowcaseProps {
  className?: string;
}

export const ServicesShowcase: React.FC<ServicesShowcaseProps> = ({ className }) => {
  const [activeServiceId, setActiveServiceId] = useState<string>(servicesData[0].id);

  const activeService =
    servicesData.find((service) => service.id === activeServiceId) || servicesData[0];

  return (
    <section
      id="services"
      aria-label="Services & Disciplines"
      className={cn(
        'relative w-full bg-ivory text-charcoal border-b border-warm-grey/30 py-20 md:py-28 lg:py-36',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: [0.25, 1, 0.5, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between border-b border-warm-grey/30 pb-6 mb-12 md:mb-16 gap-6"
        >
          <div>
            <span className="font-sans text-xs sm:text-sm uppercase tracking-[0.2em] text-bronze font-medium block mb-3">
              [ 02 / DISCIPLINES &amp; EXPERTISE ]
            </span>
            <h2 className="type-section-title text-3xl sm:text-4xl md:text-5xl text-charcoal max-w-2xl">
              Disciplined execution across specialized architectural coatings.
            </h2>
          </div>

          <div className="shrink-0">
            <Button
              variant="outline"
              size="md"
              href="/services"
              rightIcon={
                <svg
                  className="w-4 h-4 ml-1"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="square"
                  />
                </svg>
              }
            >
              View All Disciplines
            </Button>
          </div>
        </motion.div>

        {/* Interactive Services Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Interactive Service Rows */}
          <div className="lg:col-span-7 flex flex-col border-t border-warm-grey/30">
            {servicesData.map((service) => {
              const isActive = service.id === activeServiceId;
              return (
                <div
                  key={service.id}
                  onMouseEnter={() => setActiveServiceId(service.id)}
                  onClick={() => setActiveServiceId(service.id)}
                  className={cn(
                    'group relative border-b border-warm-grey/30 transition-all duration-300 cursor-pointer',
                    isActive ? 'bg-white/80 pl-6 sm:pl-8' : 'hover:bg-white/40 pl-3 sm:pl-4'
                  )}
                >
                  {/* Active Indicator Bar */}
                  {isActive && (
                    <motion.div
                      layoutId="activeServiceIndicator"
                      className="absolute left-0 top-0 bottom-0 w-1 bg-bronze"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}

                  <div className="py-6 sm:py-7 pr-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-baseline gap-4 sm:gap-6">
                        <span
                          className={cn(
                            'font-mono text-xs sm:text-sm transition-colors duration-200',
                            isActive ? 'text-bronze font-semibold' : 'text-warm-grey-dark'
                          )}
                        >
                          {service.number}
                        </span>
                        <h3
                          className={cn(
                            'type-card-title text-xl sm:text-2xl transition-colors duration-200',
                            isActive ? 'text-charcoal' : 'text-charcoal-muted group-hover:text-charcoal'
                          )}
                        >
                          {service.title}
                        </h3>
                      </div>

                      <Badge
                        variant={isActive ? 'bronze' : 'default'}
                        size="sm"
                        className="hidden sm:inline-flex shrink-0"
                      >
                        {service.tag}
                      </Badge>
                    </div>

                    <p className="text-sm text-charcoal-muted font-sans pl-8 sm:pl-10 pr-6 leading-relaxed">
                      {service.shortDescription}
                    </p>

                    <div className="pl-8 sm:pl-10 pt-1 flex items-center gap-4">
                      <Link
                        href={`/services/${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-sans uppercase tracking-[0.14em] font-medium text-bronze hover:text-bronze-hover transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>Explore Specifications</span>
                        <svg
                          className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                        >
                          <path
                            d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="square"
                          />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Dynamic Architectural Preview Panel */}
          <div className="lg:col-span-5 sticky top-28 hidden lg:block">
            <div className="border border-warm-grey/40 bg-white p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-warm-grey/30 pb-3">
                <span className="font-mono text-[11px] text-bronze uppercase tracking-widest font-medium">
                  SPEC // {activeService.number}
                </span>
                <span className="font-mono text-[10px] text-warm-grey-dark uppercase tracking-wider">
                  ACTIVE PREVIEW
                </span>
              </div>

              {/* Architectural Image Preview */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal border border-warm-grey/30">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeService.id}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
                    className="relative w-full h-full"
                  >
                    <Image
                      src={activeService.image}
                      alt={`${activeService.title} by Strovyn Painting Co.`}
                      fill
                      sizes="(max-width: 1280px) 40vw, 480px"
                      className="object-cover object-center filter contrast-[1.04]"
                      priority={false}
                    />
                    {/* Subtle vignette border */}
                    <div className="absolute inset-0 border border-black/10 pointer-events-none" />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Architectural Breakdown */}
              <div className="space-y-4">
                <div>
                  <h4 className="type-card-title text-2xl text-charcoal mb-2">
                    {activeService.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed font-sans">
                    {activeService.fullDescription}
                  </p>
                </div>

                <div className="border-t border-warm-grey/30 pt-4 space-y-2">
                  <span className="block font-sans text-[11px] uppercase tracking-wider text-charcoal font-semibold">
                    Technical Specifications:
                  </span>
                  <ul className="space-y-1.5">
                    {activeService.specifications.map((spec, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-charcoal-muted font-sans">
                        <span className="text-bronze font-mono mt-0.5">•</span>
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-warm-grey/30 pt-4 flex items-center justify-between">
                  <div className="text-[11px] font-sans text-warm-grey-dark">
                    <span className="font-medium text-charcoal block uppercase tracking-wider text-[10px]">
                      Substrates
                    </span>
                    <span>{activeService.substrates}</span>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    href={`/services/${activeService.slug}`}
                    className="shrink-0"
                  >
                    Details
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesShowcase;
