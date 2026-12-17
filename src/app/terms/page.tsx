import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY_INFO } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms governing website use, painting quotations, colour previews, and service engagements with Strovyn Painting Co. in South Australia.',
  alternates: {
    canonical: '/terms',
  },
};

export default function TermsOfServicePage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#F43125] mb-3">
        Legal &amp; Engagement Terms // Subject to Client Approval
      </p>
      <h1 className="font-display text-4xl sm:text-5xl tracking-tight text-[#20211F] dark:text-[#F5F3EF] mb-6">
        Terms of Service
      </h1>
      <p className="text-sm text-[#67645F] dark:text-zinc-400 mb-10 leading-relaxed">
        These terms govern your use of the {COMPANY_INFO.name} (ABN {COMPANY_INFO.abn}) website
        and online enquiry tools in Adelaide, South Australia.
      </p>

      <div className="space-y-8 text-sm sm:text-base text-[#20211F]/90 dark:text-zinc-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#20211F] dark:text-white">
            1. Quotations &amp; Scope Confirmation
          </h2>
          <p>
            Online quotation submissions, AI assistant responses, and indicative timelines are
            preliminary only. All painting scopes, surface preparation specifications, paint
            systems, pricing, and completion schedules are confirmed in writing following an on-site
            inspection.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#20211F] dark:text-white">
            2. Wall Colour Visualiser &amp; Digital Previews
          </h2>
          <p>
            Digital colour swatches and room visualisations are indicative representations only.
            Screen calibration, ambient lighting, substrate texture, and sheen levels affect real
            paint appearance; physical sample pots are recommended prior to final colour sign-off.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#20211F] dark:text-white">
            3. Acceptable Use &amp; File Uploads
          </h2>
          <p>
            You must only upload photos, documents, or resumes that you are authorised to share, and
            must not submit unlawful, malicious, or automated spam payloads. Submissions are subject
            to validation, rate limiting, and security checks.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#20211F] dark:text-white">
            4. Governing Law
          </h2>
          <p>
            These terms are governed by the laws of South Australia, Australia. For questions,
            contact{' '}
            <a
              href={`mailto:${COMPANY_INFO.contact.email}`}
              className="text-[#CC0000] dark:text-[#F43125] underline"
            >
              {COMPANY_INFO.contact.email}
            </a>{' '}
            or visit our{' '}
            <Link href="/contact" className="text-[#CC0000] dark:text-[#F43125] underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
