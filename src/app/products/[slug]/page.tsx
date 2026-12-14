import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  Package,
  ShieldCheck,
  ArrowRight,
  MessageCircle,
  Clock,
  CheckCircle2,
} from "lucide-react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductImageGallery, type ShowcaseImage } from "@/components/ui/ProductImageGallery";
import { EnquiryCTA } from "@/components/ui/EnquiryCTA";
import { prisma } from "@/lib/prisma";
import { PRODUCTS } from "@/data/products";
import { buildLocalizedHref } from "@/i18n/config";
import { getPublicSeoConfig } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

interface ResolvedProductView {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  origin: string;
  variety: string;
  sizeGrading: string;
  qualityParameters: string;
  packagingOptions: string[];
  moq: string;
  containerCapacity: string;
  seasonality: string;
  storageTemperature: string;
  shelfLife: string;
  images: ShowcaseImage[];
  isPlanned?: boolean;
  translationReviewed?: boolean;
}

async function resolveProductBySlug(
  slug: string,
  locale = "en"
): Promise<ResolvedProductView | null> {
  try {
    const dbProduct = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: {
          include: {
            translations:
              locale !== "en" ? { where: { locale } } : false,
          },
        },
        images: { orderBy: { displayOrder: "asc" } },
        translations: locale !== "en" ? { where: { locale } } : false,
      },
    });

    if (dbProduct) {
      const prodTrans = Array.isArray((dbProduct as any).translations)
        ? (dbProduct as any).translations[0]
        : null;
      const catTrans = Array.isArray((dbProduct.category as any)?.translations)
        ? (dbProduct.category as any).translations[0]
        : null;

      return {
        id: dbProduct.id,
        slug: dbProduct.slug,
        name: prodTrans?.name || dbProduct.name,
        category: catTrans?.name || dbProduct.category.name,
        categorySlug: dbProduct.category.slug,
        shortDescription:
          prodTrans?.shortDescription || dbProduct.shortDescription,
        description: prodTrans?.description || dbProduct.description,
        origin: dbProduct.origin,
        variety: prodTrans?.variety || dbProduct.variety,
        sizeGrading: prodTrans?.sizeGrading || dbProduct.sizeGrading,
        qualityParameters: dbProduct.qualityParameters,
        packagingOptions: Array.isArray(dbProduct.packagingOptions)
          ? (dbProduct.packagingOptions as string[])
          : ["20kg / 25kg Leno Mesh Bags"],
        moq: dbProduct.moq,
        containerCapacity: dbProduct.containerCapacity,
        seasonality: dbProduct.seasonality,
        storageTemperature: dbProduct.storageTemperature,
        shelfLife: dbProduct.shelfLife,
        images: dbProduct.images.map((img) => ({
          url: img.url,
          altText: img.altText,
        })),
        isPlanned: dbProduct.isPlanned,
        translationReviewed:
          locale === "en" ? true : Boolean(prodTrans?.isReviewed),
      };
    }
  } catch {
    // Graceful fallback when DB is unavailable
  }

  const staticProduct = PRODUCTS.find((p) => p.slug === slug);
  if (!staticProduct) return null;

  return {
    ...staticProduct,
    images: staticProduct.images.map((url, idx) => ({
      url,
      altText: `${staticProduct.name} — View ${idx + 1}`,
    })),
    translationReviewed: locale === "en",
  };
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const locale = await getLocale();
  const [product, { global }] = await Promise.all([
    resolveProductBySlug(params.slug, locale),
    getPublicSeoConfig(),
  ]);
  if (!product) {
    return { title: "Product Not Found" };
  }
  const baseUrl = (global.siteUrl || "https://www.mohanlalexim.com").replace(/\/+$/, "");
  const canonical = `${baseUrl}/products/${params.slug}`;
  const title = `${product.name} | Mohanlal & Sons Exim Private Limited`;
  return {
    title,
    description: product.shortDescription,
    alternates: { canonical },
    openGraph: {
      title,
      description: product.shortDescription,
      url: canonical,
      type: "website",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const locale = await getLocale();
  const t = await getTranslations("Products");
  const tNav = await getTranslations("Nav");
  const tCommon = await getTranslations("Common");
  const localize = (href: string) => buildLocalizedHref(href, locale);

  const product = await resolveProductBySlug(params.slug, locale);

  if (!product) {
    notFound();
  }

  const relatedProducts = PRODUCTS.filter(
    (p) => p.categorySlug === product.categorySlug && p.slug !== product.slug
  ).slice(0, 3);

  const whatsappMessage = encodeURIComponent(
    `Hello Mohanlal & Sons Exim Private Limited. I am interested in importing ${product.name} and would like to receive product specifications and an export quotation.`
  );
  const whatsappUrl = `https://wa.me/918871029820?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      {/* Top Breadcrumb & Title Section */}
      <div className="bg-brand-primary text-white py-6 border-b border-brand-secondary/40">
        <MainContainer>
          <Breadcrumb
            items={[
              { label: tNav("home"), href: localize("/") },
              { label: tNav("products"), href: localize("/products") },
              { label: product.name, current: true },
            ]}
            className="text-white/70 mb-2"
          />
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-start">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <Badge variant="primary" className="bg-white/10 text-brand-accent border-white/20">
                  {product.category}
                </Badge>
                {product.isPlanned && (
                  <Badge variant="accent">{tCommon("plannedProduct")}</Badge>
                )}
                {locale !== "en" && !product.translationReviewed && (
                  <Badge variant="warning" className="bg-amber-400/20 text-amber-100 border-amber-300/30">
                    {tCommon("draftTranslationBadge")}
                  </Badge>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                {product.name}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <Link href={localize(`/get-a-quote?product=${encodeURIComponent(product.name)}`)}>
                <Button variant="accent" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  {t("requestQuotationShort")}
                </Button>
              </Link>
            </div>
          </div>
        </MainContainer>
      </div>

      <main className="flex-1 py-12 sm:py-16">
        <MainContainer>
          {/* Main Product Showcase Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 mb-16 text-start">
            {/* Gallery Column (5 Cols) */}
            <div className="lg:col-span-5 space-y-4">
              <ProductImageGallery
                images={product.images}
                productName={product.name}
                origin={product.origin}
              />

              {/* Sourcing & Compliance Guarantee Card */}
              <div className="brand-card p-5 bg-brand-light/30 border-brand-border/80 text-xs text-brand-muted space-y-3">
                <div className="font-bold text-brand-dark flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-primary" />
                  <span>{t("qaTitle")}</span>
                </div>
                <p className="leading-relaxed">
                  {t("qaDesc")}
                </p>
                <div className="flex items-center gap-2 text-brand-dark font-medium pt-1">
                  <Clock className="h-3.5 w-3.5 text-brand-accent" />
                  <span>{t("turnaround")}</span>
                </div>
              </div>
            </div>

            {/* Overview & Quick Highlights (7 Cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-2 block">
                  {t("detailOverview")}
                </span>
                <p className="text-base sm:text-lg text-brand-dark font-medium leading-relaxed mb-4">
                  {product.shortDescription}
                </p>
                <p className="text-xs sm:text-sm text-brand-muted leading-relaxed mb-6">
                  {product.description}
                </p>

                {/* 4 Key Highlight Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                  <div className="brand-card p-3.5 bg-brand-light/40">
                    <span className="text-[10px] uppercase font-bold text-brand-muted block">
                      {t("originCountry")}
                    </span>
                    <span className="text-xs font-bold text-brand-dark mt-0.5 block">
                      {t("india")}
                    </span>
                  </div>

                  <div className="brand-card p-3.5 bg-brand-light/40">
                    <span className="text-[10px] uppercase font-bold text-brand-muted block">
                      {t("minOrderMoq")}
                    </span>
                    <span className="text-xs font-bold text-brand-dark mt-0.5 block line-clamp-1">
                      1 FCL Reefer
                    </span>
                  </div>

                  <div className="brand-card p-3.5 bg-brand-light/40">
                    <span className="text-[10px] uppercase font-bold text-brand-muted block">
                      {t("transitTemp")}
                    </span>
                    <span className="text-xs font-bold text-brand-dark mt-0.5 block line-clamp-1">
                      {product.storageTemperature.split(" ")[0]}
                    </span>
                  </div>

                  <div className="brand-card p-3.5 bg-brand-light/40">
                    <span className="text-[10px] uppercase font-bold text-brand-muted block">
                      {t("commercialSeason")}
                    </span>
                    <span className="text-xs font-bold text-brand-dark mt-0.5 block line-clamp-1">
                      {product.seasonality.split(";")[0]}
                    </span>
                  </div>
                </div>

                {/* Packaging Highlights */}
                <div className="mb-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark mb-2.5 flex items-center gap-1.5">
                    <Package className="h-4 w-4 text-brand-primary" />
                    {t("availablePackaging")}
                  </h4>
                  <ul className="space-y-1.5 text-xs text-brand-muted">
                    {product.packagingOptions.map((opt, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-brand-secondary shrink-0" />
                        <span>{opt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 border-t border-brand-border/80 flex flex-col sm:flex-row items-center gap-3">
                <Link
                  href={localize(`/get-a-quote?product=${encodeURIComponent(product.name)}`)}
                  className="w-full sm:flex-1"
                >
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {t("requestSpecsQuote")}
                  </Button>
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button
                    variant="secondary"
                    size="lg"
                    leftIcon={<MessageCircle className="h-4 w-4 text-emerald-600" />}
                  >
                    {t("discussWhatsapp")}
                  </Button>
                </a>
              </div>
            </div>
          </div>

          {/* Technical Specifications Table */}
          <section className="mb-16 text-start">
            <div className="brand-card overflow-hidden">
              <div className="bg-brand-primary text-white px-6 py-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider">
                    {t("techSpecsTitle")}
                  </h3>
                  <p className="text-xs text-brand-light/80 mt-0.5">
                    {t("techSpecsSubtitle")}
                  </p>
                </div>
                <Badge variant="accent" className="hidden sm:inline-flex">
                  {t("exportCalibrated")}
                </Badge>
              </div>

              <div className="divide-y divide-brand-border text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-brand-bg/50">
                  <span className="font-semibold text-brand-dark">{t("specVariety")}</span>
                  <span className="sm:col-span-2 text-brand-muted">{product.variety}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-brand-bg/50">
                  <span className="font-semibold text-brand-dark">{t("specOrigin")}</span>
                  <span className="sm:col-span-2 text-brand-muted">{product.origin}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-brand-bg/50">
                  <span className="font-semibold text-brand-dark">{t("specSize")}</span>
                  <span className="sm:col-span-2 text-brand-dark font-medium">{product.sizeGrading}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-brand-bg/50">
                  <span className="font-semibold text-brand-dark">{t("specQuality")}</span>
                  <span className="sm:col-span-2 text-brand-muted">{product.qualityParameters}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-brand-bg/50">
                  <span className="font-semibold text-brand-dark">{t("specMoq")}</span>
                  <span className="sm:col-span-2 text-brand-dark font-semibold">{product.moq}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-brand-bg/50">
                  <span className="font-semibold text-brand-dark">{t("specContainer")}</span>
                  <span className="sm:col-span-2 text-brand-muted">{product.containerCapacity}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-brand-bg/50">
                  <span className="font-semibold text-brand-dark">{t("specSeason")}</span>
                  <span className="sm:col-span-2 text-brand-muted">{product.seasonality}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-brand-bg/50">
                  <span className="font-semibold text-brand-dark">{t("specTemp")}</span>
                  <span className="sm:col-span-2 text-brand-secondary font-medium">{product.storageTemperature}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-brand-bg/50">
                  <span className="font-semibold text-brand-dark">{t("specShelfLife")}</span>
                  <span className="sm:col-span-2 text-brand-muted">{product.shelfLife}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="mb-12 text-start">
              <h3 className="text-xl font-bold text-brand-dark mb-6 flex items-center gap-2">
                <span className="h-3 w-1 bg-brand-primary rounded" />
                {t("relatedTitle")}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedProducts.map((rel) => (
                  <ProductCard
                    key={rel.id}
                    slug={rel.slug}
                    name={rel.name}
                    category={rel.category}
                    shortDescription={rel.shortDescription}
                    imageUrl={rel.images[0]}
                    origin={rel.origin}
                    grade={rel.sizeGrading}
                    packaging={rel.packagingOptions[0]}
                    isPlanned={rel.isPlanned}
                  />
                ))}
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

