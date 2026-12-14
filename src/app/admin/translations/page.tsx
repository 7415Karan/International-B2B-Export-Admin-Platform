"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  CheckCircle2,
  AlertCircle,
  Save,
  Package,
  Layers,
  Loader2,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Textarea, SearchInput } from "@/components/ui/FormField";
import { LOCALES_META } from "@/i18n/config";

interface ProductTranslationRow {
  productId: string;
  slug: string;
  sourceName: string;
  sourceShortDescription: string;
  sourceDescription: string;
  sourceVariety: string;
  sourceSizeGrading: string;
  name: string;
  shortDescription: string;
  description: string;
  variety: string;
  sizeGrading: string;
  isReviewed: boolean;
  hasTranslation: boolean;
}

interface CategoryTranslationRow {
  categoryId: string;
  slug: string;
  sourceName: string;
  sourceDescription: string;
  name: string;
  description: string;
  isReviewed: boolean;
  hasTranslation: boolean;
}

export default function AdminTranslationsPage() {
  const editableLocales = LOCALES_META.filter((l) => l.code !== "en");
  const [selectedLocale, setSelectedLocale] = useState("ar");
  const [activeTab, setActiveTab] = useState<"products" | "categories">(
    "products"
  );
  const [products, setProducts] = useState<ProductTranslationRow[]>([]);
  const [categories, setCategories] = useState<CategoryTranslationRow[]>([]);
  const [searchKey, setSearchKey] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeLocale =
    LOCALES_META.find((l) => l.code === selectedLocale) || LOCALES_META[1];

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage(null);
    setSaveMessage(null);

    fetch(`/api/admin/translations?locale=${encodeURIComponent(selectedLocale)}`)
      .then((res) => res.json().then((d) => ({ ok: res.ok, d })))
      .then(({ ok, d }) => {
        if (!active) return;
        if (!ok || !d.success) {
          throw new Error(d.error || "Unable to load translations from database.");
        }
        setProducts(d.data?.products || []);
        setCategories(d.data?.categories || []);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Database unavailable for translation loading."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedLocale]);

  const filteredProducts = useMemo(() => {
    if (!searchKey.trim()) return products;
    const q = searchKey.toLowerCase();
    return products.filter(
      (p) =>
        p.sourceName.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q)
    );
  }, [products, searchKey]);

  const filteredCategories = useMemo(() => {
    if (!searchKey.trim()) return categories;
    const q = searchKey.toLowerCase();
    return categories.filter(
      (c) =>
        c.sourceName.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q)
    );
  }, [categories, searchKey]);

  const updateProductField = (
    productId: string,
    field: keyof ProductTranslationRow,
    value: string | boolean
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.productId === productId ? { ...p, [field]: value } : p
      )
    );
  };

  const updateCategoryField = (
    categoryId: string,
    field: keyof CategoryTranslationRow,
    value: string | boolean
  ) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.categoryId === categoryId ? { ...c, [field]: value } : c
      )
    );
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    setErrorMessage(null);
    setSaveMessage(null);

    try {
      // Only send rows that have translated name + shortDescription + description filled
      const productPayload = products
        .filter((p) => p.name.trim() && p.shortDescription.trim())
        .map((p) => ({
          productId: p.productId,
          name: p.name,
          shortDescription: p.shortDescription,
          description: p.description || p.shortDescription,
          variety: p.variety || undefined,
          sizeGrading: p.sizeGrading || undefined,
          isReviewed: p.isReviewed,
        }));

      const categoryPayload = categories
        .filter((c) => c.name.trim())
        .map((c) => ({
          categoryId: c.categoryId,
          name: c.name,
          description: c.description || undefined,
          isReviewed: c.isReviewed,
        }));

      const res = await fetch("/api/admin/translations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale: selectedLocale,
          products: productPayload,
          categories: categoryPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to persist translations.");
      }

      setSaveMessage(data.message || "Translations saved to PostgreSQL.");
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to save translations."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Multilingual Localization & Content Translations"
      subtitle="Manage PostgreSQL product & category translations, review flags, and RTL layouts across 10 languages"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Translations", current: true },
      ]}
      actions={
        <Button
          variant="primary"
          size="sm"
          isLoading={isSaving}
          onClick={handleSaveAll}
          leftIcon={<Save className="h-3.5 w-3.5" />}
        >
          Save {activeLocale.code.toUpperCase()} Translations
        </Button>
      }
    >
      {saveMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 9 Target Languages Selector Cards (English is Source) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-left">
        {editableLocales.map((loc) => {
          const isSelected = loc.code === selectedLocale;
          return (
            <button
              key={loc.code}
              type="button"
              onClick={() => setSelectedLocale(loc.code)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                isSelected
                  ? "bg-brand-primary text-white border-brand-primary shadow-subtle"
                  : "bg-white text-brand-dark border-brand-border hover:bg-brand-light/50"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`text-xs font-bold ${
                    isSelected ? "text-white" : "text-brand-dark"
                  }`}
                >
                  {loc.nativeName}
                </span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isSelected
                      ? "bg-white/20 text-brand-accent"
                      : "bg-brand-light text-brand-muted"
                  }`}
                >
                  {loc.code.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between items-center text-[10px]">
                <span className={isSelected ? "text-white/80" : "text-brand-muted"}>
                  {loc.name}
                </span>
                <span className="font-mono uppercase">{loc.dir}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Editor Tabs & Search */}
      <AdminCard
        title={`Database Translation Editor: ${activeLocale.name} (${activeLocale.dir.toUpperCase()})`}
        description="Interface JSON dictionaries live in /messages/*.json. Use this editor to store translated PostgreSQL product & category records and mark human review approval."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "products"
                  ? "bg-brand-primary text-white"
                  : "bg-brand-light text-brand-dark"
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Products ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("categories")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === "categories"
                  ? "bg-brand-primary text-white"
                  : "bg-brand-light text-brand-dark"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Categories ({categories.length})
            </button>
            <div className="w-56">
              <SearchInput
                value={searchKey}
                onChange={setSearchKey}
                placeholder="Filter records..."
              />
            </div>
          </div>
        }
      >
        {isLoading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-brand-muted">
            <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
            <span>Loading {activeLocale.name} records from PostgreSQL...</span>
          </div>
        ) : activeTab === "products" ? (
          <div className="space-y-6">
            {filteredProducts.length === 0 ? (
              <p className="text-xs text-brand-muted py-6 text-center">
                No products found matching your search.
              </p>
            ) : (
              filteredProducts.map((prod) => (
                <div
                  key={prod.productId}
                  className="p-4 rounded-xl border border-brand-border bg-brand-light/20 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-brand-dark">
                        {prod.sourceName}
                      </span>
                      <Badge variant="outline">{prod.slug}</Badge>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateProductField(
                          prod.productId,
                          "isReviewed",
                          !prod.isReviewed
                        )
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                        prod.isReviewed
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {prod.isReviewed ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Reviewed &amp; Approved</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3" />
                          <span>Needs Professional Review</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-brand-muted block">
                        English Source
                      </label>
                      <div className="p-3 rounded-lg bg-white border border-brand-border space-y-1.5 text-brand-dark">
                        <div className="font-bold">{prod.sourceName}</div>
                        <div className="text-brand-muted">
                          {prod.sourceShortDescription}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-brand-secondary block">
                        {activeLocale.name} Translation ({activeLocale.dir.toUpperCase()})
                      </label>
                      <Input
                        dir={activeLocale.dir}
                        placeholder={`Translated name (${activeLocale.code})`}
                        value={prod.name}
                        onChange={(e) =>
                          updateProductField(prod.productId, "name", e.target.value)
                        }
                      />
                      <Textarea
                        rows={2}
                        dir={activeLocale.dir}
                        placeholder={`Translated short description (${activeLocale.code})`}
                        value={prod.shortDescription}
                        onChange={(e) =>
                          updateProductField(
                            prod.productId,
                            "shortDescription",
                            e.target.value
                          )
                        }
                      />
                      <Textarea
                        rows={2}
                        dir={activeLocale.dir}
                        placeholder={`Translated full description (${activeLocale.code})`}
                        value={prod.description}
                        onChange={(e) =>
                          updateProductField(
                            prod.productId,
                            "description",
                            e.target.value
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCategories.map((cat) => (
              <div
                key={cat.categoryId}
                className="p-4 rounded-xl border border-brand-border bg-brand-light/20 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-brand-dark">
                      {cat.sourceName}
                    </span>
                    <Badge variant="outline">{cat.slug}</Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateCategoryField(
                        cat.categoryId,
                        "isReviewed",
                        !cat.isReviewed
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 ${
                      cat.isReviewed
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {cat.isReviewed ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Reviewed</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3 w-3" />
                        <span>Needs Review</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 rounded-lg bg-white border border-brand-border">
                    <div className="font-bold text-brand-dark">{cat.sourceName}</div>
                    <div className="text-brand-muted mt-1">
                      {cat.sourceDescription}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Input
                      dir={activeLocale.dir}
                      placeholder={`Translated category name (${activeLocale.code})`}
                      value={cat.name}
                      onChange={(e) =>
                        updateCategoryField(cat.categoryId, "name", e.target.value)
                      }
                    />
                    <Textarea
                      rows={2}
                      dir={activeLocale.dir}
                      placeholder={`Translated description (${activeLocale.code})`}
                      value={cat.description}
                      onChange={(e) =>
                        updateCategoryField(
                          cat.categoryId,
                          "description",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </AdminLayout>
  );
}
