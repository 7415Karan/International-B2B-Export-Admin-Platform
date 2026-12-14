import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ShieldCheck,
  Target,
  Compass,
  HeartHandshake,
  CheckCircle2,
  Users,
  Building2,
  FileText,
  ArrowRight,
  Award,
} from "lucide-react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EnquiryCTA } from "@/components/ui/EnquiryCTA";
import { getPublicSiteSettings, getWebsiteContentForPage } from "@/lib/siteConfigServer";
import { getSeoMetadataForPath } from "@/lib/seoServer";

export const dynamic = "force-dynamic";
import { buildLocalizedHref } from "@/i18n/config";

export function generateMetadata() {
  return getSeoMetadataForPath("/about");
}

const CORE_VALUES = [
  {
    title: "Trust",
    desc: "Uncompromising integrity in our business ethics, trade contracts, commercial documentation, and delivery commitments.",
  },
  {
    title: "Quality",
    desc: "Stringent procurement inspection, farm-level grading, and calibrated sizing to guarantee international food standards.",
  },
  {
    title: "Transparency",
    desc: "Open communication regarding harvest seasonality, crop pricing, transit logistics, and inspection reports.",
  },
  {
    title: "Commitment",
    desc: "Dedication to fulfilling buyer delivery schedules, customized packaging requests, and quality parameters without deviation.",
  },
  {
    title: "Reliability",
    desc: "Consistent supply chains backed by direct farm procurement networks and robust cold chain logistics coordination.",
  },
  {
    title: "Long-term Partnerships",
    desc: "Focusing on sustainable multi-season collaborations with international importers, distributors, and retailers rather than one-off trades.",
  },
];

export default async function AboutPage() {
  const locale = await getLocale();
  const t = await getTranslations("About");
  const tNav = await getTranslations("Nav");
  const localize = (href: string) => buildLocalizedHref(href, locale);
  const [settings, cmsContent] = await Promise.all([
    getPublicSiteSettings(),
    getWebsiteContentForPage("/about"),
  ]);
  const isDefaultAddress =
    !settings.registeredAddress ||
    settings.registeredAddress.includes("To be provided");
  const storyBlock = locale === "en" ? cmsContent.story : undefined;
  const visionBlock = locale === "en" ? cmsContent.vision : undefined;
  const missionBlock = locale === "en" ? cmsContent.mission : undefined;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      {/* Page Header Banner */}
      <section className="bg-brand-primary text-white py-12 sm:py-16 border-b border-brand-secondary/40 relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <Image
            src="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1600&q=80"
            alt="Agricultural harvest"
            fill
            className="object-cover"
          />
        </div>
        <MainContainer className="relative z-10 text-start">
          <Breadcrumb
            items={[
              { label: tNav("home"), href: localize("/") },
              { label: tNav("about"), current: true },
            ]}
            className="text-white/70"
          />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/10 text-brand-accent border border-white/10 mb-3.5">
              <Building2 className="h-3.5 w-3.5" />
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
          {/* Company Overview & Legal Identity */}
          <section className="mb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 text-start space-y-5">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary">
                  {t("whoWeAre")}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark tracking-tight">
                  {t("headline")}
                </h2>
                <p className="text-sm sm:text-base text-brand-muted leading-relaxed">
                  <strong>Mohanlal & Sons Exim Private Limited</strong> is an India-based
                  agricultural trading and export company focused on supplying fresh
                  agricultural produce to domestic and international markets. With
                  a commitment to quality, reliability and responsible sourcing, we
                  aim to connect agricultural producers with global buyers through
                  efficient sourcing, quality management and export-oriented solutions.
                </p>
                <p className="text-sm text-brand-muted leading-relaxed">
                  Our operations are rooted in India&apos;s most fertile agricultural
                  belts, allowing us to maintain direct engagement with growers,
                  enforcing strict grading standards right from the field through
                  to road transport and maritime sea dispatch.
                </p>

                {/* Statutory Identity Card */}
                <div className="brand-card p-5 bg-brand-light/40 border-brand-border/80">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark mb-3 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-brand-primary" />
                    Statutory Corporate Information
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-brand-muted block text-[11px]">Full Legal Entity:</span>
                      <span className="font-semibold text-brand-dark">
                        {settings.companyName}
                      </span>
                    </div>
                    <div>
                      <span className="text-brand-muted block text-[11px]">Country of Incorporation:</span>
                      <span className="font-semibold text-brand-dark">India</span>
                    </div>
                    <div>
                      <span className="text-brand-muted block text-[11px]">Nature of Business:</span>
                      <span className="font-semibold text-brand-dark">
                        Agricultural Produce Trading & International Export
                      </span>
                    </div>
                    <div>
                      <span className="text-brand-muted block text-[11px]">Registered Office:</span>
                      <span
                        className={`font-semibold block ${isDefaultAddress ? "italic text-brand-muted" : "text-brand-dark"
                          }`}
                      >
                        {settings.registeredAddress || "[To be provided, India]"}
                      </span>
                    </div>
                    {settings.cinNumber &&
                      !settings.cinNumber.toLowerCase().includes("pending") && (
                        <div className="sm:col-span-2">
                          <span className="text-brand-muted block text-[11px]">
                            Corporate Identification Number (CIN):
                          </span>
                          <span className="font-semibold text-brand-dark font-mono" dir="ltr">
                            {settings.cinNumber}
                          </span>
                        </div>
                      )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-brand-border shadow-elevated bg-brand-light">
                  <Image
                    src="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1000&q=80"
                    alt="Fresh Garlic harvesting"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white text-left">
                    <div className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-1">
                      Direct Farm-Gate Procurement
                    </div>
                    <div className="text-xs text-white/90">
                      Sourcing superior fresh garlic, red onion, and seasonal produce directly from Indian farmer clusters.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Our Story */}
          <section className="mb-20 bg-white rounded-2xl border border-brand-border p-8 sm:p-12 text-left">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-2 block">
                Heritage & Foundation
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-4">
                {storyBlock?.headline || "The Story Behind Mohanlal & Sons"}
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-brand-muted leading-relaxed">
                {storyBlock?.body ? (
                  storyBlock.body
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((para, i) => <p key={i}>{para}</p>)
                ) : (
                  <>
                    <p>
                      The inspiration behind the name <em>Mohanlal & Sons</em> reflects a
                      generational dedication to agricultural integrity, traditional
                      values of trust, and the enduring aspiration to bring India&apos;s
                      agricultural bounty to discerning international consumers.
                    </p>
                    <p>
                      From foundational trading relationships at the regional level, the
                      enterprise has strategically transformed into a modern, export-oriented
                      corporation. By combining timeless principles of honest weight, fair
                      grower pricing, and reliable delivery with modern post-harvest
                      technology, refrigerated logistics, and international trade compliance,
                      Mohanlal & Sons Exim Private Limited represents a progressive force
                      in Indian agricultural exports.
                    </p>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Vision & Mission */}
          <section className="mb-20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
              <div className="brand-card p-8 bg-brand-primary text-white flex flex-col justify-between">
                <div>
                  <div className="h-12 w-12 rounded-xl bg-brand-secondary flex items-center justify-center text-brand-accent mb-6 border border-brand-accent/30">
                    <Compass className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-2 block">
                    Our Vision
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">
                    {visionBlock?.headline || "Connecting Quality Produce to Global Markets"}
                  </h3>
                  <blockquote className="text-sm sm:text-base text-brand-light/90 italic leading-relaxed border-l-2 border-brand-accent pl-4 my-4">
                    &ldquo;
                    {visionBlock?.body ||
                      "To establish a trusted Indian agricultural export enterprise connecting quality agricultural produce with global markets."}
                    &rdquo;
                  </blockquote>
                </div>
                <p className="text-xs text-brand-light/70 mt-6">
                  Steered toward benchmark excellence in fresh and value-added agricultural trade.
                </p>
              </div>

              <div className="brand-card p-8 bg-white border border-brand-border flex flex-col justify-between">
                <div>
                  <div className="h-12 w-12 rounded-xl bg-brand-light flex items-center justify-center text-brand-primary mb-6">
                    <Target className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-2 block">
                    Our Mission
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-brand-dark mb-4">
                    {missionBlock?.headline || "Reliable Supply Chains & Enduring Partnerships"}
                  </h3>
                  <blockquote className="text-sm sm:text-base text-brand-muted italic leading-relaxed border-l-2 border-brand-primary pl-4 my-4">
                    &ldquo;
                    {missionBlock?.body ||
                      "To create reliable supply chains, maintain consistent product quality, support agricultural producers and develop long-term relationships with domestic and international buyers."}
                    &rdquo;
                  </blockquote>
                </div>
                <p className="text-xs text-brand-muted mt-6">
                  Delivering punctuality, customized export packaging, and transparent specifications.
                </p>
              </div>
            </div>
          </section>

          {/* Core Values */}
          <section className="mb-20 text-left">
            <SectionHeading
              eyebrow="Our Foundational Pillars"
              title="Core Business Values"
              description="The guiding principles that govern our grower relations, quality inspections, and international client correspondence."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CORE_VALUES.map((val, idx) => (
                <div
                  key={idx}
                  className="brand-card p-6 flex flex-col justify-start hover:border-brand-accent/50 transition-all"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="h-2 w-2 rounded-full bg-brand-accent" />
                    <h3 className="text-lg font-bold text-brand-dark">{val.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Leadership / Management Section (Configurable via Admin Settings) */}
          {settings.showLeadership && settings.leadershipProfiles.length > 0 && (
            <section className="mb-12">
              <div className="brand-card p-8 sm:p-10 bg-brand-light/30 border-brand-border text-left">
                <div className="max-w-2xl mb-8">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-2 block">
                    Corporate Governance
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-brand-dark mb-2">
                    Company Leadership & Management
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                    Governed by experienced promoters and agricultural trade professionals.
                    Director profiles and leadership appointments are registered and verifiable.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {settings.leadershipProfiles.map((pos, idx) => (
                    <div key={idx} className="bg-white rounded-xl border border-brand-border p-5 flex flex-col justify-between">
                      <div>
                        <div className="h-10 w-10 rounded-full bg-brand-light flex items-center justify-center text-brand-primary mb-3">
                          <Users className="h-5 w-5" />
                        </div>
                        <Badge variant="secondary" className="mb-2">Leadership Profile</Badge>
                        <h4 className="text-sm font-bold text-brand-dark mb-1">
                          {pos.name}
                        </h4>
                        <p className="text-xs font-medium text-brand-secondary mb-2">
                          {pos.roleTitle}
                        </p>
                        <p className="text-xs text-brand-muted leading-relaxed">
                          {pos.description}
                        </p>
                      </div>
                      <span className="text-[10px] text-brand-muted/70 italic mt-4 block border-t border-brand-border/60 pt-2">
                        * Official credentials provided upon commercial inquiry
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </MainContainer>
      </main>

      <EnquiryCTA />
      <PublicFooter />
    </div>
  );
}

