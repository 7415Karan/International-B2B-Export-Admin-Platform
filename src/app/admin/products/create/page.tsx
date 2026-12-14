"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import {
  ProductImageGalleryManager,
  type GalleryImageItem,
} from "@/components/admin/ProductImageGalleryManager";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea, Select } from "@/components/ui/FormField";

const DEFAULT_CATEGORY_OPTIONS = [
  { label: "Fresh Garlic", value: "garlic" },
  { label: "Fresh Onion", value: "onion" },
  { label: "Fresh Fruits", value: "fruits" },
  { label: "Fresh Vegetables", value: "vegetables" },
  { label: "Dehydrated Products", value: "dehydrated" },
];

export default function AdminProductCreatePage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [categoryOptions, setCategoryOptions] = useState(DEFAULT_CATEGORY_OPTIONS);

  const [galleryImages, setGalleryImages] = useState<GalleryImageItem[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    categorySlug: "garlic",
    status: "Active",
    origin: "India (Maharashtra / MP)",
    variety: "",
    sizeGrading: "",
    moq: "1 x 40ft Reefer Container (28 MT)",
    containerCapacity: "28 Metric Tons in 40ft Reefer",
    packaging: "20kg / 25kg Leno Mesh Bags",
    storageTemperature: "+0°C to +4°C with 65% RH",
    shelfLife: "60 to 90 days in cold transit",
    seasonality: "Available year-round; Peak harvest Feb-May",
    shortDescription: "",
    description: "",
    isPlanned: false,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (active && resData?.success && Array.isArray(resData.data) && resData.data.length > 0) {
          setCategoryOptions(
            resData.data.map((cat: { id: string; name: string }) => ({
              label: cat.name,
              value: cat.id,
            }))
          );
          setFormData((prev) => ({
            ...prev,
            categorySlug: resData.data[0].id,
          }));
        }
      })
      .catch(() => {
        // Keep defaults
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const generatedSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setFormData((prev) => ({
      ...prev,
      name: val,
      slug: generatedSlug,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (galleryImages.length === 0) {
      setErrorMsg("Please upload at least one product photograph in Section 3 before publishing.");
      return;
    }

    setIsSaving(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          slug: formData.slug,
          categoryId: formData.categorySlug || "garlic",
          shortDescription:
            formData.shortDescription && formData.shortDescription.length >= 10
              ? formData.shortDescription
              : "Export quality Indian agricultural produce calibrated to international trade standards.",
          description:
            formData.description && formData.description.length >= 20
              ? formData.description
              : "Mohanlal & Sons Exim exports calibrated produce with complete phytosanitary compliance and cold-chain integrity from farm origin to destination discharge port.",
          origin: formData.origin,
          variety: formData.variety || "Export Grade Variety",
          sizeGrading: formData.sizeGrading || "40mm - 60mm calibrated",
          qualityParameters:
            "Clean outer skins, solid bulb texture, free from pests, fungus or physical damage.",
          packagingOptions: [formData.packaging],
          moq: formData.moq,
          containerCapacity: formData.containerCapacity,
          seasonality: formData.seasonality,
          storageTemperature: formData.storageTemperature,
          shelfLife: formData.shelfLife,
          status: formData.status,
          isPlanned: formData.isPlanned,
          images: galleryImages.map((img, idx) => ({
            url: img.url,
            cloudinaryPublicId: img.cloudinaryPublicId || null,
            altText: img.altText || formData.name,
            isPrimary: img.isPrimary,
            displayOrder: idx + 1,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        const fieldErrors = data.details
          ? Object.entries(data.details as Record<string, string[]>)
              .flatMap(([field, msgs]) =>
                Array.isArray(msgs) ? msgs.map((m) => `${field}: ${m}`) : []
              )
              .join(" | ")
          : "";
        throw new Error(
          fieldErrors
            ? `${data.error || "Validation failed"} — ${fieldErrors}`
            : data.error || "Failed to register commodity."
        );
      }

      setIsSuccess(true);
      setTimeout(() => {
        router.push("/admin/products");
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save product.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Add New Export Commodity"
      subtitle="Define specifications, packaging parameters, reefer stowing, and grading criteria"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Products", href: "/admin/products" },
        { label: "Create", current: true },
      ]}
      actions={
        <Link href="/admin/products">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
          >
            Back to Products
          </Button>
        </Link>
      }
    >
      {isSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>New product successfully registered in catalog! Redirecting to products list...</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-left">
        {/* Section 1: Basic Information */}
        <AdminCard title="1. Commodity Identity & Classification">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Product Name" required hint="e.g. Indian Fresh Garlic (G2 Variety)">
              <Input
                required
                placeholder="Product Name"
                value={formData.name}
                onChange={handleNameChange}
              />
            </FormField>

            <FormField label="URL Slug" required hint="Auto-generated from name">
              <Input
                required
                placeholder="e.g. indian-fresh-garlic"
                value={formData.slug}
                onChange={(e) =>
                  setFormData({ ...formData, slug: e.target.value })
                }
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <FormField label="Category" required>
              <Select
                value={formData.categorySlug}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    categorySlug: e.target.value,
                  })
                }
                options={categoryOptions}
              />
            </FormField>

            <FormField label="Listing Status" required>
              <Select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                options={[
                  { label: "Active Live", value: "Active" },
                  { label: "Planned Facility", value: "Planned" },
                  { label: "Seasonal Low", value: "Seasonal Low" },
                  { label: "Draft Only", value: "Draft" },
                ]}
              />
            </FormField>

            <FormField label="Origin Growing Belts" required>
              <Input
                required
                placeholder="e.g. Madhya Pradesh / Gujarat"
                value={formData.origin}
                onChange={(e) =>
                  setFormData({ ...formData, origin: e.target.value })
                }
              />
            </FormField>
          </div>

          {/* Planned Facility Toggle */}
          <div className="mt-4 p-3 rounded-lg bg-brand-light/40 border border-brand-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-accent" />
              <div>
                <span className="text-xs font-bold text-brand-dark block">
                  Mark as Planned Facility / Upcoming Commodity
                </span>
                <span className="text-[11px] text-brand-muted">
                  Displays a &ldquo;Planned Product&rdquo; badge on the public catalogue.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={formData.isPlanned}
              onChange={(e) =>
                setFormData({ ...formData, isPlanned: e.target.checked })
              }
              className="h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-accent cursor-pointer"
            />
          </div>
        </AdminCard>

        {/* Section 2: Technical Grading & Packaging */}
        <AdminCard title="2. Grading Calibration, Packaging & Logistics Specs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Cultivar Varieties" required hint="e.g. Yamuna Safed G-1, G-2">
              <Input
                required
                placeholder="Varieties"
                value={formData.variety}
                onChange={(e) =>
                  setFormData({ ...formData, variety: e.target.value })
                }
              />
            </FormField>

            <FormField label="Size Calibration" required hint="e.g. 40mm+, 45-60mm, 50mm+">
              <Input
                required
                placeholder="Diameter grading"
                value={formData.sizeGrading}
                onChange={(e) =>
                  setFormData({ ...formData, sizeGrading: e.target.value })
                }
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <FormField label="Minimum Order Quantity (MOQ)" required>
              <Input
                required
                value={formData.moq}
                onChange={(e) =>
                  setFormData({ ...formData, moq: e.target.value })
                }
              />
            </FormField>

            <FormField label="Container Capacity" required>
              <Input
                required
                value={formData.containerCapacity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    containerCapacity: e.target.value,
                  })
                }
              />
            </FormField>

            <FormField label="Standard Export Packaging" required>
              <Input
                required
                value={formData.packaging}
                onChange={(e) =>
                  setFormData({ ...formData, packaging: e.target.value })
                }
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <FormField label="Transit Temperature & RH">
              <Input
                value={formData.storageTemperature}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    storageTemperature: e.target.value,
                  })
                }
              />
            </FormField>

            <FormField label="Estimated Shelf Life">
              <Input
                value={formData.shelfLife}
                onChange={(e) =>
                  setFormData({ ...formData, shelfLife: e.target.value })
                }
              />
            </FormField>

            <FormField label="Harvest Seasonality">
              <Input
                value={formData.seasonality}
                onChange={(e) =>
                  setFormData({ ...formData, seasonality: e.target.value })
                }
              />
            </FormField>
          </div>
        </AdminCard>

        {/* Section 3: Media & Descriptions */}
        <AdminCard
          title="3. Commodity Photography Gallery & Editorial Content"
          description="Upload high-resolution produce photographs stored securely via Cloudinary CDN with ALT descriptions"
        >
          <div className="mb-6">
            <ProductImageGalleryManager
              images={galleryImages}
              productName={formData.name}
              onChange={setGalleryImages}
            />
          </div>

          <div className="mt-4">
            <FormField label="Short Summary Description" required hint="Max 2-3 sentences for catalogue cards">
              <Textarea
                rows={2}
                required
                placeholder="Brief summary..."
                value={formData.shortDescription}
                onChange={(e) =>
                  setFormData({ ...formData, shortDescription: e.target.value })
                }
              />
            </FormField>
          </div>

          <div className="mt-4">
            <FormField label="Full Editorial Description" required hint="Detailed specs for the product detail page">
              <Textarea
                rows={4}
                required
                placeholder="Comprehensive description of harvesting, grading, quality parameters..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </FormField>
          </div>
        </AdminCard>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-brand-border">
          <Link href="/admin/products">
            <Button variant="secondary">Cancel</Button>
          </Link>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSaving}
            leftIcon={<Save className="h-4 w-4" />}
          >
            Save & Publish Commodity
          </Button>
        </div>
      </form>
    </AdminLayout>
  );
}
