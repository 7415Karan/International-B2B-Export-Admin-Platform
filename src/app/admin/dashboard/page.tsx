"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Package,
  Inbox,
  Users,
  Award,
  ArrowUpRight,
  Download,
  Filter,
  Plus,
  Eye,
  CheckCircle2,
  Clock,
  Sparkles,
  PhoneCall,
  Globe2,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminKPICard, AdminCard } from "@/components/admin/AdminCard";
import { AdminTable, type Column } from "@/components/admin/AdminTable";
import { Button } from "@/components/ui/Button";
import { Badge, EnquiryStatusBadge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/FormField";

interface AdminEnquiryRow {
  id: string;
  refNo: string;
  buyerName: string;
  country: string;
  product: string;
  quantity: string;
  port: string;
  status: "New" | "Contacted" | "Quotation Sent" | "Under Discussion" | "Converted" | "Closed";
  createdAt: string;
}

const DASHBOARD_ENQUIRIES: AdminEnquiryRow[] = [
  {
    id: "enq-101",
    refNo: "MLE-2026-089",
    buyerName: "Al-Baraka Food Imports",
    country: "Saudi Arabia",
    product: "Indian Fresh Garlic 50mm+",
    quantity: "28 MT (2x40ft)",
    port: "Jeddah Islamic Port",
    status: "New",
    createdAt: "Just now",
  },
  {
    id: "enq-102",
    refNo: "MLE-2026-088",
    buyerName: "Global Trade Corporation",
    country: "United Arab Emirates",
    product: "Fresh Red Onion 45-60mm",
    quantity: "56 MT (4x40ft)",
    port: "Jebel Ali, Dubai",
    status: "Contacted",
    createdAt: "2 hours ago",
  },
  {
    id: "enq-103",
    refNo: "MLE-2026-087",
    buyerName: "Siam Produce Importers",
    country: "Thailand",
    product: "Fresh Garlic (Export Mesh)",
    quantity: "14 MT (1x20ft)",
    port: "Bangkok Port",
    status: "Quotation Sent",
    createdAt: "Yesterday",
  },
  {
    id: "enq-104",
    refNo: "MLE-2026-086",
    buyerName: "Hellas Mediterranean Foods",
    country: "Greece",
    product: "Fresh Red Onion",
    quantity: "28 MT (2x40ft)",
    port: "Piraeus Port",
    status: "Under Discussion",
    createdAt: "3 days ago",
  },
  {
    id: "enq-105",
    refNo: "MLE-2026-085",
    buyerName: "Nippon Agri Logistics",
    country: "Japan",
    product: "Dehydrated Garlic Flakes",
    quantity: "10 MT",
    port: "Yokohama Port",
    status: "Converted",
    createdAt: "5 days ago",
  },
];

export default function AdminDashboardPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [enquiries, setEnquiries] = useState<AdminEnquiryRow[]>(DASHBOARD_ENQUIRIES);

  const columns: Column<AdminEnquiryRow>[] = [
    {
      header: "Reference",
      accessorKey: "refNo",
      cell: (item) => (
        <span className="font-mono font-bold text-brand-primary">
          {item.refNo}
        </span>
      ),
    },
    {
      header: "Buyer / Company",
      accessorKey: "buyerName",
      cell: (item) => (
        <span className="font-semibold text-brand-dark">{item.buyerName}</span>
      ),
    },
    {
      header: "Destination Port",
      cell: (item) => (
        <div>
          <div className="font-medium text-brand-dark">{item.country}</div>
          <div className="text-[11px] text-brand-muted">{item.port}</div>
        </div>
      ),
    },
    {
      header: "Product & Volume",
      cell: (item) => (
        <div>
          <div className="font-medium text-brand-dark">{item.product}</div>
          <div className="text-[11px] font-semibold text-brand-secondary">
            {item.quantity}
          </div>
        </div>
      ),
    },
    {
      header: "Status",
      cell: (item) => <EnquiryStatusBadge status={item.status} />,
    },
    {
      header: "Received",
      accessorKey: "createdAt",
      cell: (item) => (
        <span className="text-brand-muted text-[11px]">{item.createdAt}</span>
      ),
    },
    {
      header: "Action",
      align: "right",
      cell: (item) => (
        <div className="flex items-center justify-end gap-2">
          <Link href={`/admin/enquiries/${item.id}`}>
            <Button variant="secondary" size="sm" className="h-7 px-2.5 text-xs">
              Review
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Executive Overview"
      subtitle="Mohanlal & Sons Exim Private Limited — International B2B Trade Control"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Dashboard", current: true },
      ]}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Export CSV
          </Button>
          <Link href="/admin/products/create">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Add Product
            </Button>
          </Link>
        </div>
      }
    >
      {/* 6 Key Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <AdminKPICard
          title="Total Products"
          value="18"
          subtitle="Across 5 Categories"
          icon={<Package className="h-5 w-5 text-brand-primary" />}
        />
        <AdminKPICard
          title="Active Live"
          value="14"
          subtitle="4 Planned / Soon"
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
        />
        <AdminKPICard
          title="Total Enquiries"
          value="89"
          change="+24% MoM"
          isPositive={true}
          icon={<Inbox className="h-5 w-5 text-brand-primary" />}
        />
        <AdminKPICard
          title="New Enquiries"
          value="6"
          change="Action required"
          isPositive={false}
          icon={<Clock className="h-5 w-5 text-amber-600" />}
        />
        <AdminKPICard
          title="Contacted"
          value="21"
          subtitle="In discussions"
          icon={<PhoneCall className="h-5 w-5 text-indigo-600" />}
        />
        <AdminKPICard
          title="Converted Deals"
          value="19"
          change="+15% Q4"
          isPositive={true}
          icon={<Award className="h-5 w-5 text-brand-accent" />}
        />
      </div>

      {/* Main Table: Recent Enquiries */}
      <AdminCard
        title="Recent International Buyer Enquiries (RFQs)"
        description="Incoming quote requests from global importers and distributors."
        action={
          <div className="flex items-center gap-2">
            <div className="w-48 sm:w-64">
              <SearchInput
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Filter by ref, buyer..."
              />
            </div>
          </div>
        }
      >
        <AdminTable
          columns={columns}
          data={enquiries}
          currentPage={1}
          totalPages={5}
        />
      </AdminCard>

      {/* Operational Highlights & Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sourcing & Quality Status */}
        <div className="brand-card p-5 text-left">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark">
              Agricultural Sourcing Status
            </h4>
            <Badge variant="primary">Operational</Badge>
          </div>
          <p className="text-xs text-brand-muted leading-relaxed mb-4">
            Direct farmer procurement active across designated regions in India
            for fresh garlic and red onion harvesting batches.
          </p>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-brand-border/60">
              <span className="text-brand-muted">Fresh Garlic Season:</span>
              <span className="font-semibold text-brand-dark">Active Harvesting</span>
            </div>
            <div className="flex justify-between py-1 border-b border-brand-border/60">
              <span className="text-brand-muted">Red Onion Curing:</span>
              <span className="font-semibold text-brand-dark">In Progress</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-brand-muted">Cold Chain Transit:</span>
              <span className="font-semibold text-brand-secondary">Controlled +1°C to +4°C</span>
            </div>
          </div>
        </div>

        {/* Multilingual Status */}
        <div className="brand-card p-5 text-left">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark">
              Multilingual Localization (10 Languages)
            </h4>
            <Badge variant="accent">Ready</Badge>
          </div>
          <p className="text-xs text-brand-muted leading-relaxed mb-4">
            Interface text and dynamic product specs prepared for Arabic (RTL),
            French, Spanish, German, Japanese, Hindi, Chinese, Portuguese, and Russian.
          </p>
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-brand-muted">Active Locales:</span>
            <span className="text-xs font-bold text-brand-primary">10 Supported</span>
          </div>
        </div>

        {/* Verified Contact Details Notice */}
        <div className="brand-card p-5 text-left bg-brand-light/30 border-brand-accent/40">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark">
              Verified Company Contact
            </h4>
            <Badge variant="success">Verified</Badge>
          </div>
          <p className="text-xs text-brand-muted leading-relaxed mb-3">
            Direct export line and WhatsApp integration configured:
          </p>
          <div className="space-y-1.5 text-xs">
            <div className="font-bold text-brand-primary text-sm">
              +91 8871029820
            </div>
            <div className="text-brand-muted text-[11px]">
              Business Hours: 8:00 AM – 8:00 PM IST
            </div>
            <div className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded border border-amber-200 mt-2">
              Note: Registered office address & official email are marked as placeholders pending legal document supply.
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

