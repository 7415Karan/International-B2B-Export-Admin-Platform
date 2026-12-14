import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import {
  Globe2,
  MapPin,
  Ship,
  Truck,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Anchor,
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
import { getPublicSiteSettings } from "@/lib/siteConfigServer";
import { getSeoMetadataForPath } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return getSeoMetadataForPath("/export-markets");
}

export default async function ExportMarketsPage() {
  const locale = await getLocale();
  const t = await getTranslations("ExportMarkets");
  const tNav = await getTranslations("Nav");
  const localize = (href: string) => buildLocalizedHref(href, locale);
  const settings = await getPublicSiteSettings();

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      {/* Header Banner */}
      <section className="bg-brand-primary text-white py-12 sm:py-16 border-b border-brand-secondary/40 relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <Image
            src="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1600&q=80"
            alt="International shipping"
            fill
            className="object-cover"
          />
        </div>
        <MainContainer className="relative z-10 text-start">
          <Breadcrumb
            items={[
              { label: tNav("home"), href: localize("/") },
              { label: tNav("exportMarkets"), current: true },
            ]}
            className="text-white/70"
          />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/10 text-brand-accent border border-white/10 mb-3.5">
              <Globe2 className="h-3.5 w-3.5" />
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
          {/* Interactive Visual World Map Section */}
          <section className="mb-20 text-left">
            <div className="brand-card p-6 sm:p-10 bg-white border-brand-border">
              <div className="max-w-3xl mb-8">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-2 block">
                  Geographic Sourcing & Destination Overview
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3">
                  India as Origin • Global Prospective Corridors
                </h2>
                <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                  Our strategic supply origin is situated in India, operating strictly via
                  <strong> overland road and maritime sea export routes</strong> (no air freight), with
                  direct highway access to primary deep-water international container terminals along the
                  coastline and regional land corridors.
                </p>
              </div>

              {/* Styled SVG Vector Map Representation */}
              <div className="relative w-full rounded-2xl bg-brand-primary p-6 sm:p-10 text-white overflow-hidden shadow-elevated">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-brand-secondary/40">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-brand-secondary flex items-center justify-center text-brand-accent font-extrabold text-base border border-brand-accent/40">
                      IN
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white uppercase tracking-wider block">
                        Origin Sourcing Hub
                      </span>
                      <span className="text-sm font-extrabold text-brand-accent">
                        Republic of India (Prime Agro Belts)
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/10">
                      <span className="h-2 w-2 rounded-full bg-brand-accent" />
                      Home Country / Origin
                    </span>
                    <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/10">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      Prospective Target Markets
                    </span>
                  </div>
                </div>

                {/* Regional Route Flow Visual */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <div className="font-bold text-brand-accent mb-1 flex items-center gap-1.5">
                      <Ship className="h-4 w-4" />
                      <span>Route 1: Arabian Gulf</span>
                    </div>
                    <div className="text-white/90 font-medium">India &rarr; UAE & Saudi Ports</div>
                    <p className="text-white/60 text-[11px] mt-2">
                      Shortest transit: 3–5 days. Fresh garlic, onion, and pomegranate reefer containers.
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <div className="font-bold text-brand-accent mb-1 flex items-center gap-1.5">
                      <Ship className="h-4 w-4" />
                      <span>Route 2: Southeast Asia</span>
                    </div>
                    <div className="text-white/90 font-medium">India &rarr; Malaysia, Thailand, Singapore</div>
                    <p className="text-white/60 text-[11px] mt-2">
                      Transit: 6–10 days. Year-round supply of 40mm+ garlic and medium red onions.
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <div className="font-bold text-brand-accent mb-1 flex items-center gap-1.5">
                      <Ship className="h-4 w-4" />
                      <span>Route 3: Europe & Med</span>
                    </div>
                    <div className="text-white/90 font-medium">India &rarr; Rotterdam, Piraeus, Genoa</div>
                    <p className="text-white/60 text-[11px] mt-2">
                      Transit: 18–24 days. MRL-tested produce and prospective dehydrated commodities.
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <div className="font-bold text-brand-accent mb-1 flex items-center gap-1.5">
                      <Truck className="h-4 w-4" />
                      <span>Route 4: Overland Road</span>
                    </div>
                    <div className="text-white/90 font-medium">Domestic &amp; Cross-Border Road</div>
                    <p className="text-white/60 text-[11px] mt-2">
                      {settings.roadCorridorsNote}
                    </p>
                  </div>
                </div>

                {/* Explicit Compliance Notice adhering to brief */}
                <div className="mt-8 pt-6 border-t border-brand-secondary/40 text-[11px] text-white/70 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
                  <span>
                    <strong>Statutory Accuracy Notice:</strong> Regions and destinations shown above
                    represent commercial target markets and markets of interest for Mohanlal & Sons Exim
                    Private Limited. We do not claim countries are active historical export destinations
                    unless substantiated by confirmed commercial contracts.
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Prospective Target Markets Detailed Breakdown */}
          <section className="mb-20 text-left">
            <SectionHeading
              eyebrow="Market Segmentation"
              title="Target Regions & Maritime Discharge Ports"
              description="Review typical sea transit durations and commodity demand profiles across our key prospective export destinations."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {settings.exportTargetRegions.map((regionItem, idx) => (
                <div
                  key={idx}
                  className="brand-card p-6 flex flex-col justify-between hover:border-brand-accent/50 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-bold text-brand-dark">{regionItem.region}</h3>
                      <Badge variant="secondary">{regionItem.status}</Badge>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="font-bold text-brand-dark block mb-0.5">
                          Discharge Seaports:
                        </span>
                        <span className="text-brand-muted">{regionItem.ports}</span>
                      </div>

                      <div>
                        <span className="font-bold text-brand-dark block mb-0.5">
                          Demand Focus:
                        </span>
                        <span className="text-brand-muted">{regionItem.focus}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-brand-border/70 flex items-center justify-between text-xs">
                    <span className="text-brand-muted">Transit Duration:</span>
                    <span className="font-bold text-brand-secondary">{regionItem.transitDays}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Sourcing Hubs & Maritime Port Gateways in India */}
          <section className="mb-12 text-left">
            <div className="brand-card p-8 bg-brand-light/30 border-brand-border">
              <div className="max-w-2xl mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-1 block">
                  Logistics Infrastructure
                </span>
                <h3 className="text-xl font-bold text-brand-dark mb-2">
                  Indian Seaport Gateways
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Our cargo dispatches are coordinated through India&apos;s most advanced
                  container seaports equipped with high-throughput Reefer monitoring and
                  customs inspection facilities.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {settings.indianSeaports.map((hub, idx) => (
                  <div key={idx} className="bg-white rounded-xl border border-brand-border p-5">
                    <div className="flex items-center gap-2 mb-2 text-brand-primary">
                      <Anchor className="h-4 w-4 text-brand-accent" />
                      <h4 className="text-sm font-bold text-brand-dark">{hub.name}</h4>
                    </div>
                    <span className="text-[11px] font-semibold text-brand-secondary block mb-2">
                      {hub.location}
                    </span>
                    <p className="text-xs text-brand-muted leading-relaxed">
                      {hub.role}
                    </p>
                  </div>
                ))}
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

