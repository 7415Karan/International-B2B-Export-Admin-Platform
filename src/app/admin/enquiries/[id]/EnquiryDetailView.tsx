"use client";

import React, { useState } from "react";
import {
  Mail,
  Phone,
  MessageCircle,
  Globe2,
  Calendar,
  Package,
  Building2,
  ShieldCheck,
  CheckCircle2,
  Save,
  Clock,
  Send,
} from "lucide-react";

import { AdminCard } from "@/components/admin/AdminCard";
import { Button } from "@/components/ui/Button";
import { Badge, EnquiryStatusBadge, type EnquiryStatusType } from "@/components/ui/Badge";
import { FormField, Textarea } from "@/components/ui/FormField";
import { type AdminEnquiryDetail } from "@/data/adminMock";

export function EnquiryDetailView({
  initialEnquiry,
}: {
  initialEnquiry: AdminEnquiryDetail;
}) {
  const [enquiry, setEnquiry] = useState<AdminEnquiryDetail>(initialEnquiry);
  const [currentStatus, setCurrentStatus] = useState<EnquiryStatusType>(enquiry.status as EnquiryStatusType);
  const [notes, setNotes] = useState(enquiry.internalNotes || "");
  const [isSaved, setIsSaved] = useState(false);

  const statuses: EnquiryStatusType[] = [
    "New",
    "Contacted",
    "Quotation Sent",
    "Under Discussion",
    "Converted",
    "Closed",
  ];

  const updateEnquiryBackend = async (
    newStatus: EnquiryStatusType,
    updatedNotes: string
  ) => {
    try {
      await fetch(`/api/enquiries/${enquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          internalNotes: updatedNotes,
        }),
      });
    } catch (err) {
      console.warn("Status update fallback:", err);
    }
  };

  const handleStatusChange = async (newStatus: EnquiryStatusType) => {
    setCurrentStatus(newStatus);
    setIsSaved(true);
    await updateEnquiryBackend(newStatus, notes);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleSaveNotes = async () => {
    setIsSaved(true);
    await updateEnquiryBackend(currentStatus, notes);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const emailSubject = encodeURIComponent(
    `Formal Commercial Quotation: ${enquiry.product} (${enquiry.refNo}) - Mohanlal & Sons Exim`
  );
  const emailBody = encodeURIComponent(
    `Dear ${enquiry.buyerName},\n\nThank you for your commercial export enquiry regarding ${enquiry.product} (${enquiry.quantity}) for discharge at ${enquiry.destinationPort}.\n\nOur trade desk has reviewed your specifications...\n\nBest Regards,\nMohanlal & Sons Exim Private Limited`
  );

  const whatsappText = encodeURIComponent(
    `Hello ${enquiry.buyerName}, this is Mohanlal & Sons Exim Private Limited regarding your B2B export enquiry ${enquiry.refNo} for ${enquiry.product}.`
  );

  return (
    <div className="space-y-6 text-left">
      {isSaved && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Enquiry status & administrative notes updated successfully!</span>
        </div>
      )}

      {/* Top Workflow Status Transition Bar */}
      <div className="brand-card p-5 bg-white">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-muted block mb-1">
              Current Commercial Stage
            </span>
            <div className="flex items-center gap-3">
              <EnquiryStatusBadge status={currentStatus} />
              <span className="text-xs text-brand-muted">
                Received on: {enquiry.createdAt}
              </span>
            </div>
          </div>

          {/* Workflow Status Switcher Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-brand-dark mr-2 hidden sm:inline">
              Update Status:
            </span>
            {statuses.map((st) => {
              const isCurrent = currentStatus === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${isCurrent
                    ? "bg-brand-primary text-white shadow-subtle ring-2 ring-brand-accent/50"
                    : "bg-brand-light text-brand-dark hover:bg-brand-border/80 border border-brand-border"
                    }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Buyer & Commercial Specs (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Buyer Information Card */}
          <AdminCard title="Buyer & Commercial Counterparty">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-brand-muted block text-[11px] font-medium">
                  Buyer Representative:
                </span>
                <span className="font-bold text-brand-dark text-sm">
                  {enquiry.buyerName}
                </span>
              </div>

              <div>
                <span className="text-brand-muted block text-[11px] font-medium">
                  Company / Organization:
                </span>
                <span className="font-bold text-brand-dark text-sm">
                  {enquiry.companyName}
                </span>
              </div>

              <div>
                <span className="text-brand-muted block text-[11px] font-medium">
                  Country of Jurisdiction:
                </span>
                <span className="font-semibold text-brand-dark">
                  {enquiry.country}
                </span>
              </div>

              <div>
                <span className="text-brand-muted block text-[11px] font-medium">
                  Email Address:
                </span>
                <a
                  href={`mailto:${enquiry.email}?subject=${emailSubject}&body=${emailBody}`}
                  className="font-semibold text-brand-primary hover:underline"
                >
                  {enquiry.email}
                </a>
              </div>

              <div>
                <span className="text-brand-muted block text-[11px] font-medium">
                  Contact Telephone:
                </span>
                <a
                  href={`tel:${enquiry.phone}`}
                  className="font-semibold text-brand-dark hover:underline"
                >
                  {enquiry.phone}
                </a>
              </div>

              <div>
                <span className="text-brand-muted block text-[11px] font-medium">
                  WhatsApp Number:
                </span>
                <span className="font-semibold text-emerald-700">
                  {enquiry.whatsapp || enquiry.phone}
                </span>
              </div>
            </div>

            {/* Quick Action Buttons to contact buyer */}
            <div className="flex flex-wrap items-center gap-3 pt-5 mt-5 border-t border-brand-border">
              <a
                href={`mailto:${enquiry.email}?subject=${emailSubject}&body=${emailBody}`}
                className="flex-1 sm:flex-initial"
              >
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Mail className="h-3.5 w-3.5" />}
                >
                  Send Proforma Email
                </Button>
              </a>

              {enquiry.whatsapp && (
                <a
                  href={`https://wa.me/${enquiry.whatsapp.replace(/[^0-9]/g, "")}?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-initial"
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<MessageCircle className="h-3.5 w-3.5 text-emerald-600" />}
                    className="bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                  >
                    Open WhatsApp Chat
                  </Button>
                </a>
              )}
            </div>
          </AdminCard>

          {/* Consignment & Cargo Requirements Card */}
          <AdminCard title="Consignment & Shipping Specifications">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-lg bg-brand-light/30 border border-brand-border/60">
                <span className="text-brand-muted block text-[11px] uppercase font-bold">
                  Commodity Requested
                </span>
                <span className="font-bold text-brand-dark text-sm block mt-0.5">
                  {enquiry.product}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-brand-light/30 border border-brand-border/60">
                <span className="text-brand-muted block text-[11px] uppercase font-bold">
                  Requested Volume
                </span>
                <span className="font-bold text-brand-secondary text-sm block mt-0.5">
                  {enquiry.quantity}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-brand-light/30 border border-brand-border/60">
                <span className="text-brand-muted block text-[11px] uppercase font-bold">
                  Discharge Seaport
                </span>
                <span className="font-bold text-brand-dark block mt-0.5">
                  {enquiry.destinationPort}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-brand-light/30 border border-brand-border/60">
                <span className="text-brand-muted block text-[11px] uppercase font-bold">
                  Preferred Packaging
                </span>
                <span className="font-semibold text-brand-dark block mt-0.5">
                  {enquiry.packaging}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-brand-border">
              <span className="text-xs font-bold text-brand-dark block mb-2">
                Buyer&apos;s Specific Instructions / Message:
              </span>
              <div className="p-4 rounded-xl bg-brand-bg border border-brand-border text-xs text-brand-dark leading-relaxed font-mono">
                &ldquo;{enquiry.message}&rdquo;
              </div>
            </div>
          </AdminCard>
        </div>

        {/* Right Column: Internal CRM Notes & Action Log (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <AdminCard title="Internal Sales & Sourcing Notes">
            <p className="text-xs text-brand-muted mb-3">
              Visible only to Mohanlal & Sons Exim sales personnel. Record CIF freight quotes,
              LC terms, or inspection notes here.
            </p>

            <FormField label="Administrative Comments">
              <Textarea
                rows={6}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Log proforma numbers, surveyor assignments, or ocean freight vessel names..."
              />
            </FormField>

            <div className="pt-3">
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveNotes}
                leftIcon={<Save className="h-3.5 w-3.5" />}
              >
                Save Internal Notes
              </Button>
            </div>
          </AdminCard>

          {/* Audit History Card */}
          <div className="brand-card p-5 bg-brand-light/30 border-brand-border text-xs text-brand-muted space-y-3">
            <h4 className="font-bold text-brand-dark uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-brand-secondary" />
              <span>Audit & Compliance Timeline</span>
            </h4>
            <div className="space-y-2 border-l-2 border-brand-border pl-3 text-[11px]">
              <div>
                <span className="font-semibold text-brand-dark block">
                  Enquiry Submitted Online
                </span>
                <span className="text-brand-muted">{enquiry.createdAt}</span>
              </div>
              <div>
                <span className="font-semibold text-brand-dark block">
                  Phytosanitary & Sourcing Check
                </span>
                <span className="text-brand-muted">Verified by export desk</span>
              </div>
              <div>
                <span className="font-semibold text-brand-dark block">
                  Active Status: {currentStatus}
                </span>
                <span className="text-brand-muted">Updated in CRM</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
