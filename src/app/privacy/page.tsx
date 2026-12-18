import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY_INFO } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Strovyn Painting Co. collects, stores, and protects enquiry, quotation, file upload, and recruitment information in Adelaide, South Australia.',
  alternates: {
    canonical: '/privacy',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#CC0000] dark:text-[#F43125] mb-3">
        Legal &amp; Data Handling // Subject to Client Approval
      </p>
      <h1 className="font-display text-4xl sm:text-5xl tracking-tight text-[#20211F] dark:text-[#F5F3EF] mb-6">
        Privacy Policy
      </h1>
      <p className="text-sm text-[#67645F] dark:text-zinc-400 mb-10 leading-relaxed">
        {COMPANY_INFO.name} (ABN {COMPANY_INFO.abn}, Adelaide, South Australia) respects your privacy
        and handles personal information in accordance with the Australian Privacy Principles under the{' '}
        <em>Privacy Act 1988</em> (Cth).
      </p>

      <div className="space-y-8 text-sm sm:text-base text-[#20211F]/90 dark:text-zinc-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#20211F] dark:text-white">
            1. Information We Collect
          </h2>
          <p>
            When you submit a quotation request, insurance verification enquiry, client feedback form,
            or career application, we collect the contact and project details you provide (such as
            your name, email address, phone number, suburb or property address, project scope, and
            any optional site photos or resume files you upload).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#20211F] dark:text-white">
            2. How We Use &amp; Store Your Information
          </h2>
          <p>
            Your enquiry details are used solely to assess your painting or recruitment request,
            arrange site inspections, prepare written quotations, and send transactional email
            acknowledgements. Application data is hosted on Supabase (with row-level security and
            private storage buckets for uploaded files) and delivered via managed cloud hosting and Resend.
            Unclaimed temporary uploads expire automatically after 2 hours.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#20211F] dark:text-white">
            3. STRO AI Assistant &amp; Wall Colour Visualiser
          </h2>
          <p>
            The STRO AI assistant provides general guidance on finishes, preparation, and bookings
            via Google Gemini without using your conversation for third-party advertising. The Wall
            Colour Visualiser processes room previews in your browser without uploading your room
            photos to our servers unless you separately attach them to a quote request.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#20211F] dark:text-white">
            4. Cookies &amp; Analytics
          </h2>
          <p>
            Essential authentication cookies are used only for authorised staff accessing the
            internal Staff Portal. When enabled on the live production domain, privacy-conscious
            Google Analytics 4 measurement (with IP anonymisation) may be used to understand public
            page traffic and enquiry conversions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#20211F] dark:text-white">
            5. Access, Correction &amp; Contact
          </h2>
          <p>
            You may request access to, correction of, or deletion of your enquiry records at any time
            by contacting us at{' '}
            <a
              href={`mailto:${COMPANY_INFO.contact.email}`}
              className="text-[#CC0000] dark:text-[#F43125] underline"
            >
              {COMPANY_INFO.contact.email}
            </a>{' '}
            or via our{' '}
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
