import Link from "next/link";
import { ArrowUpRight, Clock, Github, Linkedin, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/services/public-data";

export function Footer({ settings }: { settings: PublicSiteSettings }) {
  return (
    <footer id="contact" className="pt-20 pb-12 sm:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-subtle pb-16 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-xs tracking-[0.2em] text-[#C8FF3E] uppercase">
              // Start A Conversation
            </span>
            <h2 className="mt-4 font-display text-4xl leading-[0.98] font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Let&apos;s build something
              <br />
              <span className="text-[#C8FF3E]">remarkable.</span>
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
              <MapPin className="h-3.5 w-3.5 text-[#C8FF3E]" /> Office Location
            </div>
            <p className="text-sm font-medium">Dhaka Cantonment, Dhaka, Bangladesh</p>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs text-muted uppercase">
              <Mail className="h-3.5 w-3.5 text-[#C8FF3E]" /> Direct Email
            </div>
            <a
              href={`mailto:${settings.email}`}
              className="text-sm font-medium transition-colors hover:text-[#C8FF3E]"
            >
              {settings.email}
            </a>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs text-muted uppercase">
              <Phone className="h-3.5 w-3.5 text-[#C8FF3E]" /> Phone / WhatsApp
            </div>
            <p className="text-sm font-medium">{settings.phone}</p>
          </div>
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs text-muted uppercase">
              <Clock className="h-3.5 w-3.5 text-[#C8FF3E]" /> Working Hours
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
            {settings.socialLinks.github && (
              <a
                href={settings.socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#C8FF3E]"
              >
                <Github className="h-3.5 w-3.5" /> GitHub
              </a>
            )}
            {settings.socialLinks.linkedin && (
              <a
                href={settings.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#C8FF3E]"
              >
                <Linkedin className="h-3.5 w-3.5" /> LinkedIn
              </a>
            )}
            <Link href="/privacy" className="transition-colors hover:text-[#C8FF3E]">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-[#C8FF3E]">
              Terms
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#C8FF3E]"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Workspace
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
