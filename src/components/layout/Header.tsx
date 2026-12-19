"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { StrovynWordmark } from "@/components/brand/StrovynWordmark";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { COMPANY_INFO } from "@/lib/constants";

export interface NavItem {
  label: string;
  href: string;
}

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Our Work", href: "/projects" },
  { label: "Visualiser", href: "/visualiser" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
];

export const mobileNavItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Our Work", href: "/projects" },
  { label: "Wall Colour Visualiser", href: "/visualiser" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
  { label: "Careers", href: "/careers" },
];

export interface HeaderProps {
  forceSolid?: boolean;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({ forceSolid = false, className }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const openMenu = () => {
    setMenuOpen(true);
  };

  const closeMenu = (restoreFocus = true) => {
    setMenuOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        menuTriggerRef.current?.focus();
      });
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    requestAnimationFrame(() => closeButtonRef.current?.focus());
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const isSolid = scrolled || forceSolid || pathname !== "/";

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 w-full border-b transition-all duration-200",
          isSolid
            ? "border-black/10 dark:border-white/12 bg-[#F5F3EF]/95 dark:bg-[#0A0A0A]/95 backdrop-blur-md shadow-sm dark:shadow-none"
            : "border-black/10 dark:border-white/10 bg-[#F5F3EF]/75 dark:bg-[#0A0A0A]/45 backdrop-blur-sm",
          className
        )}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[4.75rem] sm:h-24 lg:h-[6.25rem] xl:h-[6.75rem] gap-2 sm:gap-4 lg:gap-5">
            <div className="flex items-center gap-2 sm:gap-4 lg:gap-5 shrink-0">
              <button
                ref={menuTriggerRef}
                type="button"
                onClick={openMenu}
                aria-label="Open navigation menu"
                aria-expanded={menuOpen}
                aria-controls="site-navigation-drawer"
                className="inline-flex items-center justify-center w-9 h-9 lg:w-auto lg:px-2.5 lg:gap-2 border border-black/20 dark:border-white/20 hover:border-[#CC0000] dark:hover:border-[#CC0000] text-[#20211F] dark:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
              >
                <span className="flex flex-col justify-center items-center gap-[4.5px]" aria-hidden="true">
                  <span className="block w-4 h-[1.5px] bg-current" />
                  <span className="block w-4 h-[1.5px] bg-current" />
                  <span className="block w-4 h-[1.5px] bg-current" />
                </span>
                <span className="hidden lg:inline font-mono text-[10px] uppercase tracking-[0.16em]">
                  Menu
                </span>
              </button>

              <Link
                href="/"
                className="group inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
                aria-label="Strovyn Painting Co. - Return to homepage"
              >
                <StrovynWordmark variant="header" showSublabel />
              </Link>
            </div>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-2.5 xl:gap-4 2xl:gap-5"
            >
              {navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname?.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative font-mono text-[10.5px] xl:text-[11px] uppercase tracking-[0.11em] xl:tracking-[0.15em] 2xl:tracking-[0.18em] transition-colors duration-200 whitespace-nowrap py-1",
                      "after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#CC0000] after:transition-all after:duration-200",
                      isActive
                        ? "text-[#CC0000] dark:text-[#F43125] after:w-full"
                        : "text-[#67645F] dark:text-zinc-300 hover:text-[#20211F] dark:hover:text-white after:w-0 hover:after:w-full"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <ThemeToggle />
              <Link
                href="/#quote"
                aria-label="Get a Quote"
                className="inline-flex items-center gap-1 sm:gap-2 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-2.5 min-[360px]:px-3 sm:px-4 xl:px-5 py-2 sm:py-2.5 font-mono text-[9px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.16em] whitespace-nowrap transition-all duration-200 active:scale-[0.98]"
              >
                <span className="min-[360px]:hidden">Quote</span>
                <span className="hidden min-[360px]:inline lg:hidden">Get Quote</span>
                <span className="hidden lg:inline">Get a Quote</span>
                <span aria-hidden="true">&#8599;</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => closeMenu(true)}
            className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-[2px] flex justify-start"
          >
            <motion.div
              ref={drawerRef}
              id="site-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site Navigation"
              initial={{ x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -24, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full lg:max-w-md h-full bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white flex flex-col justify-between p-6 overflow-y-auto lg:border-r border-black/10 dark:border-white/12 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4">
                <StrovynWordmark variant="header" />
                <div className="flex items-center gap-2.5">
                  <ThemeToggle />
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={() => closeMenu(true)}
                    aria-label="Close navigation menu"
                    className="w-10 h-10 flex items-center justify-center border border-black/15 dark:border-white/20 text-[#20211F] dark:text-white hover:border-[#CC0000] text-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
                  >
                    &#10005;
                  </button>
                </div>
              </div>

              <div className="my-6 space-y-6">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#67645F] dark:text-zinc-400 mb-2">
                    Explore Strovyn
                  </p>
                  <nav aria-label="Drawer navigation" className="flex flex-col divide-y divide-black/10 dark:divide-white/10">
                    {mobileNavItems.map((item, idx) => {
                      const isActive =
                        item.href === "/"
                          ? pathname === "/"
                          : pathname === item.href || pathname?.startsWith(item.href + "/");
                      const isVisualiser = item.href === "/visualiser";
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => closeMenu(false)}
                          className="flex items-center justify-between py-3 group"
                        >
                          <div className="flex items-baseline gap-3.5">
                            <span className="font-mono text-xs text-[#CC0000]">
                              0{idx + 1}
                            </span>
                            <span
                              className={cn(
                                "font-display text-2xl uppercase tracking-tight transition-colors inline-flex items-center gap-2.5",
                                isActive
                                  ? "text-[#CC0000] dark:text-[#F43125]"
                                  : "text-[#20211F] dark:text-white group-hover:text-[#CC0000]"
                              )}
                            >
                              {isVisualiser && (
                                <Palette size={19} className="text-[#CC0000] shrink-0 self-center" aria-hidden="true" />
                              )}
                              <span>{item.label}</span>
                            </span>
                          </div>
                          <span className="font-mono text-[#67645F] dark:text-zinc-400 group-hover:text-[#20211F] dark:group-hover:text-white">
                            &rarr;
                          </span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                <div className="pt-4 border-t border-black/15 dark:border-white/15">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#CC0000] mb-2">
                    Business Access
                  </p>
                  <Link
                    href="/admin"
                    onClick={() => closeMenu(false)}
                    className="flex items-center justify-between px-4 py-3 border border-black/15 dark:border-white/15 bg-white/70 dark:bg-white/[0.04] hover:border-[#CC0000] transition-colors group"
                  >
                    <div>
                      <span className="block font-mono text-xs uppercase tracking-[0.16em] font-semibold text-[#20211F] dark:text-white group-hover:text-[#CC0000]">
                        Staff Portal
                      </span>
                      <span className="block font-sans text-[11px] text-[#67645F] dark:text-zinc-400">
                        Authorised Staff Sign In &amp; Business CMS
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#CC0000]">&rarr;</span>
                  </Link>
                </div>
              </div>

              <div className="space-y-3 border-t border-black/10 dark:border-white/10 pt-4">
                <Link
                  href="/#quote"
                  onClick={() => closeMenu(false)}
                  className="block w-full text-center rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] py-3.5 font-mono text-xs uppercase tracking-[0.2em] transition-colors"
                >
                  Get a Quote &rarr;
                </Link>
                <div className="flex items-center justify-center gap-4 pt-1">
                  {COMPANY_INFO.socialMedia.facebook && (
                    <a
                      href={COMPANY_INFO.socialMedia.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Strovyn Painting Co. on Facebook"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-black/15 dark:border-white/15 text-[#20211F] dark:text-zinc-300 hover:border-[#CC0000] hover:text-[#CC0000] transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.5-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2V11H7.5v3h2.8v8h3.2z" />
                      </svg>
                    </a>
                  )}
                  {COMPANY_INFO.socialMedia.instagram && (
                    <a
                      href={COMPANY_INFO.socialMedia.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Strovyn Painting Co. on Instagram"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-black/15 dark:border-white/15 text-[#20211F] dark:text-zinc-300 hover:border-[#CC0000] hover:text-[#CC0000] transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="2" y="2" width="20" height="20" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                      </svg>
                    </a>
                  )}
                </div>
                <p className="text-center font-mono text-[10px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-500">
                  Adelaide, South Australia
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
