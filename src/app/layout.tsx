import type { Metadata } from "next";
import Script from "next/script";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import "./globals.css";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { SiteSettingsProvider } from "@/components/providers/SiteSettingsContext";
import { getPublicSiteSettings } from "@/lib/siteConfigServer";
import {
  buildSafeUrl,
  getPublicSeoConfig,
  getSeoMetadataForPath,
} from "@/lib/seoServer";
import { getLocaleDirection } from "@/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  const [homeMeta, { global }] = await Promise.all([
    getSeoMetadataForPath("/"),
    getPublicSeoConfig(),
  ]);

  return {
    ...homeMeta,
    metadataBase: buildSafeUrl(global.siteUrl),
    authors: [{ name: "Mohanlal & Sons Exim Private Limited" }],
    icons: {
      icon: "/favicon.png",
      apple: "/favicon.png",
    },
    verification: global.googleSiteVerification
      ? { google: global.googleSiteVerification }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, messages, siteSettings, seoConfig] = await Promise.all([
    getLocale(),
    getMessages(),
    getPublicSiteSettings(),
    getPublicSeoConfig(),
  ]);
  const dir = getLocaleDirection(locale);
  const rawGaId = seoConfig.global.gaMeasurementId || "";
  const gaId = /^G-[A-Z0-9]{4,20}$/i.test(rawGaId) ? rawGaId : "";

  return (
    <html lang={locale} dir={dir}>
      <body className="min-h-screen bg-brand-bg text-brand-dark antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <SiteSettingsProvider settings={siteSettings}>
            {children}
            <WhatsAppButton />
          </SiteSettingsProvider>
        </NextIntlClientProvider>

        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
