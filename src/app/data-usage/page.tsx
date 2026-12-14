import React from "react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ShieldCheck, Lock, CheckCircle2, FileText } from "lucide-react";

export const metadata = {
  title: "Website Enquiry & Data Usage Notice | Mohanlal & Sons Exim Private Limited",
  description:
    "Notice explaining how B2B enquiry data, commercial requests, and trade specifications are processed and managed.",
};

export default function DataUsageNoticePage() {
  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      <section className="bg-brand-primary text-white py-12 sm:py-14 border-b border-brand-secondary/40">
        <MainContainer className="text-left">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Data Usage Notice", current: true },
            ]}
            className="text-white/70 mb-2"
          />
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
            Website Enquiry & Data Usage Notice
          </h1>
          <p className="text-xs sm:text-sm text-brand-light/80 mt-1">
            Transparency in Commercial Data Collection & B2B Inquiry Processing
          </p>
        </MainContainer>
      </section>

      <main className="flex-1 py-12 sm:py-16 text-left">
        <MainContainer size="narrow">
          <div className="brand-card p-6 sm:p-10 bg-white space-y-8 text-xs sm:text-sm text-brand-muted leading-relaxed">
            <div className="p-4 rounded-xl bg-brand-light/40 border border-brand-border flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-brand-primary shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-brand-dark block text-sm">
                  Commercial Confidentiality Guarantee
                </span>
                <span className="text-xs text-brand-muted leading-normal">
                  All trade inquiries, destination port requests, packaging preferences, and volume specifications
                  submitted to Mohanlal & Sons Exim Private Limited are treated with strict corporate confidentiality.
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                1. Purpose of This Notice
              </h2>
              <p>
                This notice explains precisely how data submitted through our Request for Quotation (RFQ)
                engine, contact forms, and direct communication channels is handled, stored, and utilized
                by our international trading desk.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                2. Lifecycle of a Submitted Enquiry
              </h2>
              <ol className="list-decimal pl-5 space-y-2">
                <li>
                  <strong>Submission & Reference Generation:</strong> When you submit an enquiry, our system
                  records your inputs, timestamps the submission, and creates a unique commercial reference number
                  (e.g., MLE-RFQ-2026-XXXX).
                </li>
                <li>
                  <strong>Database Storage:</strong> Your data is stored securely in our enterprise PostgreSQL database
                  behind restricted server-side firewalls.
                </li>
                <li>
                  <strong>Internal Routing:</strong> An automated dispatch alert is sent to our sales directors and
                  procurement specialists to verify crop seasonality and calculate sea freight / FOB charges.
                </li>
                <li>
                  <strong>Commercial Communication:</strong> We initiate direct correspondence with your authorized
                  contact person via business email, phone, or verified WhatsApp to discuss contract specifics.
                </li>
              </ol>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                3. Access Controls & Administrative Audit Logs
              </h2>
              <p>
                Only authorized company personnel with role-based administrative credentials have access to
                enquiry details. All administrative actions (status updates, notes, export to CSV/Excel) are
                audited and logged to maintain strict data integrity.
              </p>
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-bold text-brand-dark mb-3">
                4. Data Retention & Erasure
              </h2>
              <p>
                Enquiry records are retained for historical audit trails, tax compliance, and recurring seasonal
                contract reviews. You may request the verification, correction, or deletion of your commercial
                records at any time by contacting our trade desk.
              </p>
            </div>
          </div>
        </MainContainer>
      </main>

      <PublicFooter />
    </div>
  );
}

