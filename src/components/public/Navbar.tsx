"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export function Navbar({ companyName }: { companyName: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("softwave-theme");
      if (saved === "light" || saved === "dark") {
        const html = document.documentElement;
        html.classList.toggle("light", saved === "light");
        html.classList.toggle("dark", saved !== "light");
        setIsLight(saved === "light");
      } else {
        setIsLight(document.documentElement.classList.contains("light"));
      }
    } catch {
      setIsLight(document.documentElement.classList.contains("light"));
    }

    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const html = document.documentElement;
    const nextLight = !html.classList.contains("light");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const applyTheme = () => {
      html.classList.toggle("light", nextLight);
      html.classList.toggle("dark", !nextLight);
      setIsLight(nextLight);
      try {
        window.localStorage.setItem("softwave-theme", nextLight ? "light" : "dark");
      } catch {
        // Ignore storage errors in private browsing
      }
    };

    if (reduced) {
      applyTheme();
      return;
    }

    setIsTransitioning(true);
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);

    // Subtle lime wave ring emanating slowly from the Navbar theme toggle
    const pulse = document.createElement("div");
    pulse.className = "theme-wave-pulse";
    pulse.style.left = `${x}px`;
    pulse.style.top = `${y}px`;
    document.body.appendChild(pulse);
    window.setTimeout(() => pulse.remove(), 1300);

    const doc = document as ViewTransitionDocument;

    if (typeof doc.startViewTransition === "function") {
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = doc.startViewTransition(() => {
        applyTheme();
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 1250,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          // Graceful fallback if view transition is skipped
        });

      transitionTimerRef.current = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 1300);
    } else {
      // Universal slow cross-fade fallback across navbar, cards, text & background
      html.classList.add("theme-transitioning");
      requestAnimationFrame(() => {
        applyTheme();
      });
      transitionTimerRef.current = window.setTimeout(() => {
        html.classList.remove("theme-transitioning");
        setIsTransitioning(false);
      }, 1350);
    }
  };

  const parts = companyName.trim().split(" ");
  const firstWord = (parts[0] || "SOFTWAVE").toUpperCase();
  const restWords = (parts.slice(1).join(" ") || "SOLUTIONS").toUpperCase();

  const navLinks = [
    { href: "/#services", label: "Services" },
    { href: "/#about", label: "Engagement" },
    { href: "/#work", label: "Work" },
    { href: "/#book", label: "Book Call" },
    { href: "/#contact", label: "Contact" },
    { href: "/about", label: "About" },
  ];

  return (
    <header
      className={`sticky top-0 z-50 glass-nav ${
        scrolled ? "shadow-[0_10px_30px_-15px_rgba(0,0,0,0.45)]" : ""
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-white/15 bg-[#040e26] transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/images/logo-name.png"
              alt={`${companyName} logo`}
              fill
              sizes="36px"
              className="object-contain p-0.5"
              priority
            />
          </div>
          <span className="flex items-center font-display text-lg font-bold tracking-tight sm:text-xl">
            <span>{firstWord}</span>
            <span className="mx-1.5 inline-block h-2 w-2 rounded-full bg-[#18E0C0] transition-transform duration-300 group-hover:scale-125" />
            <span className="font-normal opacity-80">{restWords}</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-7 text-sm font-medium text-muted md:flex"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative py-1 transition-colors hover:text-[var(--text-primary)] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#18E0C0] after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Light/Dark Theme"
            data-cursor="THEME"
            title={isLight ? "Switch to Obsidian Dark Mode" : "Switch to Editorial Light Mode"}
            className={`surface-card relative flex h-9 w-9 items-center justify-center rounded-full transition-all hover:border-[#18E0C0]/70 ${
              isTransitioning ? "border-[#18E0C0] shadow-[0_0_20px_rgba(24,224,192,0.45)]" : ""
            }`}
          >
            <span className={isTransitioning ? "theme-icon-spin inline-flex" : "inline-flex"}>
              {isLight ? (
                <Sun className="h-4 w-4 text-amber-500" />
              ) : (
                <Moon className="h-4 w-4 text-[#18E0C0]" />
              )}
            </span>
          </button>

          <Link
            href="/#book"
            data-cursor="BOOK"
            className="btn-accent hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold sm:inline-flex"
          >
            <span>Book Appointment</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="surface-card flex h-9 w-9 items-center justify-center rounded-full md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="surface-card space-y-1.5 border-t border-subtle px-4 py-4 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/5"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/#book"
            onClick={() => setMobileOpen(false)}
            className="btn-accent mt-2 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold"
          >
            <span>Book Appointment</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </header>
  );
}
