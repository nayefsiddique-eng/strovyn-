'use client';

import React, { useState } from 'react';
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
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (IS_CLIENT_DESIGN_PREVIEW) {
      setStatus('success');
      setMessage(DESIGN_PREVIEW_FORM_NOTICE);
      return;
    }

    setStatus('submitting');
    setMessage('');

    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          projectLocation,
          serviceRequired,
          propertyType: 'Residential Home',
          preferredContact: 'phone',
          description,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || 'Unable to submit quote request.');
      }
      setStatus('success');
      setMessage('Thank you. Our Adelaide team will be in touch within one business day.');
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
      className="w-full bg-[#0A0A0A] text-white py-20 sm:py-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-5 h-[2px] bg-[#CC0000]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">
                  Get a Quote
                </span>
              </div>
              <h2 className="font-display uppercase text-4xl sm:text-5xl lg:text-6xl leading-[0.92] tracking-[-0.02em] mb-4">
                <span className="block text-white">Let&apos;s Paint</span>
                <span className="block text-outline">Something Great</span>
              </h2>
              <p className="font-sans text-sm sm:text-base text-zinc-400 leading-relaxed">
                Tell us about your project and we will come back within one
                business day with a free, no-pressure measure and written quote.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/10 font-mono text-xs text-zinc-300">
              <a
                href={`tel:${WHATSAPP_DETAILS.internationalRaw}`}
                className="block hover:text-white transition-colors"
              >
                Phone: {WHATSAPP_DETAILS.displayNumber}
              </a>
              <a
                href={WHATSAPP_DETAILS.chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-white transition-colors"
              >
                WhatsApp: {WHATSAPP_DETAILS.internationalDisplay}
              </a>
              <p className="text-zinc-500">
                Serving Greater Adelaide &amp; South Australia
              </p>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-white/10 bg-[#141414] p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full bg-[#0A0A0A] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0400 000 000"
                    className="w-full bg-[#0A0A0A] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com.au"
                    className="w-full bg-[#0A0A0A] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2">
                    Suburb *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectLocation}
                    onChange={(e) => setProjectLocation(e.target.value)}
                    placeholder="e.g. Norwood, Unley, Glenelg"
                    className="w-full bg-[#0A0A0A] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2">
                  Service *
                </label>
                <select
                  value={serviceRequired}
                  onChange={(e) => setServiceRequired(e.target.value)}
                  className="w-full bg-[#0A0A0A] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#CC0000]"
                >
                  <option value="Interior Precision Painting">Interior Painting</option>
                  <option value="Exterior Cladding & Facade Protection">Exterior Painting</option>
                  <option value="Cabinet Refinishing & Spraying">Cabinetry &amp; Trim</option>
                  <option value="Commercial & Heritage Painting">Heritage &amp; Commercial</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2">
                  Project Details
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell us about the rooms, exterior surfaces, or timeframe..."
                  className="w-full bg-[#0A0A0A] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#CC0000]"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full rounded-full bg-[#CC0000] hover:bg-white text-white hover:text-[#0A0A0A] py-3.5 font-mono text-xs uppercase tracking-[0.2em] transition-colors cursor-pointer disabled:opacity-60"
              >
                {status === 'submitting' ? 'Sending Request...' : 'Request My Free Quote \u2197'}
              </button>

              {message && (
                <p
                  className={`text-xs font-mono ${
                    status === 'error' ? 'text-red-400' : 'text-zinc-300'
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
