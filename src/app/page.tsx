import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Globe2,
  PackageCheck,
  Truck,
  Leaf,
  Layers,
} from "lucide-react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { CategoryCard } from "@/components/ui/CategoryCard";
import { EnquiryCTA } from "@/components/ui/EnquiryCTA";
import { buildLocalizedHref } from "@/i18n/config";
import { getWebsiteContentForPage } from "@/lib/siteConfigServer";
import { getSeoMetadataForPath } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return getSeoMetadataForPath("/");
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = await getTranslations("Home");
  const localize = (href: string) => buildLocalizedHref(href, locale);
  const cmsContent = await getWebsiteContentForPage("/");
  const introBlock = locale === "en" ? cmsContent.introduction : undefined;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-brand-primary text-white py-20 lg:py-28">
        {/* Background Image with Dark Green Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1920&q=80"
            alt="Fresh agricultural harvest"
            fill
            priority
            className="object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-primary via-brand-primary/95 to-brand-primary/80" />
        </div>

        <MainContainer className="relative z-10">
          <div className="max-w-3xl text-start">
            {/* Trust Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-brand-accent mb-6">
              <ShieldCheck className="h-4 w-4" />
              <span>{t("heroBadge")}</span>
            </div>

            {/* Master Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6 leading-[1.12]">
              {t("heroTitle")}
            </h1>

            {/* Master Subtitle */}
            <p className="text-base sm:text-lg md:text-xl text-brand-light/90 leading-relaxed mb-8 max-w-2xl">
              {t("heroSubtitle")}
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
              <Link href={localize("/products")}>
                <Button
                  variant="accent"
                  size="lg"
                  fullWidth
                  className="font-bold shadow-gold"
                >
                  {t("exploreProducts")}
                </Button>
              </Link>
              <Link href={localize("/get-a-quote")}>
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  className="bg-white/10 text-white border-white/25 hover:bg-white hover:text-brand-primary"
                >
                  {t("sendEnquiry")}
                </Button>
              </Link>
            </div>

            {/* Key Verified Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-brand-secondary/40 text-xs text-brand-light/80">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0" />
                <span>{t("trust1")}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0" />
                <span>{t("trust2")}</span>
              </div>
              <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                <CheckCircle2 className="h-4 w-4 text-brand-accent shrink-0" />
                <span>{t("trust3")}</span>
              </div>
            </div>
          </div>
        </MainContainer>
      </section>

      {/* Company Introduction Section */}
      <section className="section-padding bg-white">
        <MainContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 text-start">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-brand-light text-brand-secondary border border-brand-border mb-3.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                {t("introEyebrow")}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-brand-dark mb-6 leading-tight">
                {introBlock?.headline || t("introTitle")}
              </h2>
              {introBlock?.body ? (
                <div className="space-y-4 mb-6 text-sm sm:text-base text-brand-muted leading-relaxed">
                  {introBlock.body
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                </div>
              ) : (
                <>
                  <p className="text-base text-brand-muted leading-relaxed mb-4">
                    {t("introBody1")}
                  </p>
                  <p className="text-sm text-brand-muted leading-relaxed mb-6">
                    {t("introBody2")}
                  </p>
                </>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <Link href={localize("/about")}>
                  <Button
                    variant="primary"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {t("readMoreAbout")}
                  </Button>
                </Link>
                <Link href={localize("/capabilities")}>
                  <Button variant="outline">
                    {t("ourCapabilities")}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-brand-border shadow-card bg-brand-light">
                <Image
                  src="https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=1000&q=80"
                  alt="Agricultural grading and sorting"
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-brand-primary/95 backdrop-blur-md rounded-xl p-4 text-white text-start">
                  <div className="text-xs font-bold text-brand-accent uppercase tracking-wider mb-1">
                    {t("sortingTitle")}
                  </div>
                  <div className="text-xs text-brand-light/90">
                    {t("sortingDesc")}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </MainContainer>
      </section>

      {/* Product Categories Section */}
      <section className="section-padding bg-brand-bg border-t border-brand-border">
        <MainContainer>
          <SectionHeading
            eyebrow={t("categoriesEyebrow")}
            title={t("categoriesTitle")}
            description={t("categoriesDesc")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <CategoryCard
              title={t("catGarlic")}
              slug="garlic"
              description={t("catGarlicDesc")}
              imageUrl="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=800&q=80"
              itemCount="40mm - 55mm+"
            />
            <CategoryCard
              title={t("catOnion")}
              slug="onion"
              description={t("catOnionDesc")}
              imageUrl="https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80"
              itemCount="45mm - 60mm+"
            />
            <CategoryCard
              title={t("catFruits")}
              slug="fruits"
              description={t("catFruitsDesc")}
              imageUrl="https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80"
              itemCount="Seasonal Selection"
            />
            <CategoryCard
              title={t("catVegetables")}
              slug="vegetables"
              description={t("catVegetablesDesc")}
              imageUrl="https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80"
              itemCount="Export Calibrated"
            />
            <CategoryCard
              title={t("catDehydrated")}
              slug="dehydrated"
              description={t("catDehydratedDesc")}
              imageUrl="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80"
              isPlanned={true}
            />
            <div className="brand-card p-6 flex flex-col justify-between bg-white text-start">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-2 block">
                  {t("customSpecsEyebrow")}
                </span>
                <h3 className="text-xl font-bold text-brand-dark mb-3">
                  {t("customSpecsTitle")}
                </h3>
                <p className="text-xs sm:text-sm text-brand-muted leading-relaxed mb-6">
                  {t("customSpecsDesc")}
                </p>
              </div>
              <Link href={localize("/get-a-quote")}>
                <Button
                  variant="primary"
                  fullWidth
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  {t("customSpecsBtn")}
                </Button>
              </Link>
            </div>
          </div>
        </MainContainer>
      </section>

      {/* Business Capabilities Section */}
      <section className="section-padding bg-white border-t border-brand-border text-start">
        <MainContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary">
                {t("capEyebrow")}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark tracking-tight">
                {t("capTitle")}
              </h2>
              <p className="text-sm text-brand-muted leading-relaxed">
                {t("capDesc")}
              </p>
              <div className="pt-2">
                <Link href={localize("/capabilities")}>
                  <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    {t("viewCapabilities")}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {[
                { title: "Agricultural Sourcing", desc: "Direct farmer engagement in prime growing regions across India." },
                { title: "Fresh Produce Trading", desc: "Reliable bulk trading for institutional buyers and wholesalers." },
                { title: "Product Inspection & Grading", desc: "Calibrated diameter, skin dryness, and rigorous quality selection." },
                { title: "Packaging & Preparation", desc: "Ventilated mesh bags, corrugated export cartons, and customized branding." },
                { title: "Export Documentation", desc: "Phytosanitary certificates, COO, bill of lading, and customs coordination." },
                { title: "Future Food Processing", desc: "Planned dehydration plant for long-shelf-life flakes and powders." },
              ].map((c, i) => (
                <div key={i} className="brand-card p-4 bg-brand-light/20">
                  <span className="font-bold text-brand-dark block text-sm mb-1">{c.title}</span>
                  <span className="text-brand-muted leading-relaxed">{c.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </MainContainer>
      </section>

      {/* Why Choose Us Section */}
      <section className="section-padding bg-brand-bg border-t border-brand-border">
        <MainContainer>
          <SectionHeading
            eyebrow={t("whyEyebrow")}
            title={t("whyTitle")}
            description={t("whyDesc")}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-start">
            {[
              {
                icon: Leaf,
                title: "Reliable Agricultural Sourcing",
                desc: "Established farmer connections in India's prime agricultural heartlands ensuring steady volume supply.",
              },
              {
                icon: ShieldCheck,
                title: "Quality-Focused Procurement",
                desc: "Rigorous quality checks for size consistency, freshness, dry outer skin, and minimal moisture loss.",
              },
              {
                icon: PackageCheck,
                title: "Export-Oriented Packaging",
                desc: "Custom ventilated mesh bags, corrugated boxes, and moisture-controlled packaging designed for long sea voyages.",
              },
              {
                icon: Truck,
                title: "Competitive B2B Solutions",
                desc: "Direct farm-gate pricing models structured to give international distributors high competitive advantage.",
              },
              {
                icon: Globe2,
                title: "Professional Business Communication",
                desc: "Clear, prompt commercial communication supported across 10 languages for seamless contract negotiation.",
              },
              {
                icon: Layers,
                title: "Long-Term Buyer Relationships",
                desc: "Committed to sustainable supply contracts built upon integrity, consistent grading, and timely dispatch.",
              },
            ].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="brand-card p-6 flex flex-col justify-start hover:border-brand-accent/50 transition-all bg-white"
                >
                  <div className="h-11 w-11 rounded-lg bg-brand-light flex items-center justify-center text-brand-primary mb-4">
                    <Icon className="h-6 w-6 text-brand-primary" />
                  </div>
                  <h3 className="text-base font-bold text-brand-dark mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </MainContainer>
      </section>

      {/* Global Business Vision Section with World Map */}
      <section className="section-padding bg-white border-t border-brand-border text-start">
        <MainContainer>
          <div className="brand-card p-8 sm:p-12 bg-brand-primary text-white overflow-hidden relative shadow-elevated">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 mb-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase bg-white/10 text-brand-accent border border-white/10 mb-3">
                  <Globe2 className="h-3.5 w-3.5" />
                  {t("visionBadge")}
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mb-3">
                  {t("visionTitle")}
                </h2>
                <p className="text-xs sm:text-sm text-brand-light/90 leading-relaxed">
                  {t("visionDesc")}
                </p>
              </div>

              <Link href={localize("/export-markets")} className="shrink-0">
                <Button variant="accent" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  {t("exploreMarkets")}
                </Button>
              </Link>
            </div>

            {/* Geographic Hub Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-brand-secondary/40 text-xs">
              <div className="bg-white/10 rounded-xl p-4 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-brand-accent block mb-1">
                  {t("originHubLabel")}
                </span>
                <span className="font-bold text-white text-sm block mb-1">
                  {t("originHubTitle")}
                </span>
                <span className="text-brand-light/70 text-[11px]">
                  {t("originHubDesc")}
                </span>
              </div>

              <div className="bg-white/10 rounded-xl p-4 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-brand-accent block mb-1">
                  {t("targetRegion1Label")}
                </span>
                <span className="font-bold text-white text-sm block mb-1">
                  {t("targetRegion1Title")}
                </span>
                <span className="text-brand-light/70 text-[11px]">
                  {t("targetRegion1Desc")}
                </span>
              </div>

              <div className="bg-white/10 rounded-xl p-4 border border-white/10">
                <span className="text-[10px] uppercase font-bold text-brand-accent block mb-1">
                  {t("targetRegion2Label")}
                </span>
                <span className="font-bold text-white text-sm block mb-1">
                  {t("targetRegion2Title")}
                </span>
                <span className="text-brand-light/70 text-[11px]">
                  {t("targetRegion2Desc")}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-white/60 italic mt-6 pt-4 border-t border-brand-secondary/40">
              {t("visionDisclaimer")}
            </p>
          </div>
        </MainContainer>
      </section>

      <EnquiryCTA />
      <PublicFooter />
    </div>
  );
}

