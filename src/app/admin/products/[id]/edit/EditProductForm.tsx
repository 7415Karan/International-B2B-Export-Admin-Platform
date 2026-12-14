"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

import { AdminCard } from "@/components/admin/AdminCard";
import {
  ProductImageGalleryManager,
  type GalleryImageItem,
} from "@/components/admin/ProductImageGalleryManager";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea, Select } from "@/components/ui/FormField";

export interface EditableProductData {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  status: string;
  origin: string;
  variety: string;
  sizeGrading: string;
  qualityParameters: string;
  moq: string;
  containerCapacity: string;
  packaging: string;
  storageTemperature: string;
  shelfLife: string;
  seasonality: string;
  shortDescription: string;
  description: string;
  isPlanned: boolean;
  isPersistedInDb: boolean;
  images: GalleryImageItem[];
}

const DEFAULT_CATEGORY_OPTIONS = [
  { label: "Fresh Garlic", value: "garlic" },
  { label: "Fresh Onion", value: "onion" },
  { label: "Fresh Fruits", value: "fruits" },
  { label: "Fresh Vegetables", value: "vegetables" },
  { label: "Dehydrated Products", value: "dehydrated" },
];

export function EditProductForm({
  product,
}: {
  product: EditableProductData;
}) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [categoryOptions, setCategoryOptions] = useState(
    DEFAULT_CATEGORY_OPTIONS
  );

  const [galleryImages, setGalleryImages] = useState<GalleryImageItem[]>(
    product.images || []
  );

  const [formData, setFormData] = useState({
    name: product.name,
    slug: product.slug,
    categoryId: product.isPersistedInDb
      ? product.categoryId
      : product.categorySlug,
    status: product.status,
    origin: product.origin,
    variety: product.variety,
    sizeGrading: product.sizeGrading,
    qualityParameters: product.qualityParameters,
    moq: product.moq,
    containerCapacity: product.containerCapacity,
    packaging: product.packaging,
    storageTemperature: product.storageTemperature,
    shelfLife: product.shelfLife,
    seasonality: product.seasonality,
    shortDescription: product.shortDescription,
    description: product.description,
    isPlanned: product.isPlanned,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (
          active &&
          resData?.success &&
          Array.isArray(resData.data) &&
          resData.data.length > 0
        ) {
          setCategoryOptions(
            resData.data.map((cat: { id: string; name: string }) => ({
              label: cat.name,
              value: cat.id,
            }))
          );
        }
      })
      .catch(() => {
        // Keep defaults
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSuccess(false);

    if (galleryImages.length === 0) {
      setErrorMsg(
        "At least one product photograph is required before saving changes."
      );
      return;
    }

    setIsSaving(true);

    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          slug: formData.slug,
          categoryId: formData.categoryId,
          shortDescription: formData.shortDescription,
          description: formData.description,
          origin: formData.origin,
          variety: formData.variety,
          sizeGrading: formData.sizeGrading,
          qualityParameters: formData.qualityParameters,
          packagingOptions: [formData.packaging],
          moq: formData.moq,
          containerCapacity: formData.containerCapacity,
          seasonality: formData.seasonality,
          storageTemperature: formData.storageTemperature,
          shelfLife: formData.shelfLife,
          status: formData.status,
          isPlanned: formData.isPlanned,
          images: galleryImages.map((img, idx) => ({
            id: img.id,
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
            : data.error || "Failed to update commodity."
        );
      }

      setIsSuccess(true);
      setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 900);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to persist product updates. Ensure PostgreSQL is running."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      {!product.isPersistedInDb && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>
            Viewing demo preview record (PostgreSQL record not found for{" "}
            <code className="font-mono">{product.id}</code>). Run database seed
            or create a new product to persist edits directly in PostgreSQL.
          </span>
        </div>
      )}

      {isSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>
            Commodity specifications and gallery saved to PostgreSQL! Redirecting...
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Section 1: Commodity Identity */}
      <AdminCard title="1. Commodity Identity">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Product Name" required>
            <Input
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </FormField>

          <FormField label="URL Slug" required>
            <Input
              required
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
              value={formData.categoryId}
              onChange={(e) =>
                setFormData({ ...formData, categoryId: e.target.value })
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

          <FormField label="Origin Sourcing Belts" required>
            <Input
              required
              value={formData.origin}
              onChange={(e) =>
                setFormData({ ...formData, origin: e.target.value })
              }
            />
          </FormField>
        </div>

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

      {/* Section 2: Grading & Logistics Parameters */}
      <AdminCard title="2. Grading & Logistics Parameters">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Cultivar Varieties" required>
            <Input
              required
              value={formData.variety}
              onChange={(e) =>
                setFormData({ ...formData, variety: e.target.value })
              }
            />
          </FormField>

          <FormField label="Size Calibration" required>
            <Input
              required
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
          <FormField label="Transit Temperature & RH" required>
            <Input
              required
              value={formData.storageTemperature}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  storageTemperature: e.target.value,
                })
              }
            />
          </FormField>

          <FormField label="Estimated Shelf Life" required>
            <Input
              required
              value={formData.shelfLife}
              onChange={(e) =>
                setFormData({ ...formData, shelfLife: e.target.value })
              }
            />
          </FormField>

          <FormField label="Harvest Seasonality" required>
            <Input
              required
              value={formData.seasonality}
              onChange={(e) =>
                setFormData({ ...formData, seasonality: e.target.value })
              }
            />
          </FormField>
        </div>
      </AdminCard>

      {/* Section 3: Photography Gallery & Descriptions */}
      <AdminCard
        title="3. Commodity Photography Gallery & Descriptions"
        description="Replace, reorder, remove, or add Cloudinary images and configure accessible ALT texts"
      >
        <div className="mb-6">
          <ProductImageGalleryManager
            images={galleryImages}
            productName={formData.name}
            onChange={setGalleryImages}
          />
        </div>

        <div className="space-y-4">
          <FormField label="Quality Parameters" required>
            <Textarea
              rows={2}
              required
              value={formData.qualityParameters}
              onChange={(e) =>
                setFormData({ ...formData, qualityParameters: e.target.value })
              }
            />
          </FormField>

          <FormField label="Short Summary Description" required>
            <Textarea
              rows={2}
              required
              value={formData.shortDescription}
              onChange={(e) =>
                setFormData({ ...formData, shortDescription: e.target.value })
              }
            />
          </FormField>

          <FormField label="Full Editorial Description" required>
            <Textarea
              rows={4}
              required
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </FormField>
        </div>
      </AdminCard>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-brand-border">
        <Link href="/admin/products">
          <Button type="button" variant="secondary">
            Cancel
          </Button>
        </Link>
        <Button
          type="submit"
          variant="primary"
          isLoading={isSaving}
          leftIcon={<Save className="h-4 w-4" />}
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
}
