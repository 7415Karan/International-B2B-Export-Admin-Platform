import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ShieldCheck,
  CheckCircle2,
  FileCheck2,
  Award,
  Layers,
  Thermometer,
  AlertCircle,
  Clock,
  ArrowRight,
  Sparkles,
  ExternalLink,
} from "lucide-react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EnquiryCTA } from "@/components/ui/EnquiryCTA";
import { buildLocalizedHref } from "@/i18n/config";
import {
  getPublicCertificates,
  getWebsiteContentForPage,
} from "@/lib/siteConfigServer";
import { getSeoMetadataForPath } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return getSeoMetadataForPath("/quality");
}

const QUALITY_STAGES = [
  {
    step: "01",
    title: "Farm-Gate Selection & Pre-Harvest Check",
    description:
      "Direct evaluation of garlic and onion fields before harvesting. We inspect bulb maturity, skin cure status, leaf health, and ensure freedom from fungal or waterlogging stress.",
  },
  {
    step: "02",
    title: "Post-Harvest Curing & Soil Cleaning",
    description:
      "Natural curing in well-ventilated dry environments to solidify the outer papery skin. Roots and tops are clipped cleanly, and loose soil is removed mechanically or by soft air brushing.",
  },
  {
    step: "03",
    title: "Calibrated Sizing & Mechanical Sorting",
    description:
      "Sorting into calibrated millimeter bands (e.g. 40mm+, 45-60mm, 50mm+) using calibrated screens. Strict rejection of double cloves, flat bulbs, mechanical cuts, or green sprouts.",
  },
  {
    step: "04",
    title: "Packing Inspection & Weight Verification",
    description:
      "Accurate weight calibration (tare weight compensation for transit moisture loss). Insertion into breathable, UV-stabilized Leno mesh bags or 5-ply export master cartons.",
  },
  {
    step: "05",
    title: "Pre-Cooling & Cold Chain Continuity",
    description:
      "Rapid reduction of ambient field heat prior to Reefer container stuffing. Continuous data-logged monitoring maintains precise set temperatures (-1°C to +4°C) through seaport transit.",
  },
  {
    step: "06",
    title: "Statutory Phytosanitary & Port Clearance",
    description:
      "Inspected and certified by plant quarantine authorities before container sealing. Phytosanitary certificates and fumigation documentation issued per destination country requirements.",
  },
];

export default async function QualityPage() {
  const locale = await getLocale();
  const t = await getTranslations("Quality");
  const tNav = await getTranslations("Nav");
  const localize = (href: string) => buildLocalizedHref(href, locale);
  const [certificates, cmsContent] = await Promise.all([
    getPublicCertificates(),
    getWebsiteContentForPage("/quality"),
  ]);
  const philosophyBlock = locale === "en" ? cmsContent.philosophy : undefined;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      {/* Header Banner */}
      <section className="bg-brand-primary text-white py-12 sm:py-16 border-b border-brand-secondary/40 relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <Image
            src="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1600&q=80"
            alt="Quality inspection"
            fill
            className="object-cover"
          />
        </div>
        <MainContainer className="relative z-10 text-start">
          <Breadcrumb
            items={[
              { label: tNav("home"), href: localize("/") },
              { label: tNav("quality"), current: true },
            ]}
            className="text-white/70"
          />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/10 text-brand-accent border border-white/10 mb-3.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t("heroBadge")}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-4">
              {t("heroTitle")}
            </h1>
            <p className="text-sm sm:text-base text-brand-light/90 leading-relaxed max-w-2xl">
              {t("heroSubtitle")}
            </p>
          </div>
        </MainContainer>
      </section>

      <main className="flex-1 py-14 sm:py-20">
        <MainContainer>
          {/* Quality Philosophy */}
          <section className="mb-20 text-left">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary">
                  Our Quality Assurance Commitment
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark tracking-tight">
                  {philosophyBlock?.headline ||
                    "Zero Compromise on International Food Specifications"}
                </h2>
                <p className="text-sm sm:text-base text-brand-muted leading-relaxed">
                  {philosophyBlock?.body ||
                    "International buyers in the UAE, Saudi Arabia, Europe, and Southeast Asia require fresh produce that withstands maritime transit while retaining crisp texture, rich pungency, and natural shelf-life."}
                </p>
                <p className="text-sm text-brand-muted leading-relaxed">
                  At <strong>Mohanlal & Sons Exim Private Limited</strong>, every container
                  load is inspected against precise physical parameters: bulb diameter,
                  skin color, clove count, moisture content, tare weight allowances,
                  and complete freedom from pest infestation.
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="brand-card p-4 bg-brand-light/40">
                    <span className="text-xs font-bold text-brand-primary block">
                      Uniform Size Calibration
                    </span>
                    <span className="text-xs text-brand-muted mt-1 block">
                      Exact millimeter bands matching destination contract specs.
                    </span>
                  </div>
                  <div className="brand-card p-4 bg-brand-light/40">
                    <span className="text-xs font-bold text-brand-primary block">
                      Transit Moisture Control
                    </span>
                    <span className="text-xs text-brand-muted mt-1 block">
                      Pre-cooled containers prevent weight loss and mold formation.
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-brand-border shadow-card bg-brand-light">
                  <Image
                    src="https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=1000&q=80"
                    alt="Onion sorting and quality inspection"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white text-left">
                    <div className="text-xs font-bold text-brand-accent uppercase tracking-wider mb-1">
                      Multi-Stage Quality Inspection
                    </div>
                    <div className="text-xs text-white/90">
                      Hand-inspected produce sorted into ventilated export mesh bags and corrugated cartons.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6-Step Quality Inspection Protocol */}
          <section className="mb-20 text-left">
            <SectionHeading
              eyebrow="Systematic Process"
              title="6-Stage Export Quality Workflow"
              description="From farm fields to container sealing at Indian seaports, our quality control is unbroken at every stage."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {QUALITY_STAGES.map((stg) => (
                <div
                  key={stg.step}
                  className="brand-card p-6 flex flex-col justify-between hover:border-brand-accent/50 transition-all"
                >
                  <div>
                    <span className="text-2xl font-black text-brand-accent/80 block mb-2 font-mono">
                      {stg.step}
                    </span>
                    <h3 className="text-base font-bold text-brand-dark mb-2">
                      {stg.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                      {stg.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Certificates & Regulatory Registrations Gallery */}
          <section className="mb-12 text-left">
            <div className="brand-card p-8 sm:p-10 bg-white border-brand-border">
              <div className="max-w-2xl mb-8">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-2 block">
                  Regulatory Compliance & Trade Framework
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-brand-dark mb-2">
                  Certificates & Regulatory Registrations
                </h3>
                <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                  We adhere strictly to statutory export laws of India and import regulations
                  of destination territories. In compliance with strict company authenticity
                  rules, only verified licenses and regulatory authorities are referenced.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="rounded-xl border border-brand-border p-5 bg-brand-light/20 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <FileCheck2 className="h-5 w-5 text-brand-primary shrink-0" />
                        <Badge variant="primary" dot>{cert.status}</Badge>
                      </div>
                      <h4 className="text-sm font-bold text-brand-dark mb-1">
                        {cert.title}
                      </h4>
                      <p className="text-[11px] font-semibold text-brand-secondary mb-2">
                        {cert.issuingAuthority}
                      </p>
                      <p className="text-xs text-brand-muted leading-relaxed">
                        {cert.validityDetails}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-brand-border/60 text-[10px] text-brand-muted flex items-center justify-between gap-2">
                      {cert.fileUrl ? (
                        <a
                          href={cert.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-accent transition-colors"
                        >
                          <span>View Official Document</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span>
                          Official document copies furnished to authenticated buyers upon commercial quotation.
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Strict Notice adhering to master instruction */}
              <div className="mt-8 p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Document Authenticity Guarantee:</span>
                  Mohanlal & Sons Exim Private Limited operates with total transparency. We do not display
                  unverified third-party logos or invent compliance claims. All statutory registrations, test
                  certificates, and laboratory residue analyses are shared directly with verified trade counterparties.
                </div>
              </div>
            </div>
          </section>
        </MainContainer>
      </main>

      <EnquiryCTA />
      <PublicFooter />
    </div>
  );
}

