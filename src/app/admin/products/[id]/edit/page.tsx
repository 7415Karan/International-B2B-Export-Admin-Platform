import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { ADMIN_PRODUCTS } from "@/data/adminMock";
import { PRODUCTS } from "@/data/products";
import { EditProductForm, type EditableProductData } from "./EditProductForm";

export const dynamic = "force-dynamic";

export default async function AdminProductEditPage({
  params,
}: {
  params: { id: string };
}) {
  let editableProduct: EditableProductData | null = null;

  // 1. Try loading real product from PostgreSQL first
  try {
    const dbProduct = await prisma.product.findFirst({
      where: {
        OR: [{ id: params.id }, { slug: params.id }],
      },
      include: {
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
    });

    if (dbProduct) {
      const packagingArray = Array.isArray(dbProduct.packagingOptions)
        ? (dbProduct.packagingOptions as string[])
        : ["20kg / 25kg Leno Mesh Bags"];

      editableProduct = {
        id: dbProduct.id,
        name: dbProduct.name,
        slug: dbProduct.slug,
        categoryId: dbProduct.categoryId,
        categoryName: dbProduct.category.name,
        categorySlug: dbProduct.category.slug,
        status: dbProduct.status,
        origin: dbProduct.origin,
        variety: dbProduct.variety,
        sizeGrading: dbProduct.sizeGrading,
        qualityParameters: dbProduct.qualityParameters,
        moq: dbProduct.moq,
        containerCapacity: dbProduct.containerCapacity,
        packaging: packagingArray[0] || "20kg / 25kg Leno Mesh Bags",
        storageTemperature: dbProduct.storageTemperature,
        shelfLife: dbProduct.shelfLife,
        seasonality: dbProduct.seasonality,
        shortDescription: dbProduct.shortDescription,
        description: dbProduct.description,
        isPlanned: dbProduct.isPlanned,
        isPersistedInDb: true,
        images: dbProduct.images.map((img, idx) => ({
          localKey: img.id,
          id: img.id,
          url: img.url,
          cloudinaryPublicId: img.cloudinaryPublicId,
          altText: img.altText || dbProduct.name,
          isPrimary: img.isPrimary,
          displayOrder: img.displayOrder || idx + 1,
        })),
      };
    }
  } catch {
    // Graceful fallback when database is unavailable
  }

  // 2. Fallback to mock/catalog entry if not found in DB
  if (!editableProduct) {
    const mockAdmin =
      ADMIN_PRODUCTS.find((p) => p.id === params.id || p.slug === params.id) ||
      ADMIN_PRODUCTS[0];
    const catalogMatch = PRODUCTS.find((p) => p.slug === mockAdmin.slug);

    const fallbackImages = catalogMatch?.images?.length
      ? catalogMatch.images
      : [mockAdmin.image];

    editableProduct = {
      id: mockAdmin.id,
      name: mockAdmin.name,
      slug: mockAdmin.slug,
      categoryId: mockAdmin.categorySlug,
      categoryName: mockAdmin.category,
      categorySlug: mockAdmin.categorySlug,
      status: mockAdmin.status,
      origin: mockAdmin.origin,
      variety: catalogMatch?.variety || "Export Grade Variety",
      sizeGrading: mockAdmin.sizeGrading,
      qualityParameters:
        catalogMatch?.qualityParameters ||
        "Clean outer skins, solid texture, free from pests, fungus or physical damage.",
      moq: mockAdmin.moq,
      containerCapacity:
        catalogMatch?.containerCapacity || "28 Metric Tons in 40ft Reefer",
      packaging:
        catalogMatch?.packagingOptions?.[0] || "20kg / 25kg Leno Mesh Bags",
      storageTemperature:
        catalogMatch?.storageTemperature || "-1°C to +1°C with 65% RH",
      shelfLife:
        catalogMatch?.shelfLife || "Up to 6 months in cold storage",
      seasonality: catalogMatch?.seasonality || "Available year-round",
      shortDescription:
        catalogMatch?.shortDescription ||
        "Superior quality export produce directly procured from certified Indian farmer clusters.",
      description:
        catalogMatch?.description ||
        "Full commercial grading specifications adhering to destination country import criteria.",
      isPlanned: mockAdmin.status === "Planned",
      isPersistedInDb: false,
      images: fallbackImages.map((url, idx) => ({
        localKey: `mock-${mockAdmin.id}-${idx}`,
        url,
        cloudinaryPublicId: null,
        altText: `${mockAdmin.name} — View ${idx + 1}`,
        isPrimary: idx === 0,
        displayOrder: idx + 1,
      })),
    };
  }

  return (
    <AdminLayout
      title={`Edit ${editableProduct.name}`}
      subtitle="Update export specifications, grading parameters, packaging, and Cloudinary product gallery"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Products", href: "/admin/products" },
        { label: `Edit ${editableProduct.name}`, current: true },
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
      <EditProductForm product={editableProduct} />
    </AdminLayout>
  );
}
