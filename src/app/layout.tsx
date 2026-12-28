import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Softwave Solutions — Digital Engineering & AI Studio",
    template: "%s | Softwave Solutions",
  },
  description:
    "Full-cycle software engineering & AI studio partnering with startups and enterprises globally to ship resilient SaaS platforms, mobile apps, ML/Deep Learning, and Agentic AI systems.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://softwavesolution.com"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-[#C8FF3E] selection:text-[#0A0A0C]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
