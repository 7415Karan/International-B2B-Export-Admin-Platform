"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Inbox,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileSpreadsheet,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminTable, type Column } from "@/components/admin/AdminTable";
import { Button } from "@/components/ui/Button";
import { Badge, EnquiryStatusBadge } from "@/components/ui/Badge";
import { SearchInput, Select } from "@/components/ui/FormField";
import { ADMIN_ENQUIRIES, type AdminEnquiryDetail } from "@/data/adminMock";

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<AdminEnquiryDetail[]>(ADMIN_ENQUIRIES);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((enq) => {
      const matchesSearch =
        searchTerm === "" ||
        enq.refNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enq.buyerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enq.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enq.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enq.product.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || enq.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [enquiries, searchTerm, statusFilter]);

  // Client-side CSV export functionality
  const handleExportCSV = () => {
    const headers = [
      "Ref No",
      "Buyer Name",
      "Company Name",
      "Country",
      "Email",
      "Phone",
      "Commodity",
      "Quantity",
      "Packaging",
      "Destination Port",
      "Status",
      "Date",
    ];

    const rows = filteredEnquiries.map((e) => [
      e.refNo,
      `"${e.buyerName}"`,
      `"${e.companyName}"`,
      `"${e.country}"`,
      e.email,
      `"${e.phone}"`,
      `"${e.product}"`,
      `"${e.quantity}"`,
      `"${e.packaging}"`,
      `"${e.destinationPort}"`,
      e.status,
      `"${e.createdAt}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Mohanlal_Exim_Enquiries_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns: Column<AdminEnquiryDetail>[] = [
    {
      header: "Reference",
      accessorKey: "refNo",
      cell: (item) => (
        <span className="font-mono font-bold text-brand-primary text-xs">
          {item.refNo}
        </span>
      ),
    },
    {
      header: "Buyer & Company",
      cell: (item) => (
        <div>
          <span className="font-bold text-brand-dark block text-xs">
            {item.buyerName}
          </span>
          <span className="text-[11px] text-brand-muted">
            {item.companyName} ({item.country})
          </span>
        </div>
      ),
    },
    {
      header: "Discharge Port",
      accessorKey: "destinationPort",
      cell: (item) => (
        <span className="text-xs text-brand-dark font-medium line-clamp-1">
          {item.destinationPort}
        </span>
      ),
    },
    {
      header: "Commodity & Volume",
      cell: (item) => (
        <div>
          <span className="text-xs font-semibold text-brand-dark block">
            {item.product}
          </span>
          <span className="text-[11px] text-brand-secondary font-medium">
            {item.quantity}
          </span>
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
        <span className="text-[11px] text-brand-muted whitespace-nowrap">
          {item.createdAt}
        </span>
      ),
    },
    {
      header: "Action",
      align: "right",
      cell: (item) => (
        <Link href={`/admin/enquiries/${item.id}`}>
          <Button variant="secondary" size="sm" className="h-7 px-2.5 text-xs">
            Review Dossier
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <AdminLayout
      title="B2B Enquiries & Quotation CRM"
      subtitle="Track incoming RFQs, follow-ups, CIF quotations, and converted export contracts"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Enquiries", current: true },
      ]}
      actions={
        <Button
          variant="secondary"
          size="sm"
          onClick={handleExportCSV}
          leftIcon={<FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />}
        >
          Export CSV / Excel
        </Button>
      }
    >
      {/* Search and Filters */}
      <div className="brand-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white">
        <div className="w-full md:w-80">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search ref, buyer, country, product..."
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs h-9 py-1 w-full sm:w-48"
            options={[
              { label: "All Enquiry Statuses", value: "all" },
              { label: "New (Action Required)", value: "New" },
              { label: "Contacted", value: "Contacted" },
              { label: "Quotation Sent", value: "Quotation Sent" },
              { label: "Under Discussion", value: "Under Discussion" },
              { label: "Converted", value: "Converted" },
              { label: "Closed", value: "Closed" },
            ]}
          />
        </div>
      </div>

      {/* Main Enquiries Table */}
      <AdminCard>
        <AdminTable
          columns={columns}
          data={filteredEnquiries}
          currentPage={currentPage}
          totalPages={3}
          onPageChange={setCurrentPage}
          emptyTitle="No RFQ enquiries found"
          emptyDescription="There are no buyer requests matching your active filter criteria."
        />
      </AdminCard>
    </AdminLayout>
  );
}
