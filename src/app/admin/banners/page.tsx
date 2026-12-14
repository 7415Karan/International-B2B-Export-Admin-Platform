"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Image as ImageIcon,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  Eye,
  ArrowUpRight,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminTable, type Column } from "@/components/admin/AdminTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Select } from "@/components/ui/FormField";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface BannerItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  pageTarget: string;
  ctaText: string;
  ctaLink: string;
  order: number;
  status: "Active" | "Inactive";
}

const INITIAL_BANNERS: BannerItem[] = [
  {
    id: "ban-1",
    title: "Connecting Agricultural Excellence to Global Markets",
    subtitle: "Mohanlal & Sons Exim Private Limited – Your Trusted Partner in Fresh Agricultural Produce and Export Solutions.",
    imageUrl: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=600&q=80",
    pageTarget: "Homepage Primary Hero",
    ctaText: "Explore Our Products",
    ctaLink: "/products",
    order: 1,
    status: "Active",
  },
  {
    id: "ban-2",
    title: "Premium Indian Garlic & Red Onion Harvests",
    subtitle: "Calibrated bulb sorting and refrigerated reefer container shipments to global seaports.",
    imageUrl: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80",
    pageTarget: "Products Catalog Hero",
    ctaText: "Request RFQ Quote",
    ctaLink: "/get-a-quote",
    order: 2,
    status: "Active",
  },
];

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<BannerItem[]>(INITIAL_BANNERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [newBanner, setNewBanner] = useState({
    title: "",
    subtitle: "",
    imageUrl: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=800&q=80",
    pageTarget: "Homepage Secondary",
    ctaText: "Send Enquiry",
    ctaLink: "/get-a-quote",
    order: 3,
    status: "Active" as "Active" | "Inactive",
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBanner.title.trim()) return;

    setBanners((prev) => [
      ...prev,
      { id: `ban-${Date.now()}`, ...newBanner },
    ]);
    setShowAddModal(false);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    setBanners((prev) => prev.filter((b) => b.id !== deleteId));
    setDeleteId(null);
  };

  const columns: Column<BannerItem>[] = [
    {
      header: "Banner Preview & Title",
      cell: (item) => (
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-20 rounded-lg overflow-hidden border border-brand-border bg-brand-light shrink-0">
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              className="object-cover"
            />
          </div>
          <div>
            <span className="font-bold text-brand-dark block text-xs line-clamp-1">
              {item.title}
            </span>
            <span className="text-[11px] text-brand-muted">
              Target: {item.pageTarget}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "Call to Action",
      cell: (item) => (
        <div>
          <span className="text-xs font-semibold text-brand-secondary block">
            {item.ctaText}
          </span>
          <span className="text-[10px] text-brand-muted font-mono">
            {item.ctaLink}
          </span>
        </div>
      ),
    },
    {
      header: "Order",
      accessorKey: "order",
      cell: (item) => (
        <span className="font-mono font-bold text-xs text-brand-dark">
          #{item.order}
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: (item) => (
        <Badge variant={item.status === "Active" ? "success" : "outline"} dot>
          {item.status}
        </Badge>
      ),
    },
    {
      header: "Actions",
      align: "right",
      cell: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => setDeleteId(item.id)}
            className="p-1.5 rounded hover:bg-rose-50 text-brand-muted hover:text-rose-600"
            title="Delete Banner"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Hero Banners & Visual Sliders"
      subtitle="Manage promotional banners, CTAs, and background photography"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Hero Banners", current: true },
      ]}
      actions={
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowAddModal(true)}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
        >
          Add New Banner
        </Button>
      }
    >
      <AdminCard title="Active Website Banners">
        <AdminTable columns={columns} data={banners} />
      </AdminCard>

      {/* Add Banner Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated border border-brand-border text-left">
            <h3 className="text-base font-bold text-brand-dark mb-4">
              Add Promotional Hero Banner
            </h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <FormField label="Headline" required>
                <Input
                  required
                  placeholder="Banner Headline"
                  value={newBanner.title}
                  onChange={(e) =>
                    setNewBanner({ ...newBanner, title: e.target.value })
                  }
                />
              </FormField>

              <FormField label="Subheading">
                <Input
                  placeholder="Supporting text..."
                  value={newBanner.subtitle}
                  onChange={(e) =>
                    setNewBanner({ ...newBanner, subtitle: e.target.value })
                  }
                />
              </FormField>

              <FormField label="Image URL (Cloudinary / CDN)" required>
                <Input
                  required
                  value={newBanner.imageUrl}
                  onChange={(e) =>
                    setNewBanner({ ...newBanner, imageUrl: e.target.value })
                  }
                />
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Button Label">
                  <Input
                    value={newBanner.ctaText}
                    onChange={(e) =>
                      setNewBanner({ ...newBanner, ctaText: e.target.value })
                    }
                  />
                </FormField>

                <FormField label="Button Link Target">
                  <Input
                    value={newBanner.ctaLink}
                    onChange={(e) =>
                      setNewBanner({ ...newBanner, ctaLink: e.target.value })
                    }
                  />
                </FormField>
              </div>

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
                  Save Banner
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
        title="Remove Hero Banner?"
        description="Are you sure you want to remove this promotional banner from rotation?"
        confirmLabel="Yes, Remove"
        variant="danger"
      />
    </AdminLayout>
  );
}
