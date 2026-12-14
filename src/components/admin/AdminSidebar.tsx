"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Layers,
  Inbox,
  Award,
  Languages,
  FileText,
  Image as ImageIcon,
  Newspaper,
  Search,
  Settings,
  Users,
  LogOut,
  X,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ADMIN_NAV_ITEMS = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Categories", href: "/admin/categories", icon: Layers },
  { name: "Enquiries & RFQs", href: "/admin/enquiries", icon: Inbox, badge: "6 New" },
  { name: "Certificates", href: "/admin/certificates", icon: Award },
  { name: "Translations", href: "/admin/translations", icon: Languages },
  { name: "Page Content", href: "/admin/content", icon: FileText },
  { name: "Hero Banners", href: "/admin/banners", icon: ImageIcon },
  { name: "News & Articles", href: "/admin/news", icon: Newspaper },
  { name: "SEO Management", href: "/admin/seo", icon: Search },
  { name: "Site Settings", href: "/admin/settings", icon: Settings },
  { name: "Users & Roles", href: "/admin/users", icon: Users },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.warn("Logout error:", err);
    }
    router.push("/admin/login");
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col bg-brand-primary text-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 border-r border-brand-secondary/40",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-brand-secondary/40">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="bg-white rounded-lg px-1.5 py-1 shadow-sm shrink-0">
              <Image
                src="/images/logo-mark.png"
                alt="Mohanlal & Sons Exim Logo"
                width={84}
                height={56}
                className="h-7 w-auto object-contain"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Mohanlal Exim
              </span>
              <span className="text-[10px] text-brand-accent uppercase tracking-widest">
                Management Portal
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded text-white/70 hover:text-white hover:bg-brand-secondary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-light/60">
            Main Management
          </div>
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => {
                  if (window.innerWidth < 1024) onClose();
                }}
                className={cn(
                  "flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors group",
                  isActive
                    ? "bg-brand-secondary text-white font-semibold shadow-sm"
                    : "text-brand-light/80 hover:bg-brand-secondary/40 hover:text-white"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive ? "text-brand-accent" : "text-brand-light/60 group-hover:text-white"
                    )}
                  />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-brand-accent text-brand-dark">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer shortcuts */}
        <div className="p-4 border-t border-brand-secondary/40 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-brand-light/80 hover:bg-brand-secondary/50 hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="h-3.5 w-3.5 text-brand-accent" />
              <span>View Live Website</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-rose-300 hover:bg-rose-950/40 hover:text-rose-200 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

