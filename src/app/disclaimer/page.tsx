import React from "react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";

export const metadata = {
  title: "Disclaimer | Mohanlal & Sons Exim Private Limited",
  description:
    "Statutory disclaimer regarding agricultural crop availability, market fluctuations, and trade claims.",
};

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      <section className="bg-brand-primary text-white py-12 sm:py-14 border-b border-brand-secondary/40">
        <MainContainer className="text-left">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Disclaimer", current: true },
            ]}
            className="text-white/70 mb-2"
          />
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
            Statutory Disclaimer
          </h1>
          <p className="text-xs sm:text-sm text-brand-light/80 mt-1">
            Important Information Regarding Agricultural Commodity Trade
          </p>
        </MainContainer>
      </section>

      <main className="flex-1 py-12 sm:py-16 text-left">
        <MainContainer size="narrow">
          <div className="brand-card p-6 sm:p-10 bg-white space-y-8 text-xs sm:text-sm text-brand-muted leading-relaxed">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                1. Market Price & Seasonality Fluctuations
              </h2>
              <p>
                Agricultural commodities—including fresh garlic, onions, fruits, and vegetables—are
                naturally vulnerable to weather disruptions, monsoon variations, crop yields, and
                government foreign trade policies (such as minimum export pricing or duty adjustments).
                Information presented on this website does not constitute a guaranteed price quote or
                binding futures commitment. Current prices are confirmed only upon issuance of an official
                proforma invoice with defined validity periods.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                2. Prospective Export Markets & Certifications Notice
              </h2>
              <p>
                References to international destinations (e.g., GCC, Southeast Asia, Europe) illustrate
                target commercial markets of interest and trade capabilities of Mohanlal & Sons Exim
                Private Limited. In compliance with strict company authenticity standards, we do not claim
                unverified historical export volumes or fabricate commercial certifications. Statutory
                registrations and licenses are available for inspection by bona fide prospective buyers.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                3. Planned Processing Facilities
              </h2>
              <p>
                Items labeled as &ldquo;Planned Products&rdquo; (such as dehydrated garlic and onion processing
                lines) represent planned corporate facilities and value-added capabilities currently in
                development. Commercial availability dates will be formally announced upon commissioning.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                4. External Links & Third-Party Platforms
              </h2>
              <p>
                This website may contain links to external portals (such as WhatsApp, Google Maps, or shipping
                lines). Mohanlal & Sons Exim Private Limited assumes no liability for the content, privacy
                practices, or availability of external third-party services.
              </p>
            </div>
          </div>
        </MainContainer>
      </main>

      <PublicFooter />
    </div>
  );
}

