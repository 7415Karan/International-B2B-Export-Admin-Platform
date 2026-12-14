"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Loader2,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";

interface PageContentBlock {
  id: string;
  page: string;
  pageSlug: string;
  sectionKey: string;
  label: string;
  headline: string;
  body: string;
  lastUpdated: string;
}

const DEFAULT_PAGE_SECTIONS: PageContentBlock[] = [
  {
    id: "home-intro",
    page: "Home Page",
    pageSlug: "/",
    sectionKey: "introduction",
    label: "Corporate Introduction Section",
    headline: "Supplying Fresh Agricultural Produce to Global Buyers",
    body: "Mohanlal & Sons Exim Private Limited is an India-based agricultural trading and export company focused on supplying fresh agricultural produce to domestic and international markets. With a commitment to quality, reliability and responsible sourcing, we aim to connect agricultural producers with global buyers through efficient sourcing, quality management and export-oriented solutions.",
    lastUpdated: "Default",
  },
  {
    id: "about-story",
    page: "About Us",
    pageSlug: "/about",
    sectionKey: "story",
    label: "Company Story & Heritage",
    headline: "The Story Behind Mohanlal & Sons",
    body: "The inspiration behind the name Mohanlal & Sons reflects a generational dedication to agricultural integrity, traditional values of trust, and the enduring aspiration to bring India's agricultural bounty to discerning international consumers.",
    lastUpdated: "Default",
  },
  {
    id: "about-vision",
    page: "About Us",
    pageSlug: "/about",
    sectionKey: "vision",
    label: "Corporate Vision Statement",
    headline: "Connecting Quality Produce to Global Markets",
    body: "To establish a trusted Indian agricultural export enterprise connecting quality agricultural produce with global markets.",
    lastUpdated: "Default",
  },
  {
    id: "about-mission",
    page: "About Us",
    pageSlug: "/about",
    sectionKey: "mission",
    label: "Corporate Mission Statement",
    headline: "Reliable Supply Chains & Enduring Partnerships",
    body: "To create reliable supply chains, maintain consistent product quality, support agricultural producers and develop long-term relationships with domestic and international buyers.",
    lastUpdated: "Default",
  },
  {
    id: "capabilities-planned",
    page: "Capabilities",
    pageSlug: "/capabilities",
    sectionKey: "planned_dehydration",
    label: "Planned Dehydration Processing Facility",
    headline: "Planned Dehydration & Value-Added Agro Processing",
    body: "In line with our corporate growth strategy, Mohanlal & Sons Exim Private Limited is developing plans for an industrial-scale food dehydration processing unit. This future facility is designed to convert premium fresh garlic, red onions, tomatoes, and vegetables into long-shelf-life flakes, minced cuts, granules, and powders.",
    lastUpdated: "Default",
  },
  {
    id: "quality-philosophy",
    page: "Quality & Standards",
    pageSlug: "/quality",
    sectionKey: "philosophy",
    label: "Quality Assurance Philosophy",
    headline: "Zero Compromise on International Food Specifications",
    body: "International buyers in the UAE, Saudi Arabia, Europe, and Southeast Asia require fresh produce that withstands maritime transit while retaining crisp texture, rich pungency, and natural shelf-life.",
    lastUpdated: "Default",
  },
];

export default function AdminContentPage() {
  const [sections, setSections] = useState<PageContentBlock[]>(
    DEFAULT_PAGE_SECTIONS
  );
  const [editingId, setEditingId] = useState<string>("home-intro");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (!active || !resData?.success || !Array.isArray(resData.data)) return;
        const dbRows = resData.data as Array<{
          pageSlug: string;
          sectionKey: string;
          headline: string;
          body: string;
          updatedAt?: string;
        }>;

        setSections((prev) =>
          prev.map((sec) => {
            const match = dbRows.find(
              (r) =>
                r.pageSlug === sec.pageSlug && r.sectionKey === sec.sectionKey
            );
            if (!match) return sec;
            return {
              ...sec,
              headline: match.headline,
              body: match.body,
              lastUpdated: match.updatedAt
                ? new Date(match.updatedAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "Saved in DB",
            };
          })
        );
      })
      .catch(() => {
        // Keep defaults
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeSection =
    sections.find((s) => s.id === editingId) || sections[0];

  const handleUpdate = (headline: string, body: string) => {
    setSections((prev) =>
      prev.map((s) =>
        s.id === activeSection.id ? { ...s, headline, body } : s
      )
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageSlug: activeSection.pageSlug,
          sectionKey: activeSection.sectionKey,
          headline: activeSection.headline,
          body: activeSection.body,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save website content.");
      }

      setSections((prev) =>
        prev.map((s) =>
          s.id === activeSection.id ? { ...s, lastUpdated: "Just now" } : s
        )
      );
      setSuccessMsg(
        `Saved "${activeSection.label}" to PostgreSQL — reflected live on ${activeSection.pageSlug}.`
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update content."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Website Content Management (CMS)"
      subtitle="Edit live section headlines, company story, vision/mission statements, and page copy"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Content CMS", current: true },
      ]}
      actions={
        <Link href={activeSection.pageSlug} target="_blank">
          <Button
            variant="secondary"
            size="sm"
            rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
          >
            Preview Live Page
          </Button>
        </Link>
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
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-brand-muted">
          <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
          <span>Loading CMS sections from PostgreSQL...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
          <div className="lg:col-span-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-brand-muted px-1 mb-2">
              Select Page &amp; Content Block
            </div>
            {sections.map((sec) => {
              const isSelected = sec.id === activeSection.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setEditingId(sec.id)}
                  className={`w-full p-4 rounded-xl border text-left transition-all ${
                    isSelected
                      ? "bg-brand-primary text-white border-brand-primary shadow-subtle"
                      : "bg-white text-brand-dark border-brand-border hover:bg-brand-light/50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isSelected
                          ? "text-brand-accent"
                          : "text-brand-secondary"
                      }`}
                    >
                      {sec.page}
                    </span>
                    <span
                      className={`text-[10px] ${
                        isSelected ? "text-white/70" : "text-brand-muted"
                      }`}
                    >
                      {sec.lastUpdated}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold line-clamp-1 mb-1">
                    {sec.label}
                  </h4>
                  <p
                    className={`text-[11px] line-clamp-2 ${
                      isSelected ? "text-white/80" : "text-brand-muted"
                    }`}
                  >
                    {sec.headline}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            <AdminCard
              title={`Editing: ${activeSection.page} > ${activeSection.label}`}
              description={`Route: ${activeSection.pageSlug} · Key: ${activeSection.sectionKey}`}
            >
              <form onSubmit={handleSave} className="space-y-4">
                <FormField label="Section Title / Headline" required>
                  <Input
                    required
                    value={activeSection.headline}
                    onChange={(e) =>
                      handleUpdate(e.target.value, activeSection.body)
                    }
                  />
                </FormField>

                <FormField label="Paragraph Copy / Body Text" required>
                  <Textarea
                    rows={6}
                    required
                    value={activeSection.body}
                    onChange={(e) =>
                      handleUpdate(activeSection.headline, e.target.value)
                    }
                  />
                </FormField>

                <div className="pt-4 border-t border-brand-border flex items-center justify-end gap-3">
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isSaving}
                    leftIcon={<Save className="h-4 w-4" />}
                  >
                    Save Section Text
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
