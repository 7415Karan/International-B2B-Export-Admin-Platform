"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Globe2,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BarChart3,
  ExternalLink,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import {
  DEFAULT_SEO_GLOBAL,
  DEFAULT_SEO_PAGES,
  type SeoGlobalConfig,
  type SeoPageConfig,
} from "@/lib/seoConfig";

export default function AdminSeoPage() {
  const [pages, setPages] = useState<SeoPageConfig[]>(DEFAULT_SEO_PAGES);
  const [globalConfig, setGlobalConfig] =
    useState<SeoGlobalConfig>(DEFAULT_SEO_GLOBAL);
  const [selectedPageId, setSelectedPageId] = useState("home");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/seo")
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (active && resData?.success && resData.data) {
          if (Array.isArray(resData.data.pages) && resData.data.pages.length > 0) {
            setPages(resData.data.pages);
          }
          if (resData.data.global) {
            setGlobalConfig(resData.data.global);
          }
        }
      })
      .catch(() => {
        // Keep defaults if offline
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activePage = pages.find((p) => p.id === selectedPageId) || pages[0];

  const handleUpdatePage = (field: keyof SeoPageConfig, value: string) => {
    setPages((prev) =>
      prev.map((p) =>
        p.id === activePage.id ? { ...p, [field]: value } : p
      )
    );
  };

  const handleUpdateGlobal = (field: keyof SeoGlobalConfig, value: string) => {
    setGlobalConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pages,
          global: globalConfig,
        }),
      });
      const resData = await res.json();

      if (!res.ok || !resData.success) {
        if (resData.details) {
          const firstFieldErr = Object.values(
            resData.details as Record<string, string[] | undefined>
          )
            .flat()
            .filter(Boolean)[0];
          throw new Error(firstFieldErr || resData.error || "Validation failed");
        }
        throw new Error(resData.error || "Failed to save SEO settings");
      }

      if (resData.data?.pages) setPages(resData.data.pages);
      if (resData.data?.global) setGlobalConfig(resData.data.global);

      setSuccessMsg(
        `SEO Metadata for "${activePage.pageName}" and global tracking settings saved to PostgreSQL.`
      );
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save SEO settings"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const previewHost =
    globalConfig.siteUrl.replace(/\/+$/, "") || "https://www.mohanlalexim.com";

  return (
    <AdminLayout
      title="Search Engine Optimization (SEO) & Social Meta"
      subtitle="Manage live Google search tags, Open Graph previews, sitemap base URL, Search Console, and GA4"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "SEO Settings", current: true },
      ]}
      actions={
        <Button
          variant="primary"
          size="sm"
          isLoading={isSaving}
          onClick={() => handleSave()}
          leftIcon={<Save className="h-3.5 w-3.5" />}
        >
          Save SEO Settings
        </Button>
      }
    >
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="brand-card p-10 bg-white flex items-center justify-center gap-3 text-xs text-brand-muted">
          <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
          <span>Loading persisted SEO configuration from PostgreSQL...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
          {/* Left Column: Page Selector & Sitemap Info (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-muted px-1 mb-2">
                Select Public Route ({pages.length})
              </div>
              {pages.map((p) => {
                const isSelected = p.id === activePage.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPageId(p.id)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all ${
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
                        {p.pageName}
                      </span>
                      <span
                        className={`text-[10px] font-mono ${
                          isSelected
                            ? "text-brand-accent"
                            : "text-brand-secondary"
                        }`}
                      >
                        {p.path}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] line-clamp-1 ${
                        isSelected ? "text-white/80" : "text-brand-muted"
                      }`}
                    >
                      {p.title}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="brand-card p-4 bg-white space-y-2.5 text-xs">
              <div className="font-bold text-brand-dark flex items-center gap-1.5">
                <Globe2 className="h-4 w-4 text-brand-secondary" />
                <span>Automated Crawler Endpoints</span>
              </div>
              <p className="text-[11px] text-brand-muted leading-relaxed">
                Search engines automatically read your dynamic sitemap (including
                published products) and crawl rules:
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-semibold">
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-brand-secondary hover:underline"
                >
                  <span>/sitemap.xml</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-brand-secondary hover:underline"
                >
                  <span>/robots.txt</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Per-Page Editor, SERP Preview & Global Tracking (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <AdminCard
              title={`Editing Meta: ${activePage.pageName} (${activePage.path})`}
              description="Saved values update live HTML <head> tags (browser tab, Google snippets, and WhatsApp/LinkedIn share previews)."
            >
              <form onSubmit={handleSave} className="space-y-4">
                <FormField
                  label="Browser Title (Title Tag)"
                  required
                  hint={`${activePage.title.length} characters (Optimal: 50-60)`}
                >
                  <Input
                    required
                    value={activePage.title}
                    onChange={(e) => handleUpdatePage("title", e.target.value)}
                  />
                </FormField>

                <FormField
                  label="Meta Description"
                  required
                  hint={`${activePage.description.length} characters (Optimal: 140-160)`}
                >
                  <Textarea
                    rows={3}
                    required
                    value={activePage.description}
                    onChange={(e) =>
                      handleUpdatePage("description", e.target.value)
                    }
                  />
                </FormField>

                <FormField
                  label="Target Commercial Keyword Themes"
                  hint="Comma-separated high-intent B2B search terms"
                >
                  <Input
                    value={activePage.keywords}
                    onChange={(e) =>
                      handleUpdatePage("keywords", e.target.value)
                    }
                  />
                </FormField>

                <FormField
                  label="Canonical URL"
                  hint="Official preferred URL (https://...) to prevent duplicate indexing"
                >
                  <Input
                    value={activePage.canonicalUrl}
                    onChange={(e) =>
                      handleUpdatePage("canonicalUrl", e.target.value)
                    }
                  />
                </FormField>

                <div className="pt-3 border-t border-brand-border flex justify-end">
                  <Button type="submit" variant="primary" isLoading={isSaving}>
                    Save Changes to Database
                  </Button>
                </div>
              </form>
            </AdminCard>

            {/* Search Engine Result Page (SERP) Live Snippet Preview */}
            <div className="brand-card p-6 bg-white space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark flex items-center gap-1.5">
                <Search className="h-4 w-4 text-brand-primary" />
                <span>Google SERP Preview (Desktop & Mobile)</span>
              </h4>
              <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] space-y-1 font-sans">
                <div className="text-[11px] text-[#202124] flex items-center gap-1.5">
                  <span className="font-semibold">Mohanlal & Sons Exim</span>
                  <span className="text-[#5F6368] truncate">
                    {activePage.canonicalUrl || `${previewHost}${activePage.path}`}
                  </span>
                </div>
                <h3 className="text-[#1A0DAB] hover:underline cursor-pointer text-base font-medium leading-snug line-clamp-1">
                  {activePage.title}
                </h3>
                <p className="text-xs text-[#4D5156] leading-relaxed line-clamp-2">
                  {activePage.description}
                </p>
              </div>
            </div>

            {/* Global Domain Verification & GA4 Settings */}
            <AdminCard
              title="Global Domain, Search Console & Google Analytics 4"
              description="Site-wide tags injected in the HTML root <head> across all public pages."
            >
              <form onSubmit={handleSave} className="space-y-4">
                <FormField
                  label="Primary Domain URL (Site URL)"
                  required
                  hint="Used for metadataBase, Open Graph URLs, and sitemap.xml links"
                >
                  <Input
                    required
                    value={globalConfig.siteUrl}
                    onChange={(e) =>
                      handleUpdateGlobal("siteUrl", e.target.value)
                    }
                    placeholder="https://www.mohanlalexim.com"
                  />
                </FormField>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    label="Google Search Console Verification Code"
                    hint="Content token only (google-site-verification meta tag)"
                  >
                    <Input
                      value={globalConfig.googleSiteVerification}
                      onChange={(e) =>
                        handleUpdateGlobal(
                          "googleSiteVerification",
                          e.target.value
                        )
                      }
                      placeholder="e.g. abcdef123456_token"
                    />
                  </FormField>

                  <FormField
                    label="Google Analytics 4 (GA4) Measurement ID"
                    hint="Optional — Format: G-XXXXXXXXXX (leave blank to disable)"
                  >
                    <Input
                      value={globalConfig.gaMeasurementId}
                      onChange={(e) =>
                        handleUpdateGlobal("gaMeasurementId", e.target.value)
                      }
                      placeholder="G-XXXXXXXXXX"
                    />
                  </FormField>
                </div>

                <div className="pt-3 border-t border-brand-border flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-brand-muted">
                    <BarChart3 className="h-3.5 w-3.5 text-brand-secondary" />
                    <span>
                      Individual product detail pages (/products/[slug]) auto-generate meta from each product record.
                    </span>
                  </span>
                  <Button type="submit" variant="primary" isLoading={isSaving}>
                    Save Global SEO
                  </Button>
                </div>
              </form>
            </AdminCard>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
