'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { trackStrovynEvent } from '@/lib/analytics';

export default function FeedbackPage() {
  const [formState, setFormState] = useState({
    customerName: '',
    email: '',
    projectReference: '',
    rating: 5,
    message: '',
    permissionToPublish: true,
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const idempotencyKeyRef = React.useRef<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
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
        email: formState.email.trim() || undefined,
        projectReference: formState.projectReference.trim() || undefined,
      };
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit feedback');
      }

      idempotencyKeyRef.current = '';
      trackStrovynEvent('feedback_submit', { rating: formState.rating });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Submission error. Please try again.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-[#F5F3EF] transition-colors duration-200">
      <section className="relative pt-36 pb-16 md:pt-44 md:pb-24 border-b border-black/10 dark:border-white/10 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#A70401] dark:text-[#F43125] block mb-4">
          Client Reflections
        </span>
        <h1 className="type-page-title text-4xl sm:text-5xl md:text-6xl text-[#20211F] dark:text-white max-w-4xl mb-6">
          Client Feedback &amp; Project Evaluation
        </h1>
        <p className="font-sans text-lg text-[#67645F] dark:text-zinc-300 max-w-2xl leading-relaxed">
          Your feedback helps our Adelaide painting team maintain clean job sites, reliable communication, and lasting finishes.
        </p>
      </section>

      <section className="py-20 px-6 sm:px-8 lg:px-12 max-w-3xl mx-auto">
        <div className="bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10 p-8 sm:p-12">
          {submitted ? (
            <div role="status" className="p-8 bg-[#F5F3EF] dark:bg-[#0A0A0A] border border-[#CC0000]/40 text-center space-y-4">
              <span className="type-card-title text-2xl text-[#20211F] dark:text-white block">Thank You For Your Evaluation</span>
              <p className="font-sans text-sm text-[#67645F] dark:text-zinc-300 max-w-md mx-auto">
                Your feedback has been received and securely stored. As part of our governance protocol, all testimonials are reviewed by management before publication.
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSubmitted(false);
                  setFormState({
                    customerName: '',
                    email: '',
                    projectReference: '',
                    rating: 5,
                    message: '',
                    permissionToPublish: true,
                  });
                }}
              >
                Submit Another Evaluation
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMsg && (
                <div role="alert" className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-700 text-xs text-red-800 dark:text-red-200">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input
                  label="Client Name"
                  required
                  placeholder="Your full name"
                  value={formState.customerName}
                  onChange={(e) => setFormState({ ...formState, customerName: e.target.value })}
                />
                <Input
                  label="Email (Optional)"
                  type="email"
                  placeholder="you@example.com"
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                />
              </div>

              <Input
                label="Project Reference / Suburb (Optional)"
                placeholder="e.g. Norwood Interior Repaint or Adelaide Residence"
                value={formState.projectReference}
                onChange={(e) => setFormState({ ...formState, projectReference: e.target.value })}
              />

              {/* Rating Selector */}
              <div>
                <span className="font-sans text-xs uppercase tracking-wider text-[#67645F] dark:text-zinc-400 block mb-2">
                  Overall Craftsmanship Rating *
                </span>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} out of 5 stars`}
                      aria-pressed={formState.rating === star}
                      onClick={() => setFormState({ ...formState, rating: star })}
                      className={`w-12 h-10 border font-mono text-sm transition-all cursor-pointer ${
                        formState.rating >= star
                          ? 'bg-[#CC0000] text-white border-[#CC0000]'
                          : 'bg-white dark:bg-[#0A0A0A] text-[#20211F]/70 dark:text-zinc-400 border-black/15 dark:border-white/15 hover:border-[#CC0000]'
                      }`}
                    >
                      {star} ★
                    </button>
                  ))}
                </div>
              </div>

              <Textarea
                label="Evaluation &amp; Feedback Message"
                required
                rows={5}
                placeholder="Describe the site cleanliness, surface finish quality, and trade coordination..."
                value={formState.message}
                onChange={(e) => setFormState({ ...formState, message: e.target.value })}
              />

              <label className="flex items-start gap-3 cursor-pointer text-xs font-sans text-[#67645F] dark:text-zinc-300 pt-2">
                <input
                  type="checkbox"
                  checked={formState.permissionToPublish}
                  onChange={(e) => setFormState({ ...formState, permissionToPublish: e.target.checked })}
                  className="mt-0.5 accent-[#CC0000]"
                />
                <span>
                  I grant permission for Strovyn Painting Co. to display this endorsement publicly following managerial review.
                </span>
              </label>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full text-center"
              >
                Submit Project Evaluation
              </Button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
