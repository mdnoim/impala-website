import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Sans_Arabic, Inter, Markazi_Text } from "next/font/google";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { chatText } from "@/components/chat/text";
import { MotionProvider } from "@/components/ui/Motion";
import { UiProvider } from "@/components/ui/UiProvider";
import { dictionary } from "@/i18n";
import { isLocale, locales } from "@/i18n/config";
import site from "@/data/site.json";
import { whatsapp } from "@/lib/format";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-fraunces" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
// Neither brand font has Arabic letters. These two load only when Arabic text is on the page.
const markazi = Markazi_Text({ subsets: ["arabic"], variable: "--font-markazi", preload: false });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-plex-arabic", preload: false });

export const dynamicParams = true;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export const viewport: Viewport = { themeColor: "#fdfaf3" };

// Search engines stay out until the site goes live on the real domain.
const live = process.env.NEXT_PUBLIC_SITE_LIVE === "true";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
  robots: live ? undefined : { index: false, follow: false },
};

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = dictionary(locale);

  return (
    <html lang={locale} dir={t.dir} className={`${fraunces.variable} ${inter.variable} ${markazi.variable} ${plexArabic.variable}`}>
      <body>
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <a href="#main" className="fixed start-4 top-3 z-[100] -translate-y-24 rounded-full bg-ink px-5 py-3 text-sm text-paper focus:translate-y-0">
          {t.skip}
        </a>
        <MotionProvider>
          <UiProvider locale={locale} rate={site.usdRate}>
            <Header locale={locale} t={t} />
            <main id="main" tabIndex={-1} className="outline-none">{children}</main>
            <Footer locale={locale} t={t} />
            <FloatingActions whatsapp={whatsapp(site.whatsapp, t.whatsapp.greeting)} label={t.whatsapp.label} locale={locale} t={{ chat: chatText(t.chat), enquiry: t.enquiry }} />
          </UiProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
