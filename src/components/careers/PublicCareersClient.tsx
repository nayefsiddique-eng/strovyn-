'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import type { PublicVacancyItem } from '@/lib/cms/publicCareers';
import {
  DESIGN_PREVIEW_FORM_NOTICE,
  IS_CLIENT_DESIGN_PREVIEW,
} from '@/lib/previewClient';

function formatDeadline(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-AU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function PublicCareersClient({
  vacancies,
  isLoading = false,
}: {
  vacancies: PublicVacancyItem[];
  isLoading?: boolean;
}) {
  const [formState, setFormState] = useState({
    jobOpeningId: vacancies[0]?.id ?? '',
    fullName: '',
    email: '',
    phone: '',
    position: vacancies[0]?.title ?? 'General Expression of Interest',
    yearsOfExperience: '5+',
    portfolioUrl: '',
    coverLetter: '',
    resumeUrl: '',
    resumeToken: '',
  });

  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeFileName, setResumeFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const idempotencyKeyRef = React.useRef<string>('');

  const handleSelectVacancy = (vacancy: PublicVacancyItem) => {
    setFormState((prev) => ({
      ...prev,
      jobOpeningId: vacancy.id,
      position: vacancy.title,
    }));
    const el = document.getElementById('application-form');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || uploadingResume) return;
    if (IS_CLIENT_DESIGN_PREVIEW) {
      setErrorMsg(DESIGN_PREVIEW_FORM_NOTICE);
      return;
    }
    setLoading(true);
    setErrorMsg('');

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    try {
      const payload = {
        ...formState,
        jobOpeningId: formState.jobOpeningId.trim() || undefined,
        portfolioUrl: formState.portfolioUrl.trim() || undefined,
        coverLetter: formState.coverLetter.trim() || undefined,
        resumeUrl: formState.resumeUrl.trim() || undefined,
        resumeToken: formState.resumeToken.trim() || undefined,
      };
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit application');
      }

      idempotencyKeyRef.current = '';
      setSubmitted(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Submission failed. Please try again.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-ivory text-charcoal">
      {/* Header */}
      <section className="relative pt-36 pb-16 md:pt-44 md:pb-24 border-b border-warm-grey/30 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block mb-4">
          The Guild of Master Finishers
        </span>
        <h1 className="type-page-title text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-charcoal max-w-4xl mb-8">
          Careers in Architectural Craftsmanship
        </h1>
        <p className="font-sans text-lg sm:text-xl text-charcoal/80 max-w-2xl leading-relaxed">
          We operate not as high-volume commodity painters, but as a disciplined finishing guild. We respect the trade, invest in surgical tooling, and reward uncompromising quality.
        </p>
      </section>

      {/* Openings Section */}
      <section className="py-20 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto border-b border-warm-grey/30">
        <div className="mb-12">
          <span className="font-sans text-xs uppercase tracking-[0.2em] text-bronze font-medium block mb-2">
            CURRENT POSITIONS
          </span>
          <h2 className="type-section-title text-3xl sm:text-4xl text-charcoal">
            Active Commissions &amp; Opportunities
          </h2>
        </div>

        {isLoading ? (
          <div className="p-8 sm:p-12 bg-white border border-warm-grey/40">
            <span className="font-mono text-xs uppercase tracking-widest text-warm-grey-dark block">
              Loading Active Commissions...
            </span>
          </div>
        ) : vacancies.length === 0 ? (
          <div
            data-testid="careers-empty-state"
            className="p-8 sm:p-12 bg-white border border-warm-grey/40 space-y-3"
          >
            <span className="font-mono text-xs uppercase tracking-widest text-bronze block">
              No Active Vacancy Commissions Open
            </span>
            <p className="font-sans text-sm sm:text-base text-charcoal/85 max-w-2xl leading-relaxed">
              There are currently no published vacancy openings accepting role-specific applications. Experienced architectural finishers and joinery sprayers are welcome to register a general expression of interest below for future studio commissions.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {vacancies.map((op) => {
              const formattedDeadline = formatDeadline(op.applicationDeadline);
              return (
                <div
                  key={op.id}
                  data-testid={`vacancy-card-${op.slug}`}
                  className="p-6 sm:p-8 bg-white border border-warm-grey/40 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-8 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs bg-bronze text-white px-2.5 py-0.5 uppercase tracking-wider">
                        {op.employmentType}
                      </span>
                      <span className="font-mono text-xs border border-warm-grey/50 bg-ivory text-charcoal px-2.5 py-0.5 uppercase tracking-wider">
                        {op.department}
                      </span>
                      <span className="font-sans text-xs text-warm-grey-dark">
                        {op.location}
                      </span>
                      {formattedDeadline && (
                        <span className="font-mono text-[11px] text-warm-grey-dark">
                          Apply by {formattedDeadline}
                        </span>
                      )}
                    </div>
                    <h3 className="type-card-title text-2xl text-charcoal">
                      {op.title}
                    </h3>
                    <p className="font-sans text-sm text-charcoal/80 leading-relaxed">
                      {op.description}
                    </p>
                    {op.requirements.length > 0 && (
                      <div className="pt-2">
                        <span className="font-sans text-xs uppercase text-warm-grey-dark block mb-1">
                          Key Prerequisites:
                        </span>
                        <ul className="text-xs text-charcoal/85 space-y-1">
                          {op.requirements.map((r, i) => (
                            <li key={i} className="flex items-center gap-2">
                              <span className="w-1 h-1 bg-bronze shrink-0" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-4 lg:text-right pt-4 lg:pt-0">
                    <button
                      type="button"
                      onClick={() => handleSelectVacancy(op)}
                      className="font-sans text-xs uppercase tracking-widest px-5 py-3 bg-charcoal text-white hover:bg-bronze transition-colors cursor-pointer"
                    >
                      Apply For Role &darr;
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Application Form */}
      <section
        id="application-form"
        className="py-20 px-6 sm:px-8 lg:px-12 max-w-4xl mx-auto"
      >
        <div className="bg-white border border-warm-grey/40 p-8 sm:p-12">
          <span className="font-sans text-xs uppercase tracking-[0.2em] text-bronze font-medium block mb-2">
            SUBMIT CREDENTIALS
          </span>
          <h2 className="type-section-title text-3xl sm:text-4xl text-charcoal mb-4">
            Application &amp; Expression of Interest
          </h2>
          <p className="font-sans text-sm text-charcoal/75 leading-relaxed mb-8">
            Tell us about your background, craftsmanship philosophy, and surface finishes experience.
          </p>

          {submitted ? (
            <div className="p-8 bg-ivory border border-bronze text-center space-y-3">
              <span className="type-card-title text-2xl text-charcoal block">
                Application Received
              </span>
              <p className="font-sans text-sm text-charcoal/80">
                Thank you for submitting your credentials. Our operations director will review your portfolio and get in touch within 2 business days.
              </p>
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
                <div
                  role="alert"
                  className="p-4 bg-red-50 border border-red-300 text-xs text-red-800"
                >
                  {errorMsg}
                </div>
              )}

              {vacancies.length > 0 && (
                <div>
                  <label
                    htmlFor="select-vacancy-opening"
                    className="block font-sans text-xs uppercase tracking-wider text-charcoal font-medium mb-2"
                  >
                    Active Vacancy Selection
                  </label>
                  <select
                    id="select-vacancy-opening"
                    value={formState.jobOpeningId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const matched = vacancies.find((v) => v.id === val);
                      setFormState((prev) => ({
                        ...prev,
                        jobOpeningId: val,
                        position: matched
                          ? matched.title
                          : 'General Expression of Interest',
                      }));
                    }}
                    className="w-full border border-warm-grey/60 bg-ivory px-4 py-3 text-sm text-charcoal"
                  >
                    {vacancies.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.title} ({v.employmentType} — {v.location})
                      </option>
                    ))}
                    <option value="">General Expression of Interest</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input
                  label="Full Name"
                  required
                  placeholder="Your full name"
                  value={formState.fullName}
                  onChange={(e) =>
                    setFormState({ ...formState, fullName: e.target.value })
                  }
                />
                <Input
                  label="Email Address"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState({ ...formState, email: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input
                  label="Telephone"
                  type="tel"
                  required
                  placeholder="+61 400 000 000"
                  value={formState.phone}
                  onChange={(e) =>
                    setFormState({ ...formState, phone: e.target.value })
                  }
                />
                <Input
                  label="Position of Interest"
                  required
                  value={formState.position}
                  onChange={(e) =>
                    setFormState({ ...formState, position: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input
                  label="Years of Experience"
                  placeholder="e.g. 7 years"
                  value={formState.yearsOfExperience}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      yearsOfExperience: e.target.value,
                    })
                  }
                />
                <Input
                  label="Portfolio / Instagram / Website Link"
                  placeholder="https://..."
                  value={formState.portfolioUrl}
                  onChange={(e) =>
                    setFormState({ ...formState, portfolioUrl: e.target.value })
                  }
                />
              </div>

              <Textarea
                label="Summary of Craftsmanship &amp; Equipment Knowledge"
                rows={4}
                placeholder="Mention spray setups, plaster experience, and notable projects..."
                value={formState.coverLetter}
                onChange={(e) =>
                  setFormState({ ...formState, coverLetter: e.target.value })
                }
              />

              {/* Resume / CV File Upload */}
              <div className="p-4 bg-ivory border border-warm-grey/30 space-y-2">
                <span className="font-sans text-xs uppercase tracking-wider text-charcoal font-medium block">
                  Attach Curriculum Vitae (CV) / Resume
                </span>
                <p className="text-[11px] text-warm-grey-dark">
                  Accepted formats: PDF, DOCX, DOC (Maximum 15MB).
                </p>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (IS_CLIENT_DESIGN_PREVIEW) {
                      setErrorMsg(DESIGN_PREVIEW_FORM_NOTICE);
                      return;
                    }
                    setUploadingResume(true);
                    setErrorMsg('');
                    const fd = new FormData();
                    fd.append('file', file);
                    fd.append('category', 'resumes');
                    try {
                      const upRes = await fetch('/api/upload', {
                        method: 'POST',
                        body: fd,
                      });
                      const upData = await upRes.json();
                      if (
                        upRes.ok &&
                        upData.success &&
                        typeof upData.fileReference === 'string' &&
                        upData.fileReference.length > 0
                      ) {
                        setFormState((prev) => ({
                          ...prev,
                          resumeUrl: upData.fileReference,
                          resumeToken:
                            typeof upData.uploadToken === 'string'
                              ? upData.uploadToken
                              : '',
                        }));
                        setResumeFileName(upData.fileName || file.name);
                      } else {
                        setFormState((prev) => ({
                          ...prev,
                          resumeUrl: '',
                          resumeToken: '',
                        }));
                        setResumeFileName('');
                        setErrorMsg(upData.error || 'Failed to upload CV file');
                      }
                    } catch {
                      setErrorMsg('Network error uploading resume.');
                    } finally {
                      setUploadingResume(false);
                    }
                  }}
                  className="text-xs file:mr-3 file:py-1.5 file:px-3 file:border-0 file:bg-charcoal file:text-white file:text-xs file:font-sans file:cursor-pointer"
                />
                {uploadingResume && (
                  <span className="text-xs text-bronze animate-pulse block">
                    Uploading resume...
                  </span>
                )}
                {resumeFileName && (
                  <span className="text-xs text-emerald-700 block font-medium">
                    ✓ Resume attached: {resumeFileName}
                  </span>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading || uploadingResume}
                className="w-full text-center"
              >
                Submit Application To Guild
              </Button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
