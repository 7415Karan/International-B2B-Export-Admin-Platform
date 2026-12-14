"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Layers, Plus, Edit, Trash2, CheckCircle2, Sparkles } from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminTable, type Column } from "@/components/admin/AdminTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Textarea, Select } from "@/components/ui/FormField";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ADMIN_CATEGORIES, type AdminCategoryItem } from "@/data/adminMock";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategoryItem[]>(ADMIN_CATEGORIES);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [newCat, setNewCat] = useState({
    name: "",
    slug: "",
    description: "",
    status: "Active" as "Active" | "Planned",
  });

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.name.trim()) return;

    const item: AdminCategoryItem = {
      id: `cat-${Date.now()}`,
      name: newCat.name,
      slug: newCat.slug || newCat.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      productCount: 0,
      description: newCat.description,
      status: newCat.status,
    };

    try {
      await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.name,
          slug: item.slug,
          description: item.description,
          status: item.status,
          displayOrder: categories.length + 1,
        }),
      });
    } catch (err) {
      console.warn("Category API fallback:", err);
    }

    setCategories((prev) => [...prev, item]);
    setNewCat({ name: "", slug: "", description: "", status: "Active" });
    setShowAddModal(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await fetch(`/api/categories/${deleteId}`, {
        method: "DELETE",
      });
    } catch (err) {
      console.warn("Category delete fallback:", err);
    }
    setCategories((prev) => prev.filter((c) => c.id !== deleteId));
    setDeleteId(null);
  };

  const columns: Column<AdminCategoryItem>[] = [
    {
      header: "Category Name",
      accessorKey: "name",
      cell: (item) => (
        <div>
          <span className="font-bold text-brand-dark block text-sm">
            {item.name}
          </span>
          <span className="text-[11px] text-brand-muted font-mono">
            slug: /{item.slug}
          </span>
        </div>
      ),
    },
    {
      header: "Description",
      accessorKey: "description",
      cell: (item) => (
        <span className="text-xs text-brand-muted line-clamp-1 max-w-sm">
          {item.description}
        </span>
      ),
    },
    {
      header: "Commodity Count",
      accessorKey: "productCount",
      cell: (item) => (
        <Badge variant="primary">{item.productCount} Items</Badge>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: (item) => (
        <Badge variant={item.status === "Active" ? "success" : "accent"} dot>
          {item.status === "Active" ? "Active Line" : "Planned Facility"}
        </Badge>
      ),
    },
    {
      header: "Actions",
      align: "right",
      cell: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => alert(`Edit category: ${item.name}`)}
            className="p-1.5 rounded hover:bg-brand-light text-brand-muted hover:text-brand-secondary"
            title="Edit Category"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => setDeleteId(item.id)}
            className="p-1.5 rounded hover:bg-rose-50 text-brand-muted hover:text-rose-600"
            title="Delete Category"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Product Categories"
      subtitle="Organize export commodities into primary sectors and planned lines"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Categories", current: true },
      ]}
      actions={
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowAddModal(true)}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
        >
          Add Category
        </Button>
      }
    >
      <AdminCard
        title="Commodity Categories Structure"
        description="Public navigation pills and search filters map directly to these categories."
      >
        <AdminTable columns={columns} data={categories} />
      </AdminCard>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated border border-brand-border text-left">
            <h3 className="text-base font-bold text-brand-dark mb-4">
              Add Agricultural Category
            </h3>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <FormField label="Category Title" required>
                <Input
                  required
                  placeholder="e.g. Fresh Mangoes"
                  value={newCat.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                    setNewCat({ ...newCat, name, slug });
                  }}
                />
              </FormField>

              <FormField label="Slug" required>
                <Input
                  required
                  value={newCat.slug}
                  onChange={(e) =>
                    setNewCat({ ...newCat, slug: e.target.value })
                  }
                />
              </FormField>

              <FormField label="Status" required>
                <Select
                  value={newCat.status}
                  onChange={(e) =>
                    setNewCat({ ...newCat, status: e.target.value as any })
                  }
                  options={[
                    { label: "Active Live Commodity", value: "Active" },
                    { label: "Planned Facility / Coming Soon", value: "Planned" },
                  ]}
                />
              </FormField>

              <FormField label="Short Description">
                <Textarea
                  rows={2}
                  placeholder="Brief description for catalog cards..."
                  value={newCat.description}
                  onChange={(e) =>
                    setNewCat({ ...newCat, description: e.target.value })
                  }
                />
              </FormField>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-brand-border">
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Save Category
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Agricultural Category?"
        description="Are you sure you want to delete this category? Commodities under this category will need to be reclassified."
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </AdminLayout>
  );
}
