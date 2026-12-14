import React from "react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";

export const metadata = {
  title: "Terms & Conditions | Mohanlal & Sons Exim Private Limited",
  description:
    "Terms and conditions governing the use of the corporate website and international commercial trade inquiries for Mohanlal & Sons Exim Private Limited.",
};

export default function TermsAndConditionsPage() {
  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      <section className="bg-brand-primary text-white py-12 sm:py-14 border-b border-brand-secondary/40">
        <MainContainer className="text-left">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Terms & Conditions", current: true },
            ]}
            className="text-white/70 mb-2"
          />
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
            Terms & Conditions
          </h1>
          <p className="text-xs sm:text-sm text-brand-light/80 mt-1">
            Governing B2B Inquiries & Corporate Website Usage
          </p>
        </MainContainer>
      </section>

      <main className="flex-1 py-12 sm:py-16 text-left">
        <MainContainer size="narrow">
          <div className="brand-card p-6 sm:p-10 bg-white space-y-8 text-xs sm:text-sm text-brand-muted leading-relaxed">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing this corporate portal or transmitting an RFQ enquiry, you agree
                to be bound by these Terms and Conditions and all applicable Indian foreign trade
                and maritime regulations.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                2. Nature of Website Information & Non-Binding Quotes
              </h2>
              <p>
                All product descriptions, seasonal availability tables, caliber size indications,
                and pricing estimates displayed on this website or communicated via digital RFQ
                are exploratory and non-binding invitations to treat. A legally binding trade
                commitment arises solely upon the mutual execution of a formal Sales Contract,
                Proforma Invoice, and receipt of agreed commercial Letter of Credit (L/C) or advance terms.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                3. Agricultural Commodities & Quality Tolerance
              </h2>
              <p>
                Fresh agricultural produce is subject to natural variations in bulb sizing, natural
                skin pigmentation, and transit moisture perspiration (typically ±2% to 5% depending
                on sea transit duration and ventilation). Certified surveyor reports issued at
                Indian stuffing ports establish statutory conformity with the agreed contract.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                4. Intellectual Property
              </h2>
              <p>
                The name &ldquo;Mohanlal & Sons Exim Private Limited&rdquo;, company logos, website
                source code, product catalogs, and custom technical specification tables are protected
                under Indian and international intellectual property laws. Unauthorized reproduction is strictly prohibited.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                5. Jurisdiction & Dispute Resolution
              </h2>
              <p>
                These terms shall be governed by and construed in accordance with the laws of India.
                Any legal proceeding arising out of website usage or preliminary trade inquiries shall
                be subject to the exclusive jurisdiction of the competent courts in India.
              </p>
            </div>
          </div>
        </MainContainer>
      </main>

      <PublicFooter />
    </div>
  );
}

