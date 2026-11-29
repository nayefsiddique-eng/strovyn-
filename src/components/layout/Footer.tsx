"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { WHATSAPP_DETAILS } from "@/lib/constants";

export interface FooterProps {
  className?: string;
}

const servicesLinks = [
  { label: "Interior Architectural Painting", href: "/services/interior-architectural-painting" },
  { label: "Exterior Facade Restoration", href: "/services/exterior-facade-restoration" },
  { label: "Fine Cabinetry & Millwork", href: "/services/fine-cabinetry-millwork" },
  { label: "Artisanal Plasters & Lime", href: "/services/artisanal-plasters-lime-washes" },
  { label: "Historic & Heritage Conservation", href: "/services/historic-heritage-conservation" },
  { label: "Commercial & Hospitality", href: "/services/commercial-hospitality-finishes" },
  { label: "Wall Colour Visualiser", href: "/visualiser" },
];

const companyLinks = [
  { label: "About", href: "/about" },
  { label: "Public Liability", href: "/about#public-liability-insurance" },
  { label: "Projects", href: "/projects" },
  { label: "Insights", href: "/insights" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export const Footer: React.FC<FooterProps> = ({ className }) => {
  const currentYear = 2026;
  const [adelaideTime, setAdelaideTime] = useState<string>("");
  const [legalNotice, setLegalNotice] = useState<"privacy" | "terms" | "cookies" | null>(null);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-AU", {
          timeZone: "Australia/Adelaide",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setAdelaideTime(formatted);
      } catch {
        setAdelaideTime("");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const toggleNotice = (key: "privacy" | "terms" | "cookies") => {
    setLegalNotice((prev) => (prev === key ? null : key));
  };

  return (
    <footer
      className={`bg-[#0B0A09] text-[#F5F3EF] border-t border-white/10 font-sans ${
        className || ""
      }`}
    >
      {/* Monumental Architectural Wordmark Band (strovyn.com signature) */}
      <section
        aria-label="Strovyn Brand Footer"
        className="border-b border-white/10 pt-14 sm:pt-20 pb-10 sm:pb-14"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10 sm:mb-12">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#F43125] block mb-3">
                Adelaide, South Australia
              </span>
              <p className="font-sans text-sm sm:text-base text-[#A19E97] max-w-xl leading-relaxed">
                Premium residential and commercial painting. Substrate diagnostics,
                zero-tolerance preparation, and architectural finishes calibrated for
                South Australian light.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[#A70401] hover:bg-[#F5F3EF] text-white hover:text-[#0B0A09] px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.22em] transition-colors shrink-0 self-start lg:self-end"
            >
              <span>Start a Project</span>
              <span aria-hidden="true">&#8599;</span>
            </Link>
          </div>

          <div className="overflow-hidden select-none">
            <span className="font-display font-normal uppercase tracking-[-0.03em] text-[#F5F3EF] text-[20vw] sm:text-[18vw] lg:text-[12.5rem] leading-[0.84] block">
              STROVYN
            </span>
          </div>
        </div>
      </section>

      {/* Main 4-Column Directory */}
      <section
        aria-label="Directory and contact details"
        className="py-14 sm:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Column 1: Brand Badge & Direct Channels */}
            <div className="lg:col-span-4 flex flex-col justify-between">
              <div>
                <Link
                  href="/"
                  className="inline-flex items-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F43125]"
                  aria-label="Strovyn Painting Co. - Return to homepage"
                >
                  <span className="bg-[#A70401] text-white font-display font-normal tracking-tight text-2xl px-3 py-1 uppercase leading-none">
                    STROVYN
                  </span>
                </Link>
                <p className="mt-5 text-sm text-[#A19E97] leading-relaxed max-w-sm">
                  Precision prep, flawless finish, and colour treated as craft.
                  Serving private residences, architects, and commercial spaces
                  across Greater Adelaide.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#F43125] mb-3">
                  Direct Channels
                </span>
                <nav
                  aria-label="Direct contact links"
                  className="flex flex-wrap gap-x-5 gap-y-2"
                >
                  <a
                    href={WHATSAPP_DETAILS.chatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A19E97] hover:text-white transition-colors"
                  >
                    WhatsApp ({WHATSAPP_DETAILS.displayNumber})
                  </a>
                  <Link
                    href="/contact"
                    className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A19E97] hover:text-white transition-colors"
                  >
                    Quote Form
                  </Link>
                  <Link
                    href="/visualiser"
                    className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A19E97] hover:text-white transition-colors"
                  >
                    Visualiser
                  </Link>
                </nav>
              </div>
            </div>

            {/* Column 2: Services */}
            <div className="lg:col-span-3">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F43125] mb-5">
                Services
              </h3>
              <ul className="space-y-3">
                {servicesLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#A19E97] hover:text-white transition-colors block"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Company */}
            <div className="lg:col-span-2">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F43125] mb-5">
                Company
              </h3>
              <ul className="space-y-3">
                {companyLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#A19E97] hover:text-white transition-colors block"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Contact & Live Adelaide Time */}
            <div className="lg:col-span-3">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F43125] mb-5">
                Contact
              </h3>
              <div className="space-y-4 text-sm text-[#A19E97]">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19E97]/70 mb-1">
                    Consultations
                  </span>
                  <Link
                    href="/contact"
                    className="hover:text-white transition-colors block"
                  >
                    Book On-Site Assessment &rarr;
                  </Link>
                </div>

                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19E97]/70 mb-1">
                    WhatsApp Business
                  </span>
                  <a
                    href={WHATSAPP_DETAILS.chatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-[#F5F3EF] hover:text-[#F43125] transition-colors block"
                  >
                    {WHATSAPP_DETAILS.internationalDisplay}
                  </a>
                </div>

                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19E97]/70 mb-1">
                    Location
                  </span>
                  <address className="not-italic text-xs leading-relaxed text-[#A19E97]">
                    Adelaide, South Australia
                    <br />
                    Serving Greater Adelaide Metropolitan
                  </address>
                  {adelaideTime && (
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A19E97]/80 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[#F43125] inline-block" aria-hidden="true" />
                      <span>Adelaide {adelaideTime}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 pt-7 pb-24 md:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {legalNotice && (
            <div
              id="footer-legal-notice"
              role="region"
              aria-label="Legal policy status notice"
              className="mb-6 p-4 border border-white/15 bg-[#1B1A18] text-xs text-[#A19E97] flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1 max-w-3xl leading-relaxed">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#F43125] font-semibold">
                  {legalNotice === "privacy" && "Privacy Policy — Formal Document Pending Publication"}
                  {legalNotice === "terms" && "Terms of Service — Formal Document Pending Publication"}
                  {legalNotice === "cookies" && "Cookie & Browser Storage Notice"}
                </p>
                {legalNotice === "privacy" && (
                  <p>
                    Strovyn Painting Co. is preparing formal Privacy Policy documentation for website publication. Information submitted through our{" "}
                    <Link href="/contact" className="underline text-white">
                      quotation form
                    </Link>{" "}
                    is used to respond to project enquiries. Please contact our Adelaide team directly for written privacy details prior to engagement.
                  </p>
                )}
                {legalNotice === "terms" && (
                  <p>
                    Strovyn Painting Co. is preparing formal website Terms of Service for publication. Project scopes, coatings specifications, and pricing are established only in written quotations following an on-site Adelaide inspection. Digital visualiser colours are illustrative previews only.
                  </p>
                )}
                {legalNotice === "cookies" && (
                  <p>
                    This site stores an optional display preference (<code className="font-mono text-white">strovyn-theme</code>) in local browser storage and processes Wall Colour Visualiser photos locally inside your browser without automatic uploads. Formal cookie documentation is pending business sign-off.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLegalNotice(null)}
                className="self-start px-3 py-1 border border-white/25 text-[11px] font-mono uppercase tracking-wider text-[#A19E97] hover:text-white hover:border-white cursor-pointer shrink-0"
              >
                Close
              </button>
            </div>
          )}

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A19E97]">
            <p>&copy; {currentYear} Strovyn Painting Co. All rights reserved.</p>

            <nav
              aria-label="Legal navigation"
              className="flex flex-wrap items-center justify-center gap-4 sm:gap-6"
            >
              <button
                type="button"
                onClick={() => toggleNotice("privacy")}
                aria-expanded={legalNotice === "privacy"}
                aria-controls="footer-legal-notice"
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => toggleNotice("terms")}
                aria-expanded={legalNotice === "terms"}
                aria-controls="footer-legal-notice"
                className="hover:text-white transition-colors cursor-pointer"
              >
                Terms of Service
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => toggleNotice("cookies")}
                aria-expanded={legalNotice === "cookies"}
                aria-controls="footer-legal-notice"
                className="hover:text-white transition-colors cursor-pointer"
              >
                Cookie Preferences
              </button>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
