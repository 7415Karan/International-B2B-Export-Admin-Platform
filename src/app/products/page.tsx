"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Package, Sparkles } from "lucide-react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ProductCard } from "@/components/ui/ProductCard";
import { SearchInput } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { EnquiryCTA } from "@/components/ui/EnquiryCTA";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { PRODUCTS } from "@/data/products";
import { buildLocalizedHref } from "@/i18n/config";
import { cn } from "@/lib/utils";

interface CatalogProductItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  shortDescription: string;
  variety: string;
  sizeGrading: string;
  origin: string;
  packagingOptions: string[];
  imageUrl: string;
  imageAlt?: string;
  isPlanned?: boolean;
}

const DEFAULT_CATALOG_PRODUCTS: CatalogProductItem[] = PRODUCTS.map((p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  category: p.category,
  categorySlug: p.categorySlug,
  shortDescription: p.shortDescription,
  variety: p.variety,
  sizeGrading: p.sizeGrading,
  origin: p.origin,
  packagingOptions: p.packagingOptions,
  imageUrl: p.images[0],
  imageAlt: `${p.name} — Export Quality Indian Commodity`,
  isPlanned: p.isPlanned,
}));

function ProductsContent() {
  const locale = useLocale();
  const t = useTranslations("Products");
  const tNav = useTranslations("Nav");
  const tHome = useTranslations("Home");
  const searchParams = useSearchParams();
  const catParam = searchParams.get("category") || "all";
  const [selectedCategory, setSelectedCategory] = useState(catParam);
  const [searchQuery, setSearchQuery] = useState("");
  const [catalogProducts, setCatalogProducts] = useState<CatalogProductItem[]>(
    DEFAULT_CATALOG_PRODUCTS
  );

  const categories = [
    { label: tNav("allCommodities"), value: "all" },
    { label: tHome("catGarlic"), value: "garlic" },
    { label: tHome("catOnion"), value: "onion" },
    { label: tHome("catFruits"), value: "fruits" },
    { label: tHome("catVegetables"), value: "vegetables" },
    { label: tHome("catDehydrated"), value: "dehydrated" },
  ];

  useEffect(() => {
    let active = true;
    fetch(`/api/products?limit=50&locale=${encodeURIComponent(locale)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (active && resData?.success && Array.isArray(resData.data) && resData.data.length > 0) {
          const liveItems: CatalogProductItem[] = resData.data
            .filter((p: any) => p.status !== "Draft")
            .map((p: any) => {
              const primaryImg =
                p.images?.find((img: any) => img.isPrimary) || p.images?.[0];
              return {
                id: p.id,
                slug: p.slug,
                name: p.localizedName || p.name,
                category:
                  p.localizedCategoryName ||
                  p.category?.name ||
                  "Agricultural Commodity",
                categorySlug: p.category?.slug || "all",
                shortDescription:
                  p.localizedShortDescription || p.shortDescription,
                variety: p.localizedVariety || p.variety,
                sizeGrading: p.localizedSizeGrading || p.sizeGrading,
                origin: p.origin,
                packagingOptions: Array.isArray(p.packagingOptions)
                  ? p.packagingOptions
                  : ["Export Packaging"],
                imageUrl:
                  primaryImg?.url ||
                  "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=800&q=80",
                imageAlt: primaryImg?.altText || p.localizedName || p.name,
                isPlanned: p.isPlanned,
              };
            });
          if (liveItems.length > 0) {
            setCatalogProducts(liveItems);
          }
        }
      })
      .catch(() => {
        // Fallback to static catalog items
      });
    return () => {
      active = false;
    };
  }, [locale]);

  useEffect(() => {
    if (catParam) {
      setSelectedCategory(catParam);
    }
  }, [catParam]);

  const filteredProducts = useMemo(() => {
    return catalogProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || product.categorySlug === selectedCategory;

      const matchesSearch =
        searchQuery === "" ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.variety.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [catalogProducts, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      {/* Hero Banner */}
      <section className="bg-brand-primary text-white py-12 sm:py-16 border-b border-brand-secondary/40 relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <Image
            src="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1600&q=80"
            alt="Agricultural Commodities"
            fill
            className="object-cover"
          />
        </div>
        <MainContainer className="relative z-10 text-start">
          <Breadcrumb
            items={[
              { label: tNav("home"), href: buildLocalizedHref("/", locale) },
              { label: tNav("products"), current: true },
            ]}
            className="text-white/70"
          />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/10 text-brand-accent border border-white/10 mb-3.5">
              <Package className="h-3.5 w-3.5" />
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

      <main className="flex-1 py-12 sm:py-16">
        <MainContainer>
          {/* Filter & Search Bar */}
          <div className="brand-card p-4 sm:p-5 mb-10 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 table-scrollbar">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={cn(
                      "px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all",
                      isActive
                        ? "bg-brand-primary text-white shadow-subtle"
                        : "bg-brand-light text-brand-dark hover:bg-brand-light/80 border border-brand-border"
                    )}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="w-full md:w-72 shrink-0">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder={t("searchPlaceholder")}
              />
            </div>
          </div>

          {/* Results Summary */}
          <div className="flex items-center justify-between text-xs text-brand-muted mb-6 px-1">
            <span>
              {t("showingPrefix")} <strong className="text-brand-dark">{filteredProducts.length}</strong> {t("exportProductsLabel")}
              {selectedCategory !== "all" && ` ${t("inCategory")} ${categories.find((c) => c.value === selectedCategory)?.label}`}
            </span>
            <span className="hidden sm:inline">
              {t("inspectionNote")}
            </span>
          </div>

          {/* Product Cards Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  slug={prod.slug}
                  name={prod.name}
                  category={prod.category}
                  shortDescription={prod.shortDescription}
                  imageUrl={prod.imageUrl}
                  imageAlt={prod.imageAlt}
                  origin={prod.origin}
                  grade={prod.sizeGrading}
                  packaging={prod.packagingOptions[0]}
                  isPlanned={prod.isPlanned}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title={t("emptyTitle")}
              description={t("emptyDesc")}
              actionLabel={t("emptyReset")}
              onAction={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
            />
          )}

          {/* Note on Future Planned Facilities */}
          <div className="mt-14 brand-card p-6 bg-brand-light/40 border-brand-accent/30 text-start flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="h-4 w-4 text-brand-accent" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark">
                  {t("plannedUnitTitle")}
                </h4>
              </div>
              <p className="text-xs text-brand-muted leading-relaxed max-w-2xl">
                {t("plannedUnitDesc")}
              </p>
            </div>
            <a
              href={buildLocalizedHref(
                "/get-a-quote?product=Dehydrated%20Advance%20Inquiry",
                locale
              )}
              className="shrink-0 text-xs font-bold text-brand-primary hover:text-brand-accent underline"
            >
              {t("registerInterest")} &rarr;
            </a>
          </div>
        </MainContainer>
      </main>

      <EnquiryCTA />
      <PublicFooter />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-brand-bg flex items-center justify-center p-12">
          <LoadingSpinner size="lg" label="Loading Products Catalog..." />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
