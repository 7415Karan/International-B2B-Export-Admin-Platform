"use client";

import React, { useState } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { Breadcrumb, type BreadcrumbItem } from "../ui/Breadcrumb";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  title = "Management Dashboard",
  subtitle = "Mohanlal & Sons Exim Private Limited",
  breadcrumbs = [{ label: "Admin", href: "/admin/dashboard" }],
  actions,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      dir="ltr"
      className="min-h-screen bg-brand-bg flex flex-col lg:flex-row antialiased text-left"
    >
      {/* Sidebar Component */}
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AdminHeader
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          title={title}
          subtitle={subtitle}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Breadcrumbs & Top Actions Bar */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <Breadcrumb items={breadcrumbs} />
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-brand-dark">
                {title}
              </h2>
            </div>
            {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
          </div>

          {/* Children View */}
          <div className="space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};

