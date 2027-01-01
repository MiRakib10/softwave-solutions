import Link from "next/link";
import { ArrowUpRight, Briefcase, Clock, Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/services/public-data";

export function Footer({ settings }: { settings: PublicSiteSettings }) {
  const waDigits = (settings.whatsappNumber || settings.phone || "").replace(/\D/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        settings.whatsappTemplate ||
          "Hello Softwave Solutions! I would like to book a free consultation."
      )}`
    : null;

  return (
    <footer id="contact" className="pt-20 pb-12 sm:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-subtle pb-16 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-xs tracking-[0.2em] text-[#18E0C0] uppercase">
              // Start A Conversation
            </span>
            <h2 className="mt-4 font-display text-4xl leading-[0.98] font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Let&apos;s build something
              <br />
              <span className="text-[#18E0C0]">remarkable.</span>
            </h2>
          </div>
          <Link
            href="/#book"
            className="btn-accent inline-flex shrink-0 items-center gap-3 rounded-full px-7 py-4 text-base font-semibold"
          >
            <span>Schedule Discovery Call</span>
            <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>

        {/* 4 Contact Info Cards */}
        <div className="grid grid-cols-1 gap-5 border-b border-subtle py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs text-muted uppercase">
              <MapPin className="h-3.5 w-3.5 text-[#18E0C0]" /> Office Location
            </div>
            <p className="text-sm font-medium">Dhaka Cantonment, Dhaka, Bangladesh</p>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs text-muted uppercase">
              <Mail className="h-3.5 w-3.5 text-[#18E0C0]" /> Direct Email
            </div>
            <a
              href={`mailto:${settings.email}`}
              className="text-sm font-medium transition-colors hover:text-[#18E0C0]"
            >
              {settings.email}
            </a>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs text-muted uppercase">
              <Phone className="h-3.5 w-3.5 text-[#18E0C0]" /> Phone / WhatsApp
            </div>
            <p className="text-sm font-medium">{settings.phone}</p>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs text-muted uppercase">
              <Clock className="h-3.5 w-3.5 text-[#18E0C0]" /> Working Hours
            </div>
            <p className="text-sm font-medium">{settings.workingHoursLabel}</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-8 text-xs text-muted sm:flex-row">
          <div className="font-mono">
            © 2026–2027{" "}
            <span className="font-semibold text-[var(--text-primary)]">{settings.companyName}</span>.
            All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {settings.socialLinks.facebook && (
              <a
                href={settings.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#18E0C0]"
              >
                <Facebook className="h-3.5 w-3.5" /> Facebook
              </a>
            )}
            {settings.socialLinks.instagram && (
              <a
                href={settings.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#18E0C0]"
              >
                <Instagram className="h-3.5 w-3.5" /> Instagram
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#25D366]"
              >
                <svg
                  viewBox="0 0 32 32"
                  fill="currentColor"
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#25D366]"
                >
                  <path d="M16.002 3C8.832 3 3 8.832 3 16c0 2.29.598 4.527 1.734 6.5L3 29l6.678-1.75A12.95 12.95 0 0 0 16.002 29C23.17 29 29 23.168 29 16S23.17 3 16.002 3Zm0 23.62c-1.954 0-3.87-.525-5.542-1.518l-.397-.236-3.963 1.038 1.058-3.864-.258-.41A10.56 10.56 0 0 1 5.38 16c0-5.856 4.765-10.62 10.622-10.62 2.838 0 5.505 1.105 7.51 3.112a10.553 10.553 0 0 1 3.11 7.508c0 5.857-4.764 10.62-10.62 10.62Zm5.825-7.953c-.32-.16-1.89-.932-2.182-1.04-.293-.106-.506-.16-.72.16-.213.32-.825 1.04-1.012 1.253-.186.213-.373.24-.692.08-.32-.16-1.349-.497-2.57-1.585-.95-.847-1.592-1.893-1.778-2.213-.187-.32-.02-.493.14-.652.143-.143.32-.373.479-.56.16-.186.213-.32.32-.533.106-.213.053-.4-.027-.56-.08-.16-.72-1.733-.986-2.373-.26-.623-.523-.538-.72-.548l-.613-.01c-.213 0-.56.08-.852.4-.293.32-1.119 1.093-1.119 2.666 0 1.573 1.146 3.093 1.306 3.306.16.213 2.254 3.443 5.462 4.828.763.33 1.358.526 1.823.674.766.243 1.463.21 2.014.127.614-.092 1.89-.773 2.157-1.52.266-.746.266-1.386.186-1.52-.08-.133-.293-.213-.612-.373Z" />
                </svg>
                WhatsApp
              </a>
            )}
            {settings.socialLinks.linkedin && (
              <a
                href={settings.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#18E0C0]"
              >
                <Linkedin className="h-3.5 w-3.5" /> LinkedIn
              </a>
            )}
            <Link
              href="/careers"
              className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] transition-colors hover:text-[#18E0C0]"
            >
              <Briefcase className="h-3.5 w-3.5 text-[#18E0C0]" />
              <span>Careers</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#18E0C0]" />
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-[#18E0C0]">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-[#18E0C0]">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
