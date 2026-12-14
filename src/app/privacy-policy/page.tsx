import React from "react";
import Image from "next/image";
import { Shield, FileText, CheckCircle2 } from "lucide-react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";

export const metadata = {
  title: "Privacy Policy | Mohanlal & Sons Exim Private Limited",
  description:
    "Privacy Policy for Mohanlal & Sons Exim Private Limited detailing how B2B buyer information and RFQ submissions are processed and protected.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      <section className="bg-brand-primary text-white py-12 sm:py-14 border-b border-brand-secondary/40">
        <MainContainer className="text-left">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Privacy Policy", current: true },
            ]}
            className="text-white/70 mb-2"
          />
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-brand-light/80 mt-1">
            Last Updated: November 2026 | Mohanlal & Sons Exim Private Limited
          </p>
        </MainContainer>
      </section>

      <main className="flex-1 py-12 sm:py-16 text-left">
        <MainContainer size="narrow">
          <div className="brand-card p-6 sm:p-10 bg-white space-y-8 text-xs sm:text-sm text-brand-muted leading-relaxed">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                1. Introduction
              </h2>
              <p>
                Mohanlal & Sons Exim Private Limited (&ldquo;Company&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;,
                or &ldquo;our&rdquo;) is committed to protecting the commercial privacy and personal data of our
                international trade partners, importers, distributors, and website visitors. This Privacy Policy
                explains how we collect, process, and safeguard information submitted via our corporate portal.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                2. Information We Collect
              </h2>
              <p className="mb-2">We collect information strictly necessary to facilitate international B2B agricultural trade:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Contact & Identity Details:</strong> Full name, professional job title, and enterprise name.</li>
                <li><strong>Commercial Communications:</strong> Business email address, telephone numbers, and WhatsApp contact numbers.</li>
                <li><strong>Trade Inquiries (RFQs):</strong> Requested commodity types, target tonnage, discharge ports, packaging preferences, and uploaded specification sheets.</li>
                <li><strong>Technical Diagnostics:</strong> IP address, browser type, and language preference cookies strictly for localization.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                3. How We Use Collected Data
              </h2>
              <p className="mb-2">Your information is used exclusively for legitimate commercial purposes:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Generating proforma invoices, FOB / CIF quotations, and freight estimates.</li>
                <li>Communicating harvest seasonality, availability windows, and inspection certificates.</li>
                <li>Coordinating phytosanitary certifications and export customs clearances.</li>
                <li>Preventing spam and ensuring website security via Cloudflare Turnstile token validation.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                4. Data Protection & Confidentiality
              </h2>
              <p>
                We do not sell, rent, monetize, or publicly disclose corporate trade inquiries to third parties.
                Information is disclosed solely to statutory customs authorities, accredited phytosanitary testing
                laboratories, and appointed maritime shipping lines for container booking.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                5. Contact For Privacy Matters
              </h2>
              <p>
                For questions regarding our privacy practices or to request deletion of your commercial inquiry record,
                contact our corporate desk at <strong>+91 8871029820</strong> or via our website enquiry form.
              </p>
            </div>
          </div>
        </MainContainer>
      </main>

      <PublicFooter />
    </div>
  );
}

