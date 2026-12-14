"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Menu, Bell, Shield, LogOut } from "lucide-react";

interface AdminHeaderProps {
  onToggleSidebar: () => void;
  title?: string;
  subtitle?: string;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onToggleSidebar,
  title = "Management Console",
  subtitle = "Mohanlal & Sons Exim Private Limited",
}) => {
  const router = useRouter();
  const [user, setUser] = useState<{
    name: string;
    email: string;
    role: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.success && data.user) {
          setUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.warn("Logout error:", err);
    }
    router.push("/admin/login");
  };

  const displayName = user?.name || "Super Administrator";
  const displayRole = user?.role === "SUPER_ADMIN" ? "Super Admin" : user?.role || "Administrator";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-brand-border bg-white px-4 sm:px-6 lg:px-8 shadow-subtle">
      {/* Left section: Hamburger + Page Title */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle Sidebar"
          className="lg:hidden p-2 rounded-md text-brand-dark hover:bg-brand-light border border-brand-border"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="text-left">
          <h1 className="text-sm sm:text-base font-bold text-brand-dark leading-tight">
            {title}
          </h1>
          <p className="text-[11px] text-brand-muted hidden sm:block">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right section: Quick stats, alerts, profile */}
      <div className="flex items-center gap-3">
        {/* System Status Pill */}
        <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>System Online</span>
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="View notifications"
          className="relative p-2 rounded-lg text-brand-muted hover:text-brand-dark hover:bg-brand-light transition-colors"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent" />
          </span>
        </button>

        {/* Admin User Profile */}
        <div className="flex items-center gap-2 pl-2 border-l border-brand-border">
          <div className="h-8 w-8 rounded-full bg-brand-primary text-white flex items-center justify-center font-bold text-xs shadow-sm">
            {initials}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-bold text-brand-dark leading-none">
              {displayName}
            </span>
            <span className="text-[10px] text-brand-muted flex items-center gap-0.5 mt-0.5">
              <Shield className="h-2.5 w-2.5 text-brand-accent" />
              {displayRole}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign out of console"
            className="p-1.5 ml-1 rounded-md text-brand-muted hover:text-rose-600 hover:bg-rose-50 transition-colors"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
