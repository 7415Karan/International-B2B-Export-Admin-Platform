import React from "react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";

export const metadata = {
  title: "Cookie Policy | Mohanlal & Sons Exim Private Limited",
  description:
    "Cookie policy explaining how cookies and localization preferences are utilized on the corporate portal of Mohanlal & Sons Exim Private Limited.",
};

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      <section className="bg-brand-primary text-white py-12 sm:py-14 border-b border-brand-secondary/40">
        <MainContainer className="text-left">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Cookie Policy", current: true },
            ]}
            className="text-white/70 mb-2"
          />
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
            Cookie Policy
          </h1>
          <p className="text-xs sm:text-sm text-brand-light/80 mt-1">
            Understanding How We Use Cookies & Local Preferences
          </p>
        </MainContainer>
      </section>

      <main className="flex-1 py-12 sm:py-16 text-left">
        <MainContainer size="narrow">
          <div className="brand-card p-6 sm:p-10 bg-white space-y-8 text-xs sm:text-sm text-brand-muted leading-relaxed">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                1. What Are Cookies?
              </h2>
              <p>
                Cookies are small text files placed on your computer or mobile device when you browse
                our website. They are widely used to make websites work efficiently, remember your preferred
                browsing language, and provide security checks.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                2. Categories of Cookies We Use
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Strictly Necessary Cookies:</strong> Essential for core website operations,
                  navigation, secure CSRF token validation, and submitting RFQ forms.
                </li>
                <li>
                  <strong>Preference & Localization Cookies:</strong> We support 10 international languages.
                  These cookies remember your selected language (e.g. English, Arabic, French, Hindi) and RTL
                  reading orientation across visits.
                </li>
                <li>
                  <strong>Security & Anti-Bot Cookies:</strong> Used by Cloudflare Turnstile to verify genuine
                  human buyers and prevent automated spam bots from disrupting our enquiry infrastructure.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                3. Third-Party Tracking & Advertising
              </h2>
              <p>
                Mohanlal & Sons Exim Private Limited does not deploy invasive behavioral advertising cookies,
                cross-site user tracking pixels, or data-brokering widgets.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                4. Managing Cookie Preferences
              </h2>
              <p>
                You can configure or block cookies at any time through your browser settings. However, disabling
                essential cookies may affect the language selector or submission of RFQ documents.
              </p>
            </div>
          </div>
        </MainContainer>
      </main>

      <PublicFooter />
    </div>
  );
}

