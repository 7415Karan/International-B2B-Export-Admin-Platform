"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  FileCheck2,
  ExternalLink,
  Trash2,
  Edit,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Upload,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminTable, type Column } from "@/components/admin/AdminTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Select } from "@/components/ui/FormField";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface CertificateRecord {
  id: string;
  title: string;
  issuingAuthority: string;
  type: "Statutory" | "Food Safety" | "Tax / Corporate" | "Per Consignment";
  status: string;
  validityDetails: string;
  fileUrl?: string | null;
  cloudinaryPublicId?: string | null;
}

export default function AdminCertificatesPage() {
  const [certs, setCerts] = useState<CertificateRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificateRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formState, setFormState] = useState({
    title: "",
    issuingAuthority: "",
    type: "Statutory" as CertificateRecord["type"],
    status: "Verified & On File",
    validityDetails: "",
    fileUrl: "",
    cloudinaryPublicId: "",
  });

  const loadCertificates = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/certificates");
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.data)) {
        setCerts(data.data);
      }
    } catch {
      setErrorMsg("Unable to fetch certificates from server.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  const openCreateModal = () => {
    setEditingCert(null);
    setFormState({
      title: "",
      issuingAuthority: "",
      type: "Statutory",
      status: "Verified & On File",
      validityDetails: "Active Commercial Cycle",
      fileUrl: "",
      cloudinaryPublicId: "",
    });
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (cert: CertificateRecord) => {
    setEditingCert(cert);
    setFormState({
      title: cert.title,
      issuingAuthority: cert.issuingAuthority,
      type: cert.type,
      status: cert.status || "Verified & On File",
      validityDetails: cert.validityDetails,
      fileUrl: cert.fileUrl || "",
      cloudinaryPublicId: cert.cloudinaryPublicId || "",
    });
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleUploadScan = async (file: File | undefined) => {
    if (!file) return;
    setIsUploadingFile(true);
    setErrorMsg(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "certificates");
      fd.append("altText", formState.title || "Statutory Certificate Scan");

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Upload failed");
      }

      setFormState((prev) => ({
        ...prev,
        fileUrl: data.data.url,
        cloudinaryPublicId: data.data.cloudinaryPublicId,
      }));
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not upload certificate scan. You can paste a URL instead."
      );
    } finally {
      setIsUploadingFile(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);

    const payload = {
      title: formState.title,
      issuingAuthority: formState.issuingAuthority,
      type: formState.type,
      status: formState.status,
      validityDetails: formState.validityDetails,
      fileUrl: formState.fileUrl.trim() || null,
      cloudinaryPublicId: formState.cloudinaryPublicId.trim() || null,
    };

    try {
      const endpoint = editingCert
        ? `/api/certificates/${encodeURIComponent(editingCert.id)}`
        : "/api/certificates";
      const method = editingCert ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save certificate record.");
      }

      setModalOpen(false);
      setStatusMsg(
        editingCert
          ? `Updated "${formState.title}" — live on /quality.`
          : `Added "${formState.title}" — live on /quality.`
      );
      await loadCertificates();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save certificate."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/certificates/${encodeURIComponent(deleteId)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Delete failed");
      }
      setCerts((prev) => prev.filter((c) => c.id !== deleteId));
      setStatusMsg("Certificate removed from PostgreSQL & public /quality page.");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to delete certificate."
      );
    } finally {
      setDeleteId(null);
    }
  };

  const columns: Column<CertificateRecord>[] = [
    {
      header: "Document / Certificate Name",
      cell: (item) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-brand-light flex items-center justify-center text-brand-primary shrink-0">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-brand-dark block text-xs">
              {item.title}
            </span>
            <span className="text-[11px] text-brand-muted">
              Issued by: {item.issuingAuthority}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "Classification",
      accessorKey: "type",
      cell: (item) => <Badge variant="primary">{item.type}</Badge>,
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: (item) => (
        <Badge variant="success" dot>
          {item.status}
        </Badge>
      ),
    },
    {
      header: "Validity / Details",
      accessorKey: "validityDetails",
      cell: (item) => (
        <span className="text-xs text-brand-dark line-clamp-2 max-w-xs">
          {item.validityDetails}
        </span>
      ),
    },
    {
      header: "Actions",
      align: "right",
      cell: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          {item.fileUrl && (
            <a
              href={item.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded hover:bg-brand-light text-brand-muted hover:text-brand-primary"
              title="Open Uploaded Copy"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <button
            type="button"
            onClick={() => openEditModal(item)}
            className="p-1.5 rounded hover:bg-brand-light text-brand-muted hover:text-brand-secondary"
            title="Edit Certificate"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteId(item.id)}
            className="p-1.5 rounded hover:bg-rose-50 text-brand-muted hover:text-rose-600"
            title="Remove Document"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Certificates & Regulatory Registrations"
      subtitle="Manage statutory licenses, food safety registrations, and public /quality compliance cards"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Certificates", current: true },
      ]}
      actions={
        <Button
          variant="primary"
          size="sm"
          onClick={openCreateModal}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
        >
          Add Certificate
        </Button>
      }
    >
      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && !modalOpen && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <AdminCard
        title="Verified Statutory Documents & Licenses"
        description="Entries saved here dynamically control the Certificates & Regulatory Registrations section on /quality."
      >
        {isLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-brand-muted">
            <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
            <span>Loading certificates from PostgreSQL...</span>
          </div>
        ) : (
          <AdminTable columns={columns} data={certs} />
        )}
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated border border-brand-border text-left max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-brand-dark mb-4">
              {editingCert
                ? `Edit Certificate: ${editingCert.title}`
                : "Register New Certificate / License"}
            </h3>

            {errorMsg && (
              <div className="mb-3 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <FormField label="Certificate Title" required>
                <Input
                  required
                  placeholder="e.g. Import Export Code (IEC)"
                  value={formState.title}
                  onChange={(e) =>
                    setFormState({ ...formState, title: e.target.value })
                  }
                />
              </FormField>

              <FormField label="Issuing Authority" required>
                <Input
                  required
                  placeholder="e.g. DGFT, Ministry of Commerce & Industry"
                  value={formState.issuingAuthority}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      issuingAuthority: e.target.value,
                    })
                  }
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField label="Classification Type" required>
                  <Select
                    value={formState.type}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        type: e.target.value as CertificateRecord["type"],
                      })
                    }
                    options={[
                      { label: "Statutory", value: "Statutory" },
                      { label: "Food Safety", value: "Food Safety" },
                      { label: "Tax / Corporate", value: "Tax / Corporate" },
                      { label: "Per Consignment", value: "Per Consignment" },
                    ]}
                  />
                </FormField>

                <FormField label="Display Status Badge" required>
                  <Input
                    required
                    placeholder="Verified & On File"
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({ ...formState, status: e.target.value })
                    }
                  />
                </FormField>
              </div>

              <FormField label="Validity / Purpose Details" required>
                <Input
                  required
                  placeholder="e.g. Lifetime Statutory License / Valid until Dec 2028"
                  value={formState.validityDetails}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      validityDetails: e.target.value,
                    })
                  }
                />
              </FormField>

              <FormField
                label="Scanned Image Copy (Optional)"
                hint="Upload JPG/PNG/WebP via Cloudinary or paste a verified document URL"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-brand-border bg-brand-light text-xs font-semibold text-brand-dark cursor-pointer hover:bg-brand-border/50">
                      <Upload className="h-3.5 w-3.5 text-brand-primary" />
                      <span>
                        {isUploadingFile ? "Uploading..." : "Upload Scan"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={isUploadingFile}
                        onChange={(e) => handleUploadScan(e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                    {formState.fileUrl && (
                      <a
                        href={formState.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-brand-primary font-semibold hover:underline truncate max-w-[200px]"
                      >
                        View Uploaded File
                      </a>
                    )}
                  </div>
                  <Input
                    placeholder="Optional document URL (https://...)"
                    value={formState.fileUrl}
                    onChange={(e) =>
                      setFormState({ ...formState, fileUrl: e.target.value })
                    }
                  />
                </div>
              </FormField>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-brand-border">
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  isLoading={isSaving}
                >
                  {editingCert ? "Save Changes" : "Save Document Record"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Remove Regulatory Document?"
        description="Are you sure you want to remove this document record? It will also be removed from the public Quality & Standards page."
        confirmLabel="Yes, Remove"
        variant="danger"
      />
    </AdminLayout>
  );
}
