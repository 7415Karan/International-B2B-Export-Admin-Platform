"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/FormField";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin/dashboard";

  const [email, setEmail] = useState("admin@mohanlalexim.com");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isRateLimited, setIsRateLimited] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setIsRateLimited(false);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.status === 429) {
        setIsRateLimited(true);
        throw new Error(
          data.error ||
            "Too many failed login attempts. Account temporarily locked for 15 minutes."
        );
      }

      if (!res.ok || !data.success) {
        throw new Error(
          data.error || "Authentication failed. Please verify credentials."
        );
      }

      // Successful login redirect
      const destination =
        callbackUrl.startsWith("/admin") ? callbackUrl : "/admin/dashboard";
      router.push(destination);
    } catch (err: any) {
      setError(err.message || "Invalid administrative credentials or network error.");
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl shadow-elevated border border-brand-border text-left">
      <div className="mb-6 border-b border-brand-border/60 pb-4">
        <h2 className="text-base font-bold text-brand-dark flex items-center gap-2">
          <Lock className="h-4 w-4 text-brand-primary" />
          <span>Administrative Sign In</span>
        </h2>
        <p className="text-xs text-brand-muted mt-1">
          Authorized personnel only. Access sessions are encrypted, role-verified, and audit-logged.
        </p>
      </div>

      {error && (
        <div
          className={`mb-4 p-3.5 rounded-lg border text-xs font-medium flex items-start gap-2.5 ${
            isRateLimited
              ? "bg-amber-50 border-amber-300 text-amber-900"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <div className="flex-1">{error}</div>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <FormField label="Administrator Email" required>
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@mohanlalexim.com"
            leftIcon={<Mail className="h-4 w-4" />}
          />
        </FormField>

        <FormField label="Security Password" required>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              leftIcon={<Lock className="h-4 w-4" />}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-dark transition-colors focus:outline-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </FormField>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            className="w-full justify-center"
            isLoading={isLoading}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Authenticate & Access Console
          </Button>
        </div>
      </form>

      {/* Security Credentials & Governance Notice */}
      <div className="mt-6 pt-5 border-t border-brand-border/60 text-[11px] text-brand-muted space-y-2">
        <div className="flex items-center gap-2 text-brand-secondary font-semibold">
          <ShieldCheck className="h-4 w-4 text-brand-success" />
          <span>Role-Based Enterprise Access Control (RBAC)</span>
        </div>
        <p className="text-[10px] text-brand-muted/80 leading-relaxed">
          Public registration is strictly disabled. New administrative accounts are provisioned exclusively by Super Administrators or the offline CLI tool.
        </p>
      </div>

      <div className="mt-4 pt-4 border-t border-brand-border/40 text-center">
        <Link
          href="/"
          className="text-xs text-brand-secondary hover:text-brand-primary font-medium transition-colors"
        >
          ← Return to Public Export Portal
        </Link>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-brand-primary flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background glow ornamentation */}
      <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-brand-secondary/40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-brand-accent/20 blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        {/* Brand Logo */}
        <div className="inline-flex bg-white rounded-2xl px-5 py-3 shadow-elevated mb-4 border border-white/20">
          <Image
            src="/images/logo.png"
            alt="Mohanlal & Sons Exim Private Limited Logo"
            width={113}
            height={80}
            priority
            className="h-16 w-auto object-contain"
          />
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight uppercase">
          Mohanlal & Sons Exim
        </h1>
        <p className="text-xs text-brand-accent font-semibold uppercase tracking-wider mt-0.5">
          International Trade Management Console
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Suspense
          fallback={
            <div className="bg-white py-12 px-6 rounded-2xl text-center text-xs text-brand-muted">
              Loading security portal...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
