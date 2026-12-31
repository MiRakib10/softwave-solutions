import { getPublicSiteSettings } from "@/lib/services/public-data";
import { CurrencyProvider } from "@/components/public/CurrencyContext";
import { UTMProvider } from "@/components/public/UTMProvider";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { FloatingWidgets } from "@/components/public/FloatingWidgets";
import { SoftwaveMotion } from "@/components/public/SoftwaveMotion";
import { CustomCursor } from "@/components/public/CustomCursor";
import { AmbientBackdrop } from "@/components/public/AmbientBackdrop";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicSiteSettings();

  return (
    <CurrencyProvider bdtPerUsdRate={settings.bdtPerUsdRate}>
      <UTMProvider />
      <SoftwaveMotion />
      <CustomCursor />
      <AmbientBackdrop />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar companyName={settings.companyName} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
        <FloatingWidgets settings={settings} />
      </div>
    </CurrencyProvider>
  );
}
