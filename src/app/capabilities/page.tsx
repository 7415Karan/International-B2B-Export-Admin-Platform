import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import {
  Compass,
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  Truck,
  FileCheck2,
  Sparkles,
  ArrowRight,
  Factory,
  Layers,
  ThermometerSnowflake,
  Globe2,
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
import { getWebsiteContentForPage } from "@/lib/siteConfigServer";
import { getSeoMetadataForPath } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return getSeoMetadataForPath("/capabilities");
}

const OPERATIONAL_CAPABILITIES = [
  {
    icon: Compass,
    title: "1. Direct Agricultural Sourcing",
    tag: "Active Operation",
    description:
      "Deep farmer relationships across prime agricultural clusters in Maharashtra, Madhya Pradesh, Gujarat, and Rajasthan. We eliminate multi-tiered intermediary markups, ensuring fair farm-gate compensation and reliable harvest supply.",
    points: [
      "Field-level harvest monitoring & crop scheduling",
      "Direct procurement from vetted grower networks",
      "Consistent bulk volume aggregation for export scale",
    ],
  },
  {
    icon: Layers,
    title: "2. Post-Harvest Sorting & Grading",
    tag: "Active Operation",
    description:
      "Systematic grading protocols calibrated to international buyer specifications. Produce is sorted by diameter (e.g. 40mm, 50mm+), skin condition, firmness, and moisture level.",
    points: [
      "Mechanical and hand-grading to prevent bruising",
      "Elimination of deformed, damaged, or sprouting bulbs",
      "Uniform size consistency across every export carton or mesh bag",
    ],
  },
  {
    icon: ShieldCheck,
    title: "3. Quality Inspection & Pre-Shipment Audit",
    tag: "Active Operation",
    description:
      "Comprehensive multi-stage quality checks before container stuffing. We verify skin dryness, pest-free integrity, and adherence to destination phytosanitary regulations.",
    points: [
      "Rigorous random batch sampling according to Codex standards",
      "Moisture testing and allicin/solids verification",
      "Official phytosanitary and export inspection coordination",
    ],
  },
  {
    icon: PackageCheck,
    title: "4. Custom Export Packaging",
    tag: "Active Operation",
    description:
      "Specialized export packaging designed to withstand long ocean transits. Proper ventilation, moisture barriers, and sturdy corrugated materials ensure produce arrives in prime market condition.",
    points: [
      "5kg, 10kg, 20kg, 25kg red and yellow Leno mesh bags",
      "Heavy-duty 5-ply & 7-ply export corrugated master cartons",
      "Custom buyer brand labeling and barcoding support",
    ],
  },
  {
    icon: ThermometerSnowflake,
    title: "5. Cold Chain & Reefer Transit Management",
    tag: "Active Operation",
    description:
      "End-to-end refrigerated transport coordination from packing packhouses to maritime container yards and seaports. Real-time temperature dataloggers monitor conditions throughout the voyage.",
    points: [
      "Pre-cooling facilities to remove field heat rapidly",
      "Reefer temperature control (-1°C to +4°C for garlic/onions)",
      "Strict cold-chain continuity during port loading and vessel stowing",
    ],
  },
  {
    icon: FileCheck2,
    title: "6. Export Documentation & Trade Compliance",
    tag: "Active Operation",
    description:
      "Complete handling of statutory export customs clearance, maritime paperwork, and trade documentation required for frictionless customs release at destination ports.",
    points: [
      "Bill of Lading (B/L) and Commercial Invoices",
      "Phytosanitary Certificates & Certificates of Origin (COO)",
      "Fumigation certificates & international inspection reports",
    ],
  },
];

export default async function CapabilitiesPage() {
  const locale = await getLocale();
  const t = await getTranslations("Capabilities");
  const tNav = await getTranslations("Nav");
  const localize = (href: string) => buildLocalizedHref(href, locale);
  const cmsContent = await getWebsiteContentForPage("/capabilities");
  const plannedBlock =
    locale === "en" ? cmsContent.planned_dehydration : undefined;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      {/* Header Banner */}
      <section className="bg-brand-primary text-white py-12 sm:py-16 border-b border-brand-secondary/40 relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <Image
            src="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1600&q=80"
            alt="Agricultural operations"
            fill
            className="object-cover"
          />
        </div>
        <MainContainer className="relative z-10 text-start">
          <Breadcrumb
            items={[
              { label: tNav("home"), href: localize("/") },
              { label: tNav("capabilities"), current: true },
            ]}
            className="text-white/70"
          />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/10 text-brand-accent border border-white/10 mb-3.5">
              <Truck className="h-3.5 w-3.5" />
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
          {/* Operational Capabilities Grid */}
          <section className="mb-20 text-left">
            <SectionHeading
              eyebrow="Core Competencies"
              title="Active Operational Capabilities"
              description="Demonstrated processes currently driving our agricultural supply chains and international buyer fulfillment."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {OPERATIONAL_CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={idx}
                    className="brand-card p-6 flex flex-col justify-between hover:border-brand-accent/50 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="h-11 w-11 rounded-lg bg-brand-light flex items-center justify-center text-brand-primary">
                          <Icon className="h-5 w-5 text-brand-primary" />
                        </div>
                        <Badge variant="primary" dot>
                          {cap.tag}
                        </Badge>
                      </div>

                      <h3 className="text-lg font-bold text-brand-dark mb-2.5">
                        {cap.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-brand-muted leading-relaxed mb-5">
                        {cap.description}
                      </p>
                    </div>

                    <ul className="space-y-2 border-t border-brand-border/70 pt-4 text-xs text-brand-dark">
                      {cap.points.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-brand-secondary shrink-0 mt-0.5" />
                          <span className="text-brand-muted">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Planned Future Facilities: Clearly Demarcated */}
          <section className="mb-16 text-left">
            <div className="brand-card p-8 sm:p-10 bg-white border-brand-accent/40 relative overflow-hidden">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
                <div className="max-w-2xl space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/15 text-[#3B6B0D] text-xs font-semibold border border-brand-accent/35">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Future Expansion • In Planning & Development</span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark tracking-tight">
                    {plannedBlock?.headline ||
                      "Planned Dehydration & Value-Added Agro Processing"}
                  </h2>

                  <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                    {plannedBlock?.body ||
                      "In line with our corporate growth strategy, Mohanlal & Sons Exim Private Limited is developing plans for an industrial-scale food dehydration processing unit. This future facility is designed to convert premium fresh garlic, red onions, tomatoes, and vegetables into long-shelf-life flakes, minced cuts, granules, and powders."}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                    <div className="flex items-center gap-2 text-brand-dark font-medium">
                      <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0" />
                      <span>Planned stainless steel continuous conveyor dryers</span>
                    </div>
                    <div className="flex items-center gap-2 text-brand-dark font-medium">
                      <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0" />
                      <span>Hygienic clean-room sorting & vacuum packaging</span>
                    </div>
                    <div className="flex items-center gap-2 text-brand-dark font-medium">
                      <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0" />
                      <span>Year-round supply security for food manufacturers</span>
                    </div>
                    <div className="flex items-center gap-2 text-brand-dark font-medium">
                      <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0" />
                      <span>Microbial safety adhering to international standards</span>
                    </div>
                  </div>
                </div>

                <div className="bg-brand-light/60 rounded-xl p-6 border border-brand-border lg:w-80 shrink-0 text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-secondary block mb-1">
                    Advance Commercial Interest
                  </span>
                  <h4 className="text-sm font-bold text-brand-dark mb-2">
                    Connect With Our Industrial Desk
                  </h4>
                  <p className="text-xs text-brand-muted leading-relaxed mb-4">
                    Food ingredient importers, seasoning manufacturers, and distributors
                    are invited to submit early volume and technical specifications.
                  </p>
                  <Link href="/get-a-quote?product=Advance%20Dehydration%20Inquiry">
                    <Button variant="accent" size="sm" fullWidth>
                      Submit Technical Requirements
                    </Button>
                  </Link>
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

