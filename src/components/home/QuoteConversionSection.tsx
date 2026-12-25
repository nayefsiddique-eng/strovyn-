'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, MessageCircle } from 'lucide-react';
import { WHATSAPP_DETAILS } from '@/lib/constants';
import {
  DESIGN_PREVIEW_FORM_NOTICE,
  IS_CLIENT_DESIGN_PREVIEW,
} from '@/lib/previewClient';

export const QuoteConversionSection: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [projectLocation, setProjectLocation] = useState('');
  const [serviceRequired, setServiceRequired] = useState('Interior Residential Painting');
  const [roofType, setRoofType] = useState<'Concrete Tile' | 'Terracotta Tile' | 'Corrugated / Metal (Colorbond)' | 'Not Sure'>('Concrete Tile');
  const [roofStoreys, setRoofStoreys] = useState<'1' | '2' | '3'>('1');
  const [roofColour, setRoofColour] = useState('Monument');
  const [propertyType, setPropertyType] = useState('Residential Villa / Home');
  const [preferredTimeframe, setPreferredTimeframe] = useState('Within 1 month');
  const [visitDate, setVisitDate] = useState('');
  const [visitWindow, setVisitWindow] = useState<'Morning (8am–12pm)' | 'Afternoon (12pm–4pm)' | 'Flexible'>('Flexible');
  const [preferredContact, setPreferredContact] = useState<'phone' | 'email' | 'whatsapp'>('phone');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{
    id: string;
    service: string;
    suburb: string;
    property: string;
    visitNote: string;
  } | null>(null);
  const idempotencyKeyRef = useRef<string>('');

  const handleNextStep = () => {
    setMessage('');
    if (status === 'error') setStatus('idle');
    if (step === 2 && projectLocation.trim().length < 2) {
      setStatus('error');
      setMessage('Please enter your suburb or location in Adelaide.');
      return;
    }
    setStep((s) => (s === 1 ? 2 : 3));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;

    if (IS_CLIENT_DESIGN_PREVIEW) {
      setStatus('success');
      setMessage(DESIGN_PREVIEW_FORM_NOTICE);
      return;
    }

    if (fullName.trim().length < 2) {
      setStatus('error');
      setMessage('Please enter your name (at least 2 characters).');
      return;
    }
    if (phone.trim().length < 6) {
      setStatus('error');
      setMessage('Please enter a valid contact phone number.');
      return;
    }
    if (projectLocation.trim().length < 2) {
      setStatus('error');
      setMessage('Please enter your suburb or location.');
      return;
    }

    setStatus('submitting');
    setMessage('');

    const visitSummary = visitDate
      ? `Site visit requested (subject to confirmation): ${visitDate} (${visitWindow})`
      : '';
    const isRoofService = serviceRequired === 'Roof Painting (Tile & Metal)';
    const roofScopeDetails = isRoofService
      ? [
          `Roof type: ${roofType}`,
          `Storeys: ${roofStoreys === '3' ? '3+ / Split-level' : `${roofStoreys} storey`}`,
          `Preferred roof colour: ${roofColour}`,
        ].join(' | ')
      : '';
    const fullDescriptionParts = [
      description.trim() || `${serviceRequired} enquiry for ${projectLocation.trim()}.`,
      roofScopeDetails,
      `Preferred timeframe: ${preferredTimeframe}`,
      visitSummary,
    ].filter(Boolean);

    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `quote-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          projectLocation: projectLocation.trim(),
          serviceRequired,
          propertyType,
          ...(isRoofService ? { storeys: Number(roofStoreys) } : {}),
          preferredContact,
          leadSource: 'homepage_smart_quote',
          siteVisitRequested: Boolean(visitDate),
          ...(visitDate ? { preferredVisitDate: visitDate } : {}),
          description: fullDescriptionParts.join('\n'),
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.error || 'Unable to submit quote request.');
      }

      const refId = String(data?.data?.id || idempotencyKeyRef.current).slice(0, 8).toUpperCase();
      setSubmittedRef({
        id: refId,
        service: serviceRequired,
        suburb: projectLocation.trim(),
        property: propertyType,
        visitNote: visitSummary,
      });
      setStatus('success');
      setMessage('Thank you. Our Adelaide team will be in touch within one business day.');
      idempotencyKeyRef.current = '';
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Unable to submit quote request.');
    }
  };

  const whatsappSummaryHref = submittedRef
    ? `${WHATSAPP_DETAILS.chatUrl}?text=${encodeURIComponent(
        [
          `Hello Strovyn Painting Co. (Ref #${submittedRef.id})`,
          `Service: ${submittedRef.service}`,
          `Property: ${submittedRef.property}`,
          `Suburb: ${submittedRef.suburb}`,
          submittedRef.visitNote ? submittedRef.visitNote : null,
        ]
          .filter(Boolean)
          .join('\n')
      )}`
    : WHATSAPP_DETAILS.chatUrl;

  return (
    <section
      id="quote"
      aria-label="Request a Free Quote"
      className="w-full bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white py-20 sm:py-28 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-400">
                  Smart Quote Builder
                </span>
              </div>
              <h2 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl leading-[0.94] tracking-[-0.02em] mb-4">
                <span className="block text-[#20211F] dark:text-white">Let&apos;s Paint</span>
                <span className="block text-outline">Something Great</span>
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 leading-relaxed">
                Tell us about your project in three quick steps. Final written quotations follow
                an on-site inspection or plan review.
              </p>
            </div>

            <div className="space-y-1 pt-4 border-t border-black/10 dark:border-white/10 font-mono text-xs text-[#20211F]/85 dark:text-zinc-300">
              <a
                href={`tel:${WHATSAPP_DETAILS.internationalRaw}`}
                className="flex items-center min-h-[44px] hover:text-[#CC0000] dark:hover:text-white transition-colors"
              >
                Phone: {WHATSAPP_DETAILS.displayNumber}
              </a>
              <a
                href={WHATSAPP_DETAILS.chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center min-h-[44px] hover:text-[#CC0000] dark:hover:text-white transition-colors"
              >
                WhatsApp: {WHATSAPP_DETAILS.internationalDisplay}
              </a>
              <p className="text-[#67645F] dark:text-zinc-400 py-1">
                Serving Greater Adelaide &amp; South Australia
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-[#CC0000] dark:text-[#F43125] hover:text-[#20211F] dark:hover:text-white pt-2 transition-colors"
              >
                <span>Need to attach plans or site photos? Full Quote Form &#8599;</span>
              </Link>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            {status === 'success' && submittedRef ? (
              <div
                role="status"
                className="rounded-xl border border-[#CC0000]/40 bg-[#FFFFFF] dark:bg-[#141414] p-6 sm:p-8 space-y-5 shadow-sm dark:shadow-none"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#CC0000] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#67645F] dark:text-zinc-400">
                      Enquiry Reference #{submittedRef.id}
                    </p>
                    <h3 className="font-display text-2xl uppercase text-[#20211F] dark:text-white mt-0.5">
                      Quote Request Received
                    </h3>
                    <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 mt-1">
                      {message}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={whatsappSummaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Continue on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('idle');
                      setSubmittedRef(null);
                      setStep(1);
                      setFullName('');
                      setPhone('');
                      setEmail('');
                      setProjectLocation('');
                      setDescription('');
                      setVisitDate('');
                    }}
                    className="rounded-full border border-black/20 dark:border-white/25 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#20211F] dark:text-white hover:border-[#CC0000] cursor-pointer"
                  >
                    New Quote Request
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#141414] p-6 sm:p-8 space-y-5 shadow-sm dark:shadow-none"
              >
                {/* Step Indicator */}
                <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CC0000] dark:text-[#F43125]">
                    Step {step} of 3 &mdash;{' '}
                    {step === 1
                      ? 'Service & Property'
                      : step === 2
                        ? 'Location, Scope & Site Visit'
                        : 'Your Contact Details'}
                  </span>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {[1, 2, 3].map((n) => (
                      <span
                        key={n}
                        className={`h-1.5 w-6 rounded-full transition-colors ${
                          step >= n ? 'bg-[#CC0000]' : 'bg-black/10 dark:bg-white/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {step === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="quote-step1-service" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                        Service Required
                      </label>
                      <select
                        id="quote-step1-service"
                        value={serviceRequired}
                        onChange={(e) => setServiceRequired(e.target.value)}
                        className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                      >
                        <option value="Interior Residential Painting">Interior Residential Painting</option>
                        <option value="Exterior House & Facade Painting">Exterior House &amp; Building Painting</option>
                        <option value="Roof Painting (Tile & Metal)">Roof Painting (Tile &amp; Metal)</option>
                        <option value="Surface Preparation & Repainting">Surface Preparation &amp; Repainting</option>
                        <option value="Commercial & Heritage Painting">Heritage &amp; Commercial Painting</option>
                      </select>
                    </div>
                    {serviceRequired === 'Roof Painting (Tile & Metal)' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/10 dark:border-white/10">
                        <div>
                          <label htmlFor="quote-step1-roof-type" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#67645F] dark:text-zinc-400 mb-1.5">
                            Roof Type
                          </label>
                          <select
                            id="quote-step1-roof-type"
                            value={roofType}
                            onChange={(e) =>
                              setRoofType(
                                e.target.value as 'Concrete Tile' | 'Terracotta Tile' | 'Corrugated / Metal (Colorbond)' | 'Not Sure'
                              )
                            }
                            className="w-full bg-white dark:bg-[#141414] border border-black/15 dark:border-white/15 px-2.5 py-2 text-xs text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                          >
                            <option value="Concrete Tile">Concrete Tile</option>
                            <option value="Terracotta Tile">Terracotta Tile</option>
                            <option value="Corrugated / Metal (Colorbond)">Metal / Colorbond</option>
                            <option value="Not Sure">Not Sure</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="quote-step1-roof-storeys" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#67645F] dark:text-zinc-400 mb-1.5">
                            Storeys
                          </label>
                          <select
                            id="quote-step1-roof-storeys"
                            value={roofStoreys}
                            onChange={(e) => setRoofStoreys(e.target.value as '1' | '2' | '3')}
                            className="w-full bg-white dark:bg-[#141414] border border-black/15 dark:border-white/15 px-2.5 py-2 text-xs text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                          >
                            <option value="1">Single Storey (1)</option>
                            <option value="2">Two Storeys (2)</option>
                            <option value="3">3+ / Split-Level</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="quote-step1-roof-colour" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#67645F] dark:text-zinc-400 mb-1.5">
                            Roof Colour
                          </label>
                          <select
                            id="quote-step1-roof-colour"
                            value={roofColour}
                            onChange={(e) => setRoofColour(e.target.value)}
                            className="w-full bg-white dark:bg-[#141414] border border-black/15 dark:border-white/15 px-2.5 py-2 text-xs text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                          >
                            <option value="Monument">Monument</option>
                            <option value="Basalt">Basalt</option>
                            <option value="Woodland Grey">Woodland Grey</option>
                            <option value="Surfmist">Surfmist</option>
                            <option value="Shale Grey">Shale Grey</option>
                            <option value="Manor Red">Manor Red</option>
                            <option value="Jasper">Jasper</option>
                            <option value="Night Sky">Night Sky</option>
                            <option value="Undecided / Advice Wanted">Undecided / Need Advice</option>
                          </select>
                        </div>
                      </div>
                    )}
                    <div>
                      <label htmlFor="quote-step1-property" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                        Property Type
                      </label>
                      <select
                        id="quote-step1-property"
                        value={propertyType}
                        onChange={(e) => setPropertyType(e.target.value)}
                        className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                      >
                        <option value="Residential Villa / Home">Residential Home / Villa</option>
                        <option value="Heritage / Character Property">Heritage / Character Property</option>
                        <option value="New Build / Renovation">New Build / Renovation</option>
                        <option value="Commercial / Hospitality">Commercial / Hospitality</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="quote-step1-timeframe" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                        Preferred Timeframe
                      </label>
                      <select
                        id="quote-step1-timeframe"
                        value={preferredTimeframe}
                        onChange={(e) => setPreferredTimeframe(e.target.value)}
                        className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                      >
                        <option value="As soon as possible">As soon as possible</option>
                        <option value="Within 1 month">Within 1 month</option>
                        <option value="1 to 3 months">1 to 3 months</option>
                        <option value="Planning / Flexible">Planning / Flexible</option>
                      </select>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                        Suburb / Location *
                      </label>
                      <input
                        type="text"
                        required
                        value={projectLocation}
                        onChange={(e) => setProjectLocation(e.target.value)}
                        placeholder="e.g. Norwood, Unley, Glenelg"
                        className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white placeholder:text-[#67645F] dark:placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                        Project Scope &amp; Notes
                      </label>
                      <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Rooms, exterior surfaces, or finishes you are considering..."
                        className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white placeholder:text-[#9A968E] dark:placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                      />
                    </div>

                    <div className="p-3.5 border border-black/10 dark:border-white/10 bg-[#FAF8F4] dark:bg-[#0A0A0A] space-y-3">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#67645F] dark:text-zinc-400">
                        <Calendar className="w-3.5 h-3.5 text-[#CC0000]" aria-hidden="true" />
                        <span>Optional Site Visit Request (Subject to confirmation)</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="date"
                          aria-label="Preferred site inspection date"
                          value={visitDate}
                          onChange={(e) => setVisitDate(e.target.value)}
                          className="w-full bg-white dark:bg-[#141414] border border-black/15 dark:border-white/15 px-3 py-2 text-xs text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                        />
                        <select
                          aria-label="Preferred site inspection time window"
                          value={visitWindow}
                          onChange={(e) =>
                            setVisitWindow(
                              e.target.value as 'Morning (8am–12pm)' | 'Afternoon (12pm–4pm)' | 'Flexible'
                            )
                          }
                          className="w-full bg-white dark:bg-[#141414] border border-black/15 dark:border-white/15 px-3 py-2 text-xs text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                        >
                          <option value="Flexible">Flexible Time Window</option>
                          <option value="Morning (8am–12pm)">Morning (8am–12pm)</option>
                          <option value="Afternoon (12pm–4pm)">Afternoon (12pm–4pm)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                          Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your name"
                          className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white placeholder:text-[#67645F] dark:placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                          Phone *
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0400 000 000"
                          className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white placeholder:text-[#67645F] dark:placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com.au"
                          className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white placeholder:text-[#67645F] dark:placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                          Preferred Contact
                        </label>
                        <select
                          value={preferredContact}
                          onChange={(e) =>
                            setPreferredContact(e.target.value as 'phone' | 'email' | 'whatsapp')
                          }
                          className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                        >
                          <option value="phone">Phone Call</option>
                          <option value="whatsapp">WhatsApp</option>
                          <option value="email">Email</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/20 dark:border-white/25 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#20211F] dark:text-white hover:border-[#CC0000] cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="inline-flex items-center gap-2 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-7 py-3 font-mono text-xs uppercase tracking-[0.18em] transition-all duration-200 cursor-pointer disabled:opacity-60"
                    >
                      {status === 'submitting' ? 'Sending Request...' : 'Request My Free Quote \u2197'}
                    </button>
                  )}
                </div>

                {message && (
                  <p
                    role={status === 'error' ? 'alert' : 'status'}
                    className={`text-xs font-mono ${
                      status === 'error'
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-[#20211F] dark:text-zinc-300'
                    }`}
                  >
                    {message}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default QuoteConversionSection;
