"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminTable, type Column } from "@/components/admin/AdminTable";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchInput, Select } from "@/components/ui/FormField";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ADMIN_PRODUCTS, type AdminProductItem } from "@/data/adminMock";

interface AdminProductRow extends AdminProductItem {
  imageAlt?: string;
  imageCount?: number;
  isDbRecord?: boolean;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProductRow[]>(ADMIN_PRODUCTS);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Delete modal state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/products?limit=50")
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (active && resData?.success && Array.isArray(resData.data) && resData.data.length > 0) {
          const mapped: AdminProductRow[] = resData.data.map((p: any) => {
            const primaryImg =
              p.images?.find((img: any) => img.isPrimary) || p.images?.[0];
            return {
              id: p.id,
              name: p.name,
              slug: p.slug,
              category: p.category?.name || "Commodity",
              categorySlug: p.category?.slug || "all",
              sizeGrading: p.sizeGrading,
              moq: p.moq,
              origin: p.origin,
              status: p.status,
              updatedAt: new Date(p.updatedAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              image:
                primaryImg?.url ||
                "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=400&q=80",
              imageAlt: primaryImg?.altText || p.name,
              imageCount: p.images?.length || 1,
              isDbRecord: true,
            };
          });
          setProducts(mapped);
        }
      })
      .catch(() => {
        // Keep fallback mock data if DB unavailable
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        searchTerm === "" ||
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.origin.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCat =
        categoryFilter === "all" || p.categorySlug === categoryFilter;

      const matchesStatus =
        statusFilter === "all" || p.status === statusFilter;

      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [products, searchTerm, categoryFilter, statusFilter]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    setDeleteError(null);

    const target = products.find((p) => p.id === deleteId);

    try {
      if (target?.isDbRecord) {
        const res = await fetch(`/api/products/${encodeURIComponent(deleteId)}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to delete product.");
        }
      }
      setProducts((prev) => prev.filter((p) => p.id !== deleteId));
      setDeleteId(null);
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error ? err.message : "Failed to delete product."
      );
      setDeleteId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: Column<AdminProductRow>[] = [
    {
      header: "Product / Cultivar",
      cell: (item) => (
        <div className="flex items-center gap-3">
          <div className="relative h-11 w-11 rounded-lg overflow-hidden border border-brand-border bg-brand-light shrink-0">
            <OptimizedImage
              src={item.image}
              alt={item.imageAlt || item.name}
              fill
              sizes="44px"
              cloudinaryOptions={{ width: 120, height: 120, crop: "fill" }}
              className="object-cover"
            />
          </div>
          <div>
            <span className="font-bold text-brand-dark block line-clamp-1">
              {item.name}
            </span>
            <span className="text-[11px] text-brand-muted">
              Origin: {item.origin}
              {item.imageCount && item.imageCount > 1
                ? ` · ${item.imageCount} photos`
                : ""}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "Category",
      accessorKey: "category",
      cell: (item) => (
        <span className="font-medium text-brand-dark">{item.category}</span>
      ),
    },
    {
      header: "Grading / Caliber",
      accessorKey: "sizeGrading",
      cell: (item) => (
        <span className="text-brand-muted text-[11px] font-mono">
          {item.sizeGrading}
        </span>
      ),
    },
    {
      header: "MOQ Specification",
      accessorKey: "moq",
      cell: (item) => (
        <span className="text-brand-secondary font-semibold text-xs">
          {item.moq}
        </span>
      ),
    },
    {
      header: "Status",
      cell: (item) => {
        switch (item.status) {
          case "Active":
            return <Badge variant="success" dot>Active Live</Badge>;
          case "Planned":
            return <Badge variant="accent" dot>Planned Facility</Badge>;
          case "Seasonal Low":
            return <Badge variant="warning" dot>Seasonal Low</Badge>;
          default:
            return <Badge variant="outline">{item.status}</Badge>;
        }
      },
    },
    {
      header: "Last Updated",
      accessorKey: "updatedAt",
      cell: (item) => (
        <span className="text-[11px] text-brand-muted">{item.updatedAt}</span>
      ),
    },
    {
      header: "Actions",
      align: "right",
      cell: (item) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/products/${item.slug}`}
            target="_blank"
            title="View Live Page"
            className="p-1.5 rounded text-brand-muted hover:text-brand-primary hover:bg-brand-light"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
          <Link
            href={`/admin/products/${item.id}/edit`}
            title="Edit Commodity Specs"
            className="p-1.5 rounded text-brand-muted hover:text-brand-secondary hover:bg-brand-light"
          >
            <Edit className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteId(item.id)}
            title="Delete Commodity"
            className="p-1.5 rounded text-brand-muted hover:text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Product Catalog Management"
      subtitle="Manage export commodities, grading specs, packaging options, and planned lines"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Products", current: true },
      ]}
      actions={
        <Link href="/admin/products/create">
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add New Product
          </Button>
        </Link>
      }
    >
      {/* Filter and Search Bar */}
      <div className="brand-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white">
        <div className="w-full md:w-72">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search by product name, origin..."
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full md:w-auto">
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs h-9 py-1 w-full sm:w-44"
            options={[
              { label: "All Categories", value: "all" },
              { label: "Fresh Garlic", value: "garlic" },
              { label: "Fresh Onion", value: "onion" },
              { label: "Fresh Fruits", value: "fruits" },
              { label: "Fresh Vegetables", value: "vegetables" },
              { label: "Dehydrated Products", value: "dehydrated" },
            ]}
          />

          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs h-9 py-1 w-full sm:w-36"
            options={[
              { label: "All Statuses", value: "all" },
              { label: "Active Live", value: "Active" },
              { label: "Planned Facility", value: "Planned" },
              { label: "Seasonal Low", value: "Seasonal Low" },
            ]}
          />
        </div>
      </div>

      {/* Delete error banner */}
      {deleteError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
          {deleteError}
        </div>
      )}

      {/* Main Table */}
      <AdminCard>
        <AdminTable
          columns={columns}
          data={filteredProducts}
          currentPage={currentPage}
          totalPages={2}
          onPageChange={setCurrentPage}
          emptyTitle="No export products found"
          emptyDescription="Try clearing your search query or adjusting the category filter."
        />
      </AdminCard>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title="Remove Product From Catalogue?"
        description="Are you sure you want to remove this product? It will no longer appear on the public export catalog or accept new RFQ submissions."
        confirmLabel="Yes, Remove Product"
        variant="danger"
      />
    </AdminLayout>
  );
}
