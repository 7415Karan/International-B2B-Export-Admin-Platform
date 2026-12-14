"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Plus,
  Shield,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Lock,
  Eye,
  EyeOff,
  History,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminTable, type Column } from "@/components/admin/AdminTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Select } from "@/components/ui/FormField";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ADMIN_USERS, type AdminUserItem } from "@/data/adminMock";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserItem[]>(ADMIN_USERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "Export Sales Manager" as any,
  });

  // Load real users on mount
  useEffect(() => {
    fetch("/api/admin/users")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.success && Array.isArray(data.data) && data.data.length > 0) {
          setUsers(data.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name.trim() || !newUser.email.trim() || !newUser.password) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create administrator user.");
      }

      setUsers((prev) => [...prev, data.data]);
      setShowAddModal(false);
      setStatusMessage(`Administrator account for ${newUser.name} provisioned successfully!`);
      setNewUser({
        name: "",
        email: "",
        password: "",
        role: "Export Sales Manager",
      });
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to create user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setErrorMessage(null);

    try {
      const res = await fetch(`/api/admin/users/${deleteId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to remove user account.");
      }

      setUsers((prev) => prev.filter((u) => u.id !== deleteId));
      setStatusMessage("Administrator account successfully revoked.");
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to delete account.");
    } finally {
      setDeleteId(null);
    }
  };

  const columns: Column<AdminUserItem>[] = [
    {
      header: "Administrator Name & Email",
      cell: (item) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-brand-primary text-white flex items-center justify-center font-bold text-xs shrink-0">
            {item.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <span className="font-bold text-brand-dark block text-xs">
              {item.name}
            </span>
            <span className="text-[11px] text-brand-muted">{item.email}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Access Role",
      accessorKey: "role",
      cell: (item) => {
        const r = String(item.role);
        if (r === "Super Admin" || r === "SUPER_ADMIN") {
          return <Badge variant="primary" dot>Super Admin</Badge>;
        }
        if (r === "Export Sales Manager" || r === "EXPORT_SALES_MANAGER") {
          return <Badge variant="secondary" dot>Export Sales Manager</Badge>;
        }
        if (r === "Documentation Officer" || r === "DOCUMENTATION_OFFICER") {
          return <Badge variant="accent" dot>Documentation Officer</Badge>;
        }
        return <Badge variant="outline">{item.role}</Badge>;
      },
    },
    {
      header: "Account Status",
      accessorKey: "status",
      cell: (item) => (
        <Badge variant={item.status === "Active" ? "success" : "outline"} dot>
          {item.status}
        </Badge>
      ),
    },
    {
      header: "Last Session Activity",
      accessorKey: "lastLogin",
      cell: (item) => (
        <span className="text-xs text-brand-muted">{item.lastLogin}</span>
      ),
    },
    {
      header: "Actions",
      align: "right",
      cell: (item) => {
        const isSuperAdmin =
          String(item.role) === "Super Admin" || String(item.role) === "SUPER_ADMIN";
        return (
          <div className="flex items-center justify-end gap-1.5">
            {!isSuperAdmin && (
              <button
                onClick={() => setDeleteId(item.id)}
                className="p-1.5 rounded hover:bg-rose-50 text-brand-muted hover:text-rose-600 transition-colors"
                title="Revoke Administrator Access"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <AdminLayout
      title="User Management & Role Permissions"
      subtitle="Manage internal administrative access, commercial roles, and activity authorizations"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "User Management", current: true },
      ]}
      actions={
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setErrorMessage(null);
            setShowAddModal(true);
          }}
          leftIcon={<Plus className="h-3.5 w-3.5" />}
        >
          Add Administrator
        </Button>
      }
    >
      {statusMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <AdminCard title="Authorized Management Personnel">
        <AdminTable columns={columns} data={users} />
      </AdminCard>

      {/* Role-Based Permissions Matrix */}
      <div className="brand-card p-6 bg-white text-left">
        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark mb-3 flex items-center gap-1.5">
          <Shield className="h-4 w-4 text-brand-primary" />
          <span>Role Permissions Matrix</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-brand-light/30 border border-brand-border">
            <span className="font-bold text-brand-primary block mb-1">
              Super Admin
            </span>
            <span className="text-brand-muted text-[11px] leading-relaxed">
              Full administrative privileges: add/delete users, manage settings, audit logs, and modify commodities.
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-brand-light/30 border border-brand-border">
            <span className="font-bold text-brand-secondary block mb-1">
              Export Sales Manager
            </span>
            <span className="text-brand-muted text-[11px] leading-relaxed">
              Enquiry management, status progression, proforma generation, buyer CRM, and commodities pricing review.
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-brand-light/30 border border-brand-border">
            <span className="font-bold text-brand-accent block mb-1">
              Documentation Officer
            </span>
            <span className="text-brand-muted text-[11px] leading-relaxed">
              Manage statutory certificates, phytosanitary records, fumigation checklists, and packaging specifications.
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-brand-light/30 border border-brand-border">
            <span className="font-bold text-brand-dark block mb-1">
              Quality Lead
            </span>
            <span className="text-brand-muted text-[11px] leading-relaxed">
              Update crop harvest seasonality, grading calibrations, and post-harvest inspection procedures.
            </span>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated border border-brand-border text-left">
            <h3 className="text-base font-bold text-brand-dark mb-1">
              Provision Administrator Account
            </h3>
            <p className="text-xs text-brand-muted mb-4">
              Credentials are encrypted using bcrypt hashing. Accounts are strictly non-public.
            </p>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleAdd} className="space-y-4">
              <FormField label="Full Name" required>
                <Input
                  required
                  placeholder="Officer Name"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                />
              </FormField>

              <FormField label="Corporate Email" required>
                <Input
                  type="email"
                  required
                  placeholder="officer@mohanlalexim.com"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                />
              </FormField>

              <FormField
                label="Security Password"
                required
                hint="Minimum 8 characters with at least one uppercase letter and one number"
              >
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••••••"
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser({ ...newUser, password: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-dark transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </FormField>

              <FormField label="Assigned Access Role" required>
                <Select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({ ...newUser, role: e.target.value as any })
                  }
                  options={[
                    { label: "Export Sales Manager", value: "Export Sales Manager" },
                    { label: "Documentation Officer", value: "Documentation Officer" },
                    { label: "Quality Lead", value: "Quality Lead" },
                    { label: "Super Admin", value: "Super Admin" },
                  ]}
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
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  isLoading={isSubmitting}
                >
                  Provision User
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
        title="Revoke Administrator Access?"
        description="Are you sure you want to deactivate and remove this administrative account? This action is recorded in the security audit logs."
        confirmLabel="Yes, Revoke Access"
        variant="danger"
      />
    </AdminLayout>
  );
}
