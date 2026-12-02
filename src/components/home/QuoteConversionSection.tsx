'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { WHATSAPP_DETAILS } from '@/lib/constants';
import {
  DESIGN_PREVIEW_FORM_NOTICE,
  IS_CLIENT_DESIGN_PREVIEW,
} from '@/lib/previewClient';

export const QuoteConversionSection: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [projectLocation, setProjectLocation] = useState('');
  const [serviceRequired, setServiceRequired] = useState('Interior Precision Painting');
  const [propertyType, setPropertyType] = useState('Residential Villa / Home');
  const [preferredContact, setPreferredContact] = useState<'phone' | 'email' | 'whatsapp'>('phone');
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const idempotencyKeyRef = useRef<string>('');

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

    setStatus('submitting');
    setMessage('');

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
          preferredContact,
          description: description.trim() || `${serviceRequired} enquiry for ${projectLocation.trim()}.`,
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.error || 'Unable to submit quote request.');
      }
      setStatus('success');
      setMessage('Thank you. Our Adelaide team will be in touch within one business day.');
      idempotencyKeyRef.current = '';
      setFullName('');
      setPhone('');
      setEmail('');
      setProjectLocation('');
      setDescription('');
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Unable to submit quote request.');
    }
  };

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
                  Get a Quote
                </span>
              </div>
              <h2 className="font-display uppercase text-3xl sm:text-4xl lg:text-5xl leading-[0.94] tracking-[-0.02em] mb-4">
                <span className="block text-[#20211F] dark:text-white">Let&apos;s Paint</span>
                <span className="block text-outline">Something Great</span>
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#67645F] dark:text-zinc-400 leading-relaxed">
                Tell us about your project and we will come back within one
                business day with a free, no-pressure measure and written quote.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-black/10 dark:border-white/10 font-mono text-xs text-[#20211F]/85 dark:text-zinc-300">
              <a
                href={`tel:${WHATSAPP_DETAILS.internationalRaw}`}
                className="block hover:text-[#CC0000] dark:hover:text-white transition-colors"
              >
                Phone: {WHATSAPP_DETAILS.displayNumber}
              </a>
              <a
                href={WHATSAPP_DETAILS.chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-[#CC0000] dark:hover:text-white transition-colors"
              >
                WhatsApp: {WHATSAPP_DETAILS.internationalDisplay}
              </a>
              <p className="text-[#67645F] dark:text-zinc-500">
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
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#141414] p-6 sm:p-8 space-y-5 shadow-sm dark:shadow-none"
            >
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
                    Suburb *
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
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                  Service *
                </label>
                <select
                  value={serviceRequired}
                  onChange={(e) => setServiceRequired(e.target.value)}
                  className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000]"
                >
                  <option value="Interior Precision Painting">Interior Painting</option>
                  <option value="Exterior Cladding & Facade Protection">Exterior Painting</option>
                  <option value="Cabinet Refinishing & Spraying">Cabinetry &amp; Trim</option>
                  <option value="Commercial & Heritage Painting">Heritage &amp; Commercial</option>
                </select>
              </div>

              {/* Progressive disclosure for Property Type & Preferred Contact */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowMoreOptions((prev) => !prev)}
                  className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  {showMoreOptions
                    ? 'Hide property & contact options'
                    : '+ Property type & contact preference'}
                </button>

                {showMoreOptions && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 pt-3 border-t border-white/10">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2">
                        Property Type
                      </label>
                      <select
                        value={propertyType}
                        onChange={(e) => setPropertyType(e.target.value)}
                        className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000] transition-colors"
                      >
                        <option value="Residential Villa / Home">Residential Villa / Home</option>
                        <option value="Heritage / Character Property">Heritage / Character Property</option>
                        <option value="New Architectural Build">New Architectural Build</option>
                        <option value="Commercial / Hospitality">Commercial / Hospitality</option>
                      </select>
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
                        className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white focus:outline-none focus:border-[#CC0000] transition-colors"
                      >
                        <option value="phone">Phone Call</option>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="email">Email</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#67645F] dark:text-zinc-400 mb-2">
                  Project Details
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell us about the rooms, exterior surfaces, or timeframe..."
                  className="w-full bg-[#FAF8F4] dark:bg-[#0A0A0A] border border-black/15 dark:border-white/15 px-3.5 py-2.5 text-sm text-[#20211F] dark:text-white placeholder:text-[#9A968E] dark:placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000] transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] py-3.5 font-mono text-xs uppercase tracking-[0.2em] transition-all duration-200 cursor-pointer disabled:opacity-60 active:scale-[0.99]"
              >
                {status === 'submitting' ? 'Sending Request...' : 'Request My Free Quote \u2197'}
              </button>

              {message && (
                <p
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
          </div>
        </div>
      </div>
    </section>
  );
};

export default QuoteConversionSection;
