"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { StrovynWordmark } from "@/components/brand/StrovynWordmark";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  const closeMobileMenu = (restoreFocus = true) => {
    setMobileMenuOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => menuTriggerRef.current?.focus());
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    requestAnimationFrame(() => closeButtonRef.current?.focus());
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMobileMenu(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[4.5rem] gap-3 sm:gap-4">
            <div className="flex items-center gap-3 shrink-0">
              <button
                ref={menuTriggerRef}
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="site-navigation-drawer"
                className="lg:hidden flex flex-col justify-center items-center w-9 h-9 gap-[5px] border border-black/15 dark:border-white/15 hover:border-[#CC0000] transition-colors cursor-pointer"
              >
                <span className="block w-4 h-[1.5px] bg-[#20211F] dark:bg-white" />
                <span className="block w-4 h-[1.5px] bg-[#20211F] dark:bg-white" />
                <span className="block w-4 h-[1.5px] bg-[#20211F] dark:bg-white" />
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
              className="hidden lg:flex items-center gap-4 xl:gap-6"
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
                      "relative font-mono text-[11px] uppercase tracking-[0.16em] xl:tracking-[0.2em] transition-colors duration-200 whitespace-nowrap py-1",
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

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <ThemeToggle />
              <Link
                href="/#quote"
                aria-label="Get a Quote"
                className="inline-flex items-center gap-1 sm:gap-2 rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] px-2.5 min-[360px]:px-3 sm:px-5 py-2 sm:py-2.5 font-mono text-[9px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.18em] whitespace-nowrap transition-all duration-200 active:scale-[0.98]"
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
        {mobileMenuOpen && (
          <motion.div
            id="site-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-[#F5F3EF] dark:bg-[#0A0A0A] text-[#20211F] dark:text-white flex flex-col justify-between p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4">
              <StrovynWordmark variant="header" />
              <div className="flex items-center gap-2.5">
                <ThemeToggle />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => closeMobileMenu(true)}
                  aria-label="Close navigation menu"
                  className="w-10 h-10 flex items-center justify-center border border-black/15 dark:border-white/20 text-[#20211F] dark:text-white hover:border-[#CC0000] text-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
                >
                  &#10005;
                </button>
              </div>
            </div>

            <nav aria-label="Mobile menu" className="my-6 flex flex-col divide-y divide-black/10 dark:divide-white/10">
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
                    onClick={() => closeMobileMenu(false)}
                    className="flex items-center justify-between py-3.5 group"
                  >
                    <div className="flex items-baseline gap-3.5">
                      <span className="font-mono text-xs text-[#CC0000]">
                        0{idx + 1}
                      </span>
                      <span
                        className={cn(
                          "font-display text-2xl sm:text-3xl uppercase tracking-tight transition-colors inline-flex items-center gap-2.5",
                          isActive
                            ? "text-[#CC0000] dark:text-[#F43125]"
                            : "text-[#20211F] dark:text-white group-hover:text-[#CC0000]"
                        )}
                      >
                        {isVisualiser && (
                          <Palette size={20} className="text-[#CC0000] shrink-0 self-center" aria-hidden="true" />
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

            <div className="space-y-4 border-t border-black/10 dark:border-white/10 pt-5">
              <Link
                href="/#quote"
                onClick={() => closeMobileMenu(false)}
                className="block w-full text-center rounded-full bg-[#CC0000] hover:bg-[#20211F] dark:hover:bg-white text-white dark:hover:text-[#0A0A0A] py-3.5 font-mono text-xs uppercase tracking-[0.2em] transition-colors"
              >
                Get a Quote &rarr;
              </Link>
              <p className="text-center font-mono text-[10px] uppercase tracking-[0.24em] text-[#67645F] dark:text-zinc-500">
                Adelaide, South Australia
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
