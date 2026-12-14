"use client";

import React, { useState } from "react";
import {
  Newspaper,
  Plus,
  Edit,
  Trash2,
  Calendar,
  CheckCircle2,
  Eye,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminTable, type Column } from "@/components/admin/AdminTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Textarea, Select } from "@/components/ui/FormField";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface NewsItem {
  id: string;
  title: string;
  category: string;
  publishDate: string;
  status: "Published" | "Draft";
  summary: string;
}

const INITIAL_NEWS: NewsItem[] = [
  {
    id: "news-1",
    title: "Indian Fresh Garlic 2026/27 Crop Sourcing Season Commences",
    category: "Harvest Seasonality",
    publishDate: "10 Nov 2026",
    status: "Published",
    summary: "Field-level reports indicate healthy bulb sizing and high allicin content across key growing belts in Madhya Pradesh.",
  },
  {
    id: "news-2",
    title: "Nashik Red Onion Curing Protocols for Long-Haul Maritime Shipments",
    category: "Export Operations",
    publishDate: "05 Nov 2026",
    status: "Published",
    summary: "Standard operating procedures established for multi-layered mesh bag packing and container pre-cooling.",
  },
  {
    id: "news-3",
    title: "Planned Dehydration Processing Unit: Engineering Phase Update",
    category: "Corporate Expansion",
    publishDate: "28 Oct 2026",
    status: "Draft",
    summary: "Advancement in commercial planning for the modern dehydration line for garlic and onion flakes.",
  },
];

export default function AdminNewsPage() {
  const [articles, setArticles] = useState<NewsItem[]>(INITIAL_NEWS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [newArticle, setNewArticle] = useState({
    title: "",
    category: "Harvest Seasonality",
    summary: "",
    status: "Published" as "Published" | "Draft",
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArticle.title.trim()) return;

    setArticles((prev) => [
      ...prev,
      {
        id: `news-${Date.now()}`,
        title: newArticle.title,
        category: newArticle.category,
        publishDate: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        status: newArticle.status,
        summary: newArticle.summary,
      },
    ]);
    setShowAddModal(false);
    setNewArticle({
      title: "",
      category: "Harvest Seasonality",
      summary: "",
      status: "Published",
    });
  };

  const handleDelete = () => {
    if (!deleteId) return;
    setArticles((prev) => prev.filter((a) => a.id !== deleteId));
    setDeleteId(null);
  };

  const columns: Column<NewsItem>[] = [
    {
      header: "Article Title & Summary",
      cell: (item) => (
        <div>
          <span className="font-bold text-brand-dark block text-xs">
            {item.title}
          </span>
          <span className="text-[11px] text-brand-muted line-clamp-1 max-w-md">
            {item.summary}
          </span>
        </div>
      ),
    },
    {
      header: "Category",
      accessorKey: "category",
      cell: (item) => <Badge variant="primary">{item.category}</Badge>,
    },
    {
      header: "Publish Date",
      accessorKey: "publishDate",
      cell: (item) => (
        <span className="text-xs text-brand-muted whitespace-nowrap">
          {item.publishDate}
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: (item) => (
        <Badge variant={item.status === "Published" ? "success" : "outline"} dot>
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
            title="Delete Article"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Company News & Trade Updates"
      subtitle="Publish harvest seasonality updates, export trade advisories, and company announcements"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "News & Updates", current: true },
      ]}
      actions={
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowAddModal(true)}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
        >
          Publish Article
        </Button>
      }
    >
      <AdminCard title="Published Articles & Advisories">
        <AdminTable columns={columns} data={articles} />
      </AdminCard>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated border border-brand-border text-left">
            <h3 className="text-base font-bold text-brand-dark mb-4">
              Write News Article / Advisory
            </h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <FormField label="Headline" required>
                <Input
                  required
                  placeholder="Article Headline"
                  value={newArticle.title}
                  onChange={(e) =>
                    setNewArticle({ ...newArticle, title: e.target.value })
                  }
                />
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Category" required>
                  <Select
                    value={newArticle.category}
                    onChange={(e) =>
                      setNewArticle({ ...newArticle, category: e.target.value })
                    }
                    options={[
                      { label: "Harvest Seasonality", value: "Harvest Seasonality" },
                      { label: "Export Operations", value: "Export Operations" },
                      { label: "Corporate Expansion", value: "Corporate Expansion" },
                      { label: "Trade Compliance", value: "Trade Compliance" },
                    ]}
                  />
                </FormField>

                <FormField label="Publish Status">
                  <Select
                    value={newArticle.status}
                    onChange={(e) =>
                      setNewArticle({ ...newArticle, status: e.target.value as any })
                    }
                    options={[
                      { label: "Publish Immediately", value: "Published" },
                      { label: "Save as Draft", value: "Draft" },
                    ]}
                  />
                </FormField>
              </div>

              <FormField label="Article Summary / Lead Paragraph" required>
                <Textarea
                  rows={3}
                  required
                  placeholder="Summary text..."
                  value={newArticle.summary}
                  onChange={(e) =>
                    setNewArticle({ ...newArticle, summary: e.target.value })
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
                  Publish Article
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
        title="Delete Trade Article?"
        description="Are you sure you want to delete this publication from the website archive?"
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </AdminLayout>
  );
}
