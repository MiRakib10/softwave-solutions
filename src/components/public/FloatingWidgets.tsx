"use client";

import type { PublicSiteSettings } from "@/lib/services/public-data";

function WhatsAppLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="16" cy="16" r="16" fill="#25D366" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M23.09 8.91A9.85 9.85 0 0 0 16.08 6c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L6.1 26l5.28-1.38a9.87 9.87 0 0 0 4.7 1.2h.01c5.45 0 9.9-4.44 9.9-9.9 0-2.64-1.03-5.13-2.9-7.01Zm-7.01 15.24h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.13.82.84-3.05-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.23 8.24Zm4.52-6.17c-.25-.12-1.46-.72-1.69-.8-.22-.09-.39-.13-.55.12-.17.25-.64.8-.79.97-.14.16-.29.19-.54.06-.25-.12-1.04-.38-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.83-.2-.48-.41-.42-.56-.42h-.47c-.17 0-.44.06-.66.31-.23.25-.87.85-.87 2.06 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.2-.57.2-1.07.14-1.17-.06-.1-.22-.16-.47-.29Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function FloatingWidgets({ settings }: { settings: PublicSiteSettings }) {
  if (!settings.showWhatsappWidget) return null;

  const cleanPhone = settings.whatsappNumber.replace(/[^\d]/g, "");
  const whatsappHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    settings.whatsappTemplate || "Hello Softwave Solutions! I would like a free consultation."
  )}`;

  return (
    <div className="fixed right-5 bottom-5 z-40">
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="CHAT"
        aria-label="Free Consultation on WhatsApp"
        className="surface-card group inline-flex items-center gap-3 rounded-full border-[#25D366]/45 py-2.5 pr-5 pl-3 shadow-[0_14px_38px_-12px_rgba(37,211,102,0.45)] transition-all duration-300 hover:-translate-y-1 hover:border-[#25D366] hover:shadow-[0_18px_42px_-10px_rgba(37,211,102,0.6)]"
      >
        <span className="relative flex shrink-0 items-center justify-center">
          <span className="absolute -inset-1 animate-ping rounded-full bg-[#25D366]/30 [animation-duration:2.4s]" />
          <WhatsAppLogo className="relative h-8 w-8 transition-transform duration-300 group-hover:scale-110" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="font-mono text-[9px] font-bold tracking-widest text-[#25D366] uppercase">
            WhatsApp • Online
          </span>
          <span className="font-display text-xs font-bold sm:text-sm">Free Consultation</span>
        </span>
      </a>
    </div>
  );
}
