"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { WHATSAPP_DETAILS } from "@/lib/constants";

export interface FooterProps {
  className?: string;
}

const servicesLinks = [
  { label: "Interior Painting", href: "/services/interior-architectural-painting" },
  { label: "Exterior Painting", href: "/services/exterior-facade-restoration" },
  { label: "Cabinetry & Trim", href: "/services/fine-cabinetry-millwork" },
  { label: "Feature Plasters", href: "/services/artisanal-plasters-lime-washes" },
  { label: "Heritage Homes", href: "/services/historic-heritage-conservation" },
  { label: "Commercial Painting", href: "/services/commercial-hospitality-finishes" },
];

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Our Work", href: "/projects" },
  { label: "Insights", href: "/insights" },
  { label: "Careers", href: "/careers" },
  { label: "Get a Quote", href: "/contact" },
];

export const Footer: React.FC<FooterProps> = ({ className }) => {
  const [adelaideTime, setAdelaideTime] = useState<string>("");
  const [legalNotice, setLegalNotice] = useState<"privacy" | "terms" | null>(null);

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

  return (
    <footer
      className={`bg-[#0A0A0A] text-[#F5F3EF] border-t border-white/10 font-sans ${
        className || ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-5">
            <Link
              href="/"
              aria-label="Strovyn Painting Co."
              className="relative inline-block h-12 sm:h-14 aspect-[2.05/1] bg-[#CC0000] overflow-hidden border border-white/15"
            >
              <Image
                src="/images/strovyn-logo.png"
                alt="STROVYN"
                fill
                sizes="140px"
                className="object-cover object-center scale-[1.06]"
              />
            </Link>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              A South Australian painting company delivering interior, exterior,
              commercial, and heritage finishes across Adelaide and greater SA.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <span className="border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-300">
                Adelaide &amp; Greater SA
              </span>
              <span className="border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-300">
                SA Owned &amp; Operated
              </span>
            </div>
          </div>

          {/* Services */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              {servicesLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              {companyLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500">
              Contact
            </h3>
            <div className="space-y-2.5 text-sm text-zinc-300">
              <a
                href={`tel:${WHATSAPP_DETAILS.internationalRaw}`}
                className="block hover:text-white transition-colors"
              >
                {WHATSAPP_DETAILS.displayNumber}
              </a>
              <a
                href={WHATSAPP_DETAILS.chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block hover:text-white transition-colors"
              >
                WhatsApp Enquiry
              </a>
              <p className="text-zinc-500 text-xs">
                Adelaide, SA{adelaideTime ? ` · ${adelaideTime}` : ""}
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F43125] hover:text-white pt-1"
              >
                <span>Start a Project</span>
                <span aria-hidden="true">&#8599;</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>&copy; 2026 Strovyn Painting Co. All rights reserved.</p>
          <div className="flex items-center gap-5 font-mono text-[10px] uppercase tracking-[0.18em]">
            <button
              type="button"
              onClick={() => setLegalNotice((p) => (p === "privacy" ? null : "privacy"))}
              className="hover:text-white cursor-pointer"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setLegalNotice((p) => (p === "terms" ? null : "terms"))}
              className="hover:text-white cursor-pointer"
            >
              Terms
            </button>
            <Link href="/admin" className="hover:text-white">
              Staff
            </Link>
          </div>
        </div>

        {legalNotice && (
          <div className="mt-4 p-4 border border-white/10 bg-[#141414] text-xs text-zinc-400 leading-relaxed">
            {legalNotice === "privacy"
              ? "Enquiry details submitted on this website are used solely by Strovyn Painting Co. to prepare your measure and written painting quote in Adelaide, South Australia."
              : "All painting scopes, colour specifications, and timeframes are confirmed in writing following an on-site walkthrough."}
          </div>
        )}
      </div>
    </footer>
  );
};

export default Footer;
