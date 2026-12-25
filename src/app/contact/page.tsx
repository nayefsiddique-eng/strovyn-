'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { PageHero } from '@/components/layout/PageHero';
import { COMPANY_INFO, WHATSAPP_DETAILS } from '@/lib/constants';
import { trackStrovynEvent } from '@/lib/analytics';
import {
  DESIGN_PREVIEW_FORM_NOTICE,
  IS_CLIENT_DESIGN_PREVIEW,
} from '@/lib/previewClient';

const INITIAL_FORM_STATE = {
  fullName: '',
  email: '',
  phone: '',
  projectLocation: '',
  serviceRequired: 'Interior Residential Painting',
  propertyType: 'Residential Villa / Home',
  preferredContact: 'email',
  description: '',
  attachmentUrl: '',
  attachmentToken: '',
};

const SERVICE_QUERY_MAP: Record<string, { service: string; scopeNote?: string }> = {
  interior: { service: 'Interior Residential Painting' },
  exterior: { service: 'Exterior House & Facade Painting' },
  'roof-painting': { service: 'Roof Painting (Tile & Metal)' },
  'surface-restoration': {
    service: 'Interior Residential Painting',
    scopeNote: 'Requested focus: Interior Surface Preparation & Repainting',
  },
  commercial: { service: 'Commercial & Heritage Painting' },
};

function ContactFormContent() {
  const searchParams = useSearchParams();
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const [roofType, setRoofType] = useState('Concrete Tile');
  const [roofStoreys, setRoofStoreys] = useState('1');
  const [roofColour, setRoofColour] = useState('Monument');
  const idempotencyKeyRef = React.useRef<string>('');

  // Prefill query parameters safely without overwriting user-entered text
  useEffect(() => {
    const finishParam = searchParams.get('finish')?.trim();
    const hexParam = searchParams.get('hex')?.trim();
    const projectTitleParam = searchParams.get('projectTitle')?.trim();
    const nameParam = searchParams.get('name')?.trim();
    const emailParam = searchParams.get('email')?.trim();
    const phoneParam = searchParams.get('phone')?.trim();
    const serviceParam = searchParams.get('service')?.trim();
    const locationParam = searchParams.get('location')?.trim();
    const propertyParam = searchParams.get('propertyType')?.trim();
    const scopeParam = searchParams.get('scope')?.trim();

    if (
      !finishParam &&
      !projectTitleParam &&
      !nameParam &&
      !emailParam &&
      !phoneParam &&
      !serviceParam &&
      !locationParam &&
      !propertyParam &&
      !scopeParam
    ) {
      return;
    }

    setFormState((prev) => {
      const next = { ...prev };
      if (nameParam && !prev.fullName) next.fullName = nameParam;
      if (emailParam && !prev.email) next.email = emailParam;
      if (phoneParam && !prev.phone) next.phone = phoneParam;
      if (locationParam && !prev.projectLocation) next.projectLocation = locationParam;
      if (propertyParam) next.propertyType = propertyParam;

      let scopeNote: string | undefined;
      if (serviceParam) {
        const mapped = SERVICE_QUERY_MAP[serviceParam];
        if (mapped) {
          next.serviceRequired = mapped.service;
          scopeNote = mapped.scopeNote;
        } else {
          next.serviceRequired = serviceParam;
        }
      }

      const prefillLines: string[] = [];
      if (projectTitleParam) {
        const projLine = `Requesting a similar finish to project: ${projectTitleParam}`;
        if (!prev.description.includes(projectTitleParam)) {
          prefillLines.push(projLine);
        }
      }
      if (finishParam) {
        const hexSuffix = hexParam ? ` (${hexParam})` : '';
        const finishLine = `Enquiry regarding finish: ${finishParam}${hexSuffix}`;
        if (!prev.description.includes(finishParam)) {
          prefillLines.push(finishLine);
        }
      }
      if (scopeNote && !prev.description.includes(scopeNote)) {
        prefillLines.push(scopeNote);
      }
      if (scopeParam && !prev.description.includes(scopeParam)) {
        prefillLines.push(scopeParam);
      }

      if (prefillLines.length > 0) {
        const prefix = prefillLines.join('\n');
        next.description = prev.description ? `${prefix}\n\n${prev.description}` : prefix;
      }

      return next;
    });
  }, [searchParams]);

  const [uploading, setUploading] = useState(false);
  const [attachmentName, setAttachmentName] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || uploading) return;
    setErrorMsg('');

    if (formState.fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (formState.phone.trim().length < 6) {
      setErrorMsg('Please enter a valid contact phone number.');
      return;
    }
    if (formState.description.trim().length < 10) {
      setErrorMsg('Please provide a brief project scope description (at least 10 characters).');
      return;
    }

    if (IS_CLIENT_DESIGN_PREVIEW) {
      setErrorMsg(DESIGN_PREVIEW_FORM_NOTICE);
      return;
    }

    setLoading(true);
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    try {
      const leadSource = searchParams.get('project') || searchParams.get('projectTitle')
        ? 'project_case_study'
        : searchParams.get('finish')
          ? 'visualiser'
          : 'contact_page';
      const isRoofService = formState.serviceRequired === 'Roof Painting (Tile & Metal)';
      const roofDetails = isRoofService
        ? `\nRoof Type: ${roofType} | Storeys: ${roofStoreys === '3' ? '3+ / Split-level' : `${roofStoreys} storey`} | Preferred Roof Colour: ${roofColour}`
        : '';
      const payload = {
        ...formState,
        ...(isRoofService ? { storeys: Number(roofStoreys) } : {}),
        description: `${formState.description.trim()}${roofDetails}`,
        leadSource,
        attachmentUrl: formState.attachmentUrl || undefined,
        attachmentToken: formState.attachmentToken || undefined,
      };
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit quotation request');
      }

      idempotencyKeyRef.current = '';
      trackStrovynEvent('generate_lead', { form_type: 'quote_request', service_required: formState.serviceRequired, property_type: formState.propertyType });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Submission error. Please verify fields.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-ivory text-charcoal">
      <PageHero
        eyebrow="Specification & Consultation"
        title="Request a Quotation & Site Assessment"
        description="Initiate a dialogue regarding your painting project, colour schedule, or surface restoration requirements."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
      />

      {/* Main Grid: Info + Form */}
      <section className="py-20 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Coordinates */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="font-sans text-xs uppercase tracking-[0.2em] text-bronze font-medium block mb-3">
                DIRECT ENQUIRIES &amp; ADELAIDE CONSULTATION
              </span>
              <h2 className="type-section-title text-3xl text-charcoal mb-4">
                Studio Contact &amp; On-Site Consults
              </h2>
              <p className="font-sans text-sm text-charcoal/75 leading-relaxed">
                Strovyn Painting Co. offers free on-site consultations across metro Adelaide — servicing from Glenelg to the Adelaide Hills, and Gawler to McLaren Vale.
              </p>
            </div>

            <div className="p-6 bg-white border border-warm-grey/40 space-y-6 text-sm">
              <div>
                <span className="font-mono text-xs uppercase text-bronze tracking-wider block mb-1">
                  DIRECT CONTACT
                </span>
                <p className="font-sans text-charcoal/70 text-sm">Use WhatsApp below for fastest response.</p>
              </div>

              <div className="pt-4 border-t border-warm-grey/20">
                <span className="font-mono text-xs uppercase text-bronze tracking-wider block mb-1">
                  CONFIRMED WHATSAPP &amp; PHONE
                </span>
                <a
                  href={`${WHATSAPP_DETAILS.chatUrl}?text=${WHATSAPP_DETAILS.defaultEnquiryMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300 flex items-center gap-2"
                >
                  <span>{WHATSAPP_DETAILS.displayNumber}</span>
                  <span className="text-xs font-sans font-normal text-warm-grey-dark">(Click to chat)</span>
                </a>
                <a
                  href={`tel:${WHATSAPP_DETAILS.internationalRaw}`}
                  className="font-mono text-xs text-charcoal/80 hover:text-bronze block mt-1"
                >
                  Call {WHATSAPP_DETAILS.internationalDisplay}
                </a>
              </div>

              {COMPANY_INFO.contact.email && (
                <div className="pt-4 border-t border-warm-grey/20">
                  <span className="font-mono text-xs uppercase text-bronze tracking-wider block mb-1">
                    BUSINESS EMAIL
                  </span>
                  <a
                    href={`mailto:${COMPANY_INFO.contact.email}`}
                    className="font-mono text-sm text-charcoal hover:text-bronze transition-colors"
                  >
                    {COMPANY_INFO.contact.email}
                  </a>
                </div>
              )}

              <div className="pt-4 border-t border-warm-grey/20">
                <span className="font-mono text-xs uppercase text-bronze tracking-wider block mb-1">
                  LOCATION &amp; SERVICE REGION
                </span>
                <p className="font-sans text-charcoal/80">
                  Adelaide, South Australia<br />
                  <span className="text-xs text-warm-grey-dark">Serving Greater Adelaide Metropolitan</span>
                  {COMPANY_INFO.abn && (
                    <span className="block text-xs text-warm-grey-dark mt-1">ABN {COMPANY_INFO.abn}</span>
                  )}
                </p>
              </div>

              <div className="pt-4 border-t border-warm-grey/20 flex items-center gap-3">
                {COMPANY_INFO.socialMedia.facebook && (
                  <a
                    href={COMPANY_INFO.socialMedia.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Strovyn Painting Co. on Facebook"
                    className="inline-flex items-center gap-2 px-3 py-1.5 border border-warm-grey/40 text-xs font-mono uppercase tracking-wider text-charcoal hover:border-bronze hover:text-bronze transition-colors"
                  >
                    Facebook
                  </a>
                )}
                {COMPANY_INFO.socialMedia.instagram && (
                  <a
                    href={COMPANY_INFO.socialMedia.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Strovyn Painting Co. on Instagram"
                    className="inline-flex items-center gap-2 px-3 py-1.5 border border-warm-grey/40 text-xs font-mono uppercase tracking-wider text-charcoal hover:border-bronze hover:text-bronze transition-colors"
                  >
                    Instagram
                  </a>
                )}
              </div>
            </div>

            <div className="p-6 bg-charcoal text-white">
              <span className="font-mono text-xs uppercase text-bronze tracking-wider block mb-2">
                FREE ON-SITE CONSULTATION
              </span>
              <p className="font-sans text-xs sm:text-sm text-warm-grey leading-relaxed">
                We conduct comprehensive on-site substrate diagnostics across Adelaide before issuing fixed-price scope schedules. Zero guesswork.
              </p>
            </div>
          </div>

          {/* Right Column: Quote Form */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-warm-grey/40 p-8 sm:p-12">
              <span className="font-sans text-xs uppercase tracking-[0.2em] text-bronze font-medium block mb-2">
                PROJECT INTAKE
              </span>
              <h2 className="type-section-title text-3xl text-charcoal mb-6">
                Consultation &amp; Quotation Request
              </h2>

              {submitted ? (
                <div role="status" className="p-8 bg-ivory border border-bronze text-center space-y-4">
                  <span className="type-card-title text-2xl text-charcoal block">Quotation Request Logged</span>
                  <p className="font-sans text-sm text-charcoal/80 max-w-md mx-auto">
                    Your project details have been successfully recorded in our management queue. An estimating director will review your requirements and reach out via your preferred contact method.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={`${WHATSAPP_DETAILS.chatUrl}?text=${encodeURIComponent(
                        `Hello Strovyn Painting Co. I just submitted a quote enquiry for ${formState.serviceRequired} (${formState.propertyType}) in ${formState.projectLocation || 'Adelaide'}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs uppercase tracking-wider transition-colors"
                    >
                      Continue on WhatsApp
                    </a>
                    <Button
                      onClick={() => {
                        setSubmitted(false);
                        setAttachmentName('');
                        setFormState(INITIAL_FORM_STATE);
                      }}
                      variant="outline"
                      size="sm"
                    >
                      Submit Another Inquiry
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {IS_CLIENT_DESIGN_PREVIEW && (
                    <div
                      role="note"
                      className="p-3.5 bg-ivory-dark/60 dark:bg-[#222320] border border-warm-grey/40 dark:border-white/15 font-mono text-[11px] uppercase tracking-[0.14em] text-charcoal/80 dark:text-[#E5E2DC]"
                    >
                      {DESIGN_PREVIEW_FORM_NOTICE}
                    </div>
                  )}
                  {errorMsg && (
                    <div role="alert" className="p-4 bg-red-50 border border-red-300 text-xs text-red-800">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <Input
                      label="Full Name"
                      required
                      placeholder="Your full name"
                      value={formState.fullName}
                      onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <Input
                      label="Telephone"
                      type="tel"
                      required
                      placeholder="0400 000 000"
                      value={formState.phone}
                      onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    />
                    <Input
                      label="Adelaide Suburb / Location"
                      required
                      placeholder="e.g. North Adelaide, Norwood, Unley, Crafers"
                      value={formState.projectLocation}
                      onChange={(e) => setFormState({ ...formState, projectLocation: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <Select
                      label="Primary Service Required"
                      required
                      value={formState.serviceRequired}
                      onChange={(e) => setFormState({ ...formState, serviceRequired: e.target.value })}
                      options={[
                        { value: 'Interior Residential Painting', label: 'Interior Painting (Walls, Ceilings, Trim)' },
                        { value: 'Exterior House & Facade Painting', label: 'Exterior Painting & Weatherproofing' },
                        { value: 'Roof Painting (Tile & Metal)', label: 'Roof Painting (Tile, Metal & Colorbond)' },
                        { value: 'Surface Preparation & Repainting', label: 'Surface Preparation & Repainting' },
                        { value: 'Decorative & Specialty Finishes', label: 'Decorative & Specialty Finishes' },
                        { value: 'Commercial & Heritage Painting', label: 'Commercial & Heritage Restoration' },
                      ]}
                    />

                    <Select
                      label="Property Type"
                      required
                      value={formState.propertyType}
                      onChange={(e) => setFormState({ ...formState, propertyType: e.target.value })}
                      options={[
                        { value: 'Residential Villa / Home', label: 'Residential Home / Villa' },
                        { value: 'Heritage Property', label: 'Heritage Landmark / Period Cottage' },
                        { value: 'Commercial Space', label: 'Commercial Space / Hospitality' },
                      ]}
                    />
                  </div>

                  {formState.serviceRequired === 'Roof Painting (Tile & Metal)' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-ivory border border-warm-grey/40">
                      <Select
                        label="Roof Surface"
                        value={roofType}
                        onChange={(e) => setRoofType(e.target.value)}
                        options={[
                          { value: 'Concrete Tile', label: 'Concrete Tile' },
                          { value: 'Terracotta Tile', label: 'Terracotta Tile' },
                          { value: 'Corrugated / Metal (Colorbond)', label: 'Metal / Colorbond' },
                          { value: 'Not Sure', label: 'Not Sure' },
                        ]}
                      />
                      <Select
                        label="Storeys"
                        value={roofStoreys}
                        onChange={(e) => setRoofStoreys(e.target.value)}
                        options={[
                          { value: '1', label: 'Single Storey (1)' },
                          { value: '2', label: 'Two Storeys (2)' },
                          { value: '3', label: '3+ / Split-Level' },
                        ]}
                      />
                      <Select
                        label="Roof Colour"
                        value={roofColour}
                        onChange={(e) => setRoofColour(e.target.value)}
                        options={[
                          { value: 'Monument', label: 'Monument' },
                          { value: 'Basalt', label: 'Basalt' },
                          { value: 'Woodland Grey', label: 'Woodland Grey' },
                          { value: 'Surfmist', label: 'Surfmist' },
                          { value: 'Shale Grey', label: 'Shale Grey' },
                          { value: 'Manor Red', label: 'Manor Red' },
                          { value: 'Jasper', label: 'Jasper' },
                          { value: 'Night Sky', label: 'Night Sky' },
                          { value: 'Undecided / Advice Wanted', label: 'Undecided / Advice Wanted' },
                        ]}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <span className="font-sans text-xs uppercase tracking-wider text-warm-grey-dark block">
                      Preferred Contact Method
                    </span>
                    <div className="flex gap-4">
                      {['email', 'phone', 'whatsapp'].map((method) => (
                        <label key={method} className="flex items-center gap-2 cursor-pointer text-xs font-sans uppercase">
                          <input
                            type="radio"
                            name="preferredContact"
                            value={method}
                            checked={formState.preferredContact === method}
                            onChange={(e) => setFormState({ ...formState, preferredContact: e.target.value })}
                            className="accent-bronze"
                          />
                          <span>{method}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <Textarea
                    label="Project Scope & Painting Specifications"
                    required
                    rows={5}
                    placeholder="Provide details on ceiling heights, raking light exposures, square meterage, schedule milestones..."
                    value={formState.description}
                    onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  />

                  {/* Architectural Plan / PDF Attachment */}
                  <div className="p-4 bg-ivory border border-warm-grey/30 space-y-2">
                    <label
                      htmlFor="quote-attachment-input"
                      className="font-sans text-xs uppercase tracking-wider text-charcoal font-medium block"
                    >
                      Floor Plans or Reference Photos (Optional)
                    </label>
                    <p className="text-[11px] text-warm-grey-dark">
                      Upload PDF plans, DWG exports, or finish schedule documents (Max 15MB).
                    </p>
                    <input
                      id="quote-attachment-input"
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (IS_CLIENT_DESIGN_PREVIEW) {
                          setErrorMsg(DESIGN_PREVIEW_FORM_NOTICE);
                          return;
                        }
                        setUploading(true);
                        setErrorMsg('');
                        const fd = new FormData();
                        fd.append('file', file);
                        fd.append('category', 'documents');
                        try {
                          const upRes = await fetch('/api/upload', {
                            method: 'POST',
                            body: fd,
                          });
                          const upData = await upRes.json();
                          if (upRes.ok && upData.success && typeof upData.fileReference === 'string' && upData.fileReference.length > 0) {
                            setFormState((prev) => ({
                              ...prev,
                              attachmentUrl: upData.fileReference,
                              attachmentToken: typeof upData.uploadToken === 'string' ? upData.uploadToken : '',
                            }));
                            setAttachmentName(upData.fileName || file.name);
                          } else {
                            setFormState((prev) => ({ ...prev, attachmentUrl: '', attachmentToken: '' }));
                            setAttachmentName('');
                            setErrorMsg(upData.error || 'Failed to upload plan file');
                          }
                        } catch {
                          setErrorMsg('Network error uploading document.');
                        } finally {
                          setUploading(false);
                        }
                      }}
                      className="w-full max-w-full min-w-0 text-xs file:mr-3 file:py-1.5 file:px-3 file:border-0 file:bg-[#161413] file:text-white dark:file:bg-[#2F2D27] dark:file:text-[#F5F3EF] file:text-xs file:font-sans file:cursor-pointer"
                    />
                    {uploading && <span className="text-xs text-bronze animate-pulse block">Uploading document...</span>}
                    {attachmentName && (
                      <span className="text-xs text-emerald-700 block font-medium">
                        ✓ Attached: {attachmentName}
                      </span>
                    )}
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading || uploading}
                    className="w-full text-center"
                  >
                    Submit Formal Quotation Request
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <main className="w-full min-h-screen bg-ivory text-charcoal flex items-center justify-center py-40">
          <div className="font-mono text-xs text-warm-grey-dark uppercase tracking-widest animate-pulse">
            Loading Specification Portal...
          </div>
        </main>
      }
    >
      <ContactFormContent />
    </Suspense>
  );
}
