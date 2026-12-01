"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface NavItem {
  label: string;
  href: string;
}

export const navItems: NavItem[] = [
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Approach", href: "/#approach" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/insights" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export interface HeaderProps {
  forceSolid?: boolean;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({ className }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMobileMenuOpen(false);
        requestAnimationFrame(() => menuTriggerRef.current?.focus());
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const toggleTheme = () => {
    const willBeDark = !document.documentElement.classList.contains("dark");
    if (willBeDark) {
      document.documentElement.classList.add("dark");
      try {
        localStorage.setItem("strovyn-theme", "dark");
      } catch {
        // Private browsing fallback
      }
      setIsDark(true);
    } else {
      document.documentElement.classList.remove("dark");
      try {
        localStorage.setItem("strovyn-theme", "light");
      } catch {
        // Private browsing fallback
      }
      setIsDark(false);
    }
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 w-full border-b border-[#E2DFDA] dark:border-[#2F2D27] bg-[#F7F5F2]/85 dark:bg-[#131211]/85 backdrop-blur-md transition-colors duration-300",
          className
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Left: Mobile Hamburger (< lg only) + Official Crimson-Boxed STROVYN Mark */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                ref={menuTriggerRef}
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="site-navigation-drawer"
                className="lg:hidden flex flex-col justify-center items-center w-9 h-9 gap-[5px] border border-[#E2DFDA] dark:border-[#2F2D27] hover:border-[#A70401] dark:hover:border-[#F43125] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A70401] cursor-pointer"
              >
                <span className="block w-4 h-[1.5px] bg-[#161413] dark:bg-[#F5F3EF]" />
                <span className="block w-4 h-[1.5px] bg-[#161413] dark:bg-[#F5F3EF]" />
                <span className="block w-4 h-[1.5px] bg-[#161413] dark:bg-[#F5F3EF]" />
              </button>

              <Link
                href="/"
                className="group inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A70401]"
                aria-label="Strovyn Painting Co. - Return to homepage"
              >
                <span className="bg-[#A70401] text-white font-display font-normal tracking-tight text-2xl sm:text-[1.7rem] px-3.5 py-1.5 uppercase leading-none select-none transition-colors group-hover:bg-[#161413] dark:group-hover:bg-[#F43125]">
                  STROVYN
                </span>
              </Link>
            </div>

            {/* Center: Official Space Mono Desktop Navigation (Hidden on mobile/tablet) */}
            <nav
              className="hidden lg:flex items-center gap-6 xl:gap-8 min-w-0"
              aria-label="Main Navigation"
            >
              {navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : item.href.startsWith("/#")
                    ? false
                    : pathname === item.href ||
                      pathname?.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group relative py-2 font-mono text-[11px] uppercase tracking-[0.2em] whitespace-nowrap transition-colors duration-200",
                      isActive
                        ? "text-[#A70401] dark:text-[#F43125] font-bold"
                        : "text-[#65625D] dark:text-[#A19E97] hover:text-[#A70401] dark:hover:text-[#F43125]"
                    )}
                  >
                    <span>{item.label}</span>
                    <span
                      className={cn(
                        "absolute bottom-0 left-0 h-[2px] bg-[#A70401] dark:bg-[#F43125] transition-all duration-300 ease-out origin-left",
                        isActive ? "w-full" : "w-0 group-hover:w-full"
                      )}
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Right: Square Architectural Theme Toggle + Get a Quote CTA */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                className="w-9 h-9 border border-[#E2DFDA] dark:border-[#2F2D27] hover:border-[#A70401] dark:hover:border-[#F43125] flex items-center justify-center transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A70401] cursor-pointer bg-transparent"
              >
                <svg
                  className="w-4 h-4 text-[#161413] block dark:hidden"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="square"
                  aria-hidden="true"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>

                <svg
                  className="w-4 h-4 text-[#F5F3EF] hidden dark:block"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="square"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              </button>

              <Link
                href="/contact"
                className="hidden sm:inline-flex items-center justify-center whitespace-nowrap bg-[#161413] hover:bg-[#A70401] text-[#F7F5F2] hover:text-white dark:bg-[#F5F3EF] dark:text-[#131211] dark:hover:bg-[#F43125] dark:hover:text-white px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A70401]"
              >
                Get a Quote
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Official Crimson Full-Screen Mobile Navigation Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="site-navigation-drawer"
            key="mobile-nav-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
            className="fixed inset-0 z-[60] bg-[#A70401] text-white flex flex-col justify-between overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Site Navigation Menu"
          >
            {/* Top Bar */}
            <div className="border-b border-white/20">
              <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-display text-2xl uppercase tracking-tight text-white"
                >
                  STROVYN
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    requestAnimationFrame(() => menuTriggerRef.current?.focus());
                  }}
                  aria-label="Close mobile navigation menu"
                  className="w-10 h-10 border border-white/25 flex items-center justify-center text-white hover:bg-white hover:text-[#A70401] transition-colors focus:outline-none cursor-pointer"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Stacked Anton Navigation Links */}
            <div className="max-w-7xl w-full mx-auto px-6 py-8 flex-1 flex flex-col justify-center">
              <nav
                className="flex flex-col divide-y divide-white/15 border-y border-white/15"
                aria-label="Drawer Navigation Links"
              >
                {[{ label: "Home", href: "/" }, ...navItems].map((item, index) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : item.href.startsWith("/#")
                      ? false
                      : pathname === item.href ||
                        pathname?.startsWith(`${item.href}/`);

                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.03 * index,
                        duration: 0.28,
                        ease: [0.25, 1, 0.5, 1],
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "group py-3 sm:py-4 flex items-center justify-between font-display text-3xl sm:text-4xl uppercase tracking-tight transition-transform duration-200 hover:translate-x-2",
                          isActive ? "text-white" : "text-white/90 hover:text-white"
                        )}
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="font-mono text-xs tracking-[0.2em] text-white/65">
                            0{index + 1}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        <span className="font-mono text-sm tracking-widest text-white/75 group-hover:text-white">
                          &rarr;
                        </span>
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Staff Portal Access */}
              <div className="mt-6 pt-5 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/70">
                    STROVYN INTERNAL
                  </p>
                  <p className="font-sans text-xs text-white/85 mt-0.5">
                    Business CMS &amp; Studio Operations
                  </p>
                </div>
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 border border-white/35 hover:bg-white hover:text-[#A70401] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-white transition-colors"
                >
                  <span>Staff Sign In</span>
                </Link>
              </div>
            </div>

            {/* Bottom Callout */}
            <div className="border-t border-white/20 bg-black/15">
              <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col gap-3">
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 bg-white text-[#A70401] hover:bg-[#161413] hover:text-white text-center font-mono text-xs uppercase tracking-[0.2em] font-bold transition-colors"
                >
                  Get a Quote &rarr;
                </Link>
                <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono tracking-[0.14em] text-white/80 uppercase gap-2 pt-1">
                  <span>Adelaide, South Australia</span>
                  <a
                    href="https://wa.me/61406646061"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    WhatsApp: +61 406 646 061
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
