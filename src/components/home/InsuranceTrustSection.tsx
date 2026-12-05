import React from 'react';
import { MessageCircle, ShieldCheck } from 'lucide-react';
import { WHATSAPP_DETAILS } from '@/lib/constants';

export interface InsuranceTrustSectionProps {
  /**
   * Must ONLY be true when verified public liability insurance evidence
   * exists in the Insurance Compliance CMS (never inferred from ABN alone).
   */
  isVerified?: boolean;
  statement?: string;
  className?: string;
}

const INSURANCE_WHATSAPP_MESSAGE =
  'Hello Strovyn Painting Co. I would like to enquire about your public liability insurance for an upcoming painting project.';

/**
 * Unpublished draft homepage trust section for Public Liability Insurance.
 * Remains hidden until verified insurance certificate/policy evidence is recorded.
 */
export const InsuranceTrustSection: React.FC<InsuranceTrustSectionProps> = ({
  isVerified = false,
  statement,
  className = '',
}) => {
  if (!isVerified) {
    return null;
  }

  const whatsappHref = `${WHATSAPP_DETAILS.chatUrl}?text=${encodeURIComponent(
    INSURANCE_WHATSAPP_MESSAGE
  )}`;

  return (
    <section
      aria-labelledby="public-liability-heading"
      className={`w-full py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-[#ECE8E1]/55 dark:bg-[#111111] border-b border-black/10 dark:border-white/10 transition-colors duration-200 ${className}`}
    >
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6 border border-black/10 dark:border-white/10 bg-[#F5F3EF] dark:bg-[#0A0A0A] p-6 sm:p-8">
        <div className="flex items-start gap-4 sm:gap-5">
          <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center border border-[#CC0000]/30 bg-[#CC0000]/10 text-[#CC0000] dark:text-[#F43125]">
            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="public-liability-heading"
              className="font-mono text-xs uppercase tracking-[0.2em] text-[#CC0000] dark:text-[#F43125] mb-1.5"
            >
              Public Liability Insured
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#20211F] dark:text-zinc-200 leading-relaxed max-w-2xl">
              {statement ||
                'STROVYN Painting Co. maintains public liability insurance for its painting operations, providing clients with additional peace of mind.'}
            </p>
            <p className="mt-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#67645F] dark:text-zinc-400">
              ABN: 50 847 246 528
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full md:w-auto rounded-full border border-black/20 dark:border-white/25 hover:border-[#CC0000] dark:hover:border-[#CC0000] hover:bg-[#CC0000] hover:text-white text-[#20211F] dark:text-white px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Enquire on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default InsuranceTrustSection;
