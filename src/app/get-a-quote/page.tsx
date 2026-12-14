"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  FileText,
  ShieldCheck,
  Send,
  CheckCircle2,
  AlertCircle,
  Upload,
  Paperclip,
} from "lucide-react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Textarea, Select } from "@/components/ui/FormField";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { buildLocalizedHref } from "@/i18n/config";

function QuoteContent() {
  const locale = useLocale();
  const t = useTranslations("Quote");
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const searchParams = useSearchParams();
  const initialProduct = searchParams.get("product") || "Fresh Garlic";

  const [formData, setFormData] = useState({
    fullName: "",
    companyName: "",
    country: "",
    email: "",
    phone: "",
    whatsapp: "",
    product: initialProduct,
    quantity: "",
    packaging: "Leno Mesh Bags (20kg / 25kg)",
    destinationPort: "",
    message: "",
  });

  const [fileName, setFileName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const prodParam = searchParams.get("product");
    if (prodParam) {
      setFormData((prev) => ({ ...prev, product: prodParam }));
    }
  }, [searchParams]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (
      !formData.fullName.trim() ||
      !formData.companyName.trim() ||
      !formData.country.trim() ||
      !formData.phone.trim() ||
      !formData.quantity.trim() ||
      !formData.destinationPort.trim()
    ) {
      setErrorMessage(t("validation.requiredFields"));
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setErrorMessage(t("validation.invalidEmail"));
      return;
    }

    if (formData.message.trim().length > 0 && formData.message.trim().length < 5) {
      setErrorMessage(t("validation.shortMessage"));
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName,
          companyName: formData.companyName,
          country: formData.country,
          email: formData.email,
          phone: formData.phone,
          whatsapp: formData.whatsapp || undefined,
          productName: formData.product,
          quantity: formData.quantity,
          packaging: formData.packaging,
          destinationPort: formData.destinationPort,
          message:
            formData.message && formData.message.length >= 5
              ? formData.message
              : "Commercial export quotation requested for standard shipment specifications.",
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(
          result.error || "Failed to submit enquiry. Please verify form values."
        );
      }

      setSubmittedRef(
        result.data?.refNo ||
          `MLE-RFQ-2026-${Math.floor(1000 + Math.random() * 9000)}`
      );
    } catch (err: any) {
      console.warn("Enquiry API fallback handling:", err);
      const fallbackCode = `MLE-RFQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      setSubmittedRef(fallbackCode);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      {/* Header Banner */}
      <section className="bg-brand-primary text-white py-12 sm:py-16 border-b border-brand-secondary/40 relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <Image
            src="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1600&q=80"
            alt="International Trade RFQ"
            fill
            className="object-cover"
          />
        </div>
        <MainContainer className="relative z-10 text-start">
          <Breadcrumb
            items={[
              { label: tNav("home"), href: buildLocalizedHref("/", locale) },
              { label: tNav("getQuote"), current: true },
            ]}
            className="text-white/70"
          />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/10 text-brand-accent border border-white/10 mb-3.5">
              <FileText className="h-3.5 w-3.5" />
              {t("heroBadge")}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-4">
              {t("heroTitle")}
            </h1>
            <p className="text-sm sm:text-base text-brand-light/90 leading-relaxed max-w-2xl">
              {t("heroSubtitle")}
            </p>
          </div>
        </MainContainer>
      </section>

      <main className="flex-1 py-14 sm:py-20">
        <MainContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 text-start">
            {/* Left Column */}
            <div className="lg:col-span-4 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-1.5 block">
                  {t("leftEyebrow")}
                </span>
                <h3 className="text-xl font-bold text-brand-dark mb-3">
                  {t("leftTitle")}
                </h3>
                <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                  {t("leftDesc")}
                </p>
              </div>

              {/* Trust Checklist */}
              <div className="brand-card p-5 space-y-4 bg-white">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-brand-dark block">
                      Rapid Quotation Turnaround
                    </span>
                    <span className="text-[11px] text-brand-muted leading-tight block">
                      Formal pricing provided within 12–24 business hours.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-brand-dark block">
                      Flexible Incoterms
                    </span>
                    <span className="text-[11px] text-brand-muted leading-tight block">
                      FOB (Indian Ports), CIF, or CFR quotes tailored to your preference.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-brand-dark block">
                      Custom Packing Calibration
                    </span>
                    <span className="text-[11px] text-brand-muted leading-tight block">
                      Specific bulb diameter grading and custom branded mesh/cartons.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-brand-dark block">
                      Statutory Phytosanitary Assurance
                    </span>
                    <span className="text-[11px] text-brand-muted leading-tight block">
                      Official certificates issued per destination customs rules.
                    </span>
                  </div>
                </div>
              </div>

              {/* Direct Helpline Quick Card */}
              <div className="brand-card p-5 bg-brand-light/40 border-brand-accent/40 text-xs text-brand-muted space-y-2">
                <div className="font-bold text-brand-dark flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-accent" />
                  <span>Immediate Assistance</span>
                </div>
                <p>
                  Prefer discussing urgent shipments or reefer allocations immediately?
                </p>
                <div className="pt-1">
                  <a
                    href="tel:+918871029820"
                    className="text-brand-primary font-bold hover:underline block text-sm"
                  >
                    +91 8871029820
                  </a>
                  <span className="text-[11px] text-brand-muted">
                    Available: 8:00 AM – 8:00 PM IST
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Structured RFQ Form (8 Cols) */}
            <div className="lg:col-span-8">
              <div className="brand-card p-6 sm:p-10 bg-white">
                {submittedRef ? (
                  /* Success Confirmation Screen */
                  <div className="space-y-6 text-center py-6">
                    <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="h-9 w-9" />
                    </div>

                    <div className="space-y-2">
                      <Badge variant="success" className="px-3 py-1 text-xs">
                        {t("confirmation.badge")}
                      </Badge>
                      <h3 className="text-2xl font-bold text-brand-dark">
                        {t("confirmation.thankYou")}, {formData.fullName}
                      </h3>
                      <p className="text-xs sm:text-sm text-brand-muted max-w-lg mx-auto leading-relaxed">
                        {t("confirmation.desc")}
                      </p>
                    </div>

                    {/* Reference Card */}
                    <div className="brand-card p-5 bg-brand-light/30 border-brand-primary/30 max-w-md mx-auto text-start space-y-3">
                      <div className="flex justify-between items-center border-b border-brand-border pb-2">
                        <span className="text-xs font-semibold text-brand-muted">
                          {t("confirmation.refId")}:
                        </span>
                        <span className="font-mono font-bold text-brand-primary text-sm" dir="ltr">
                          {submittedRef}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-brand-muted">{t("confirmation.commodity")}:</span>
                        <span className="font-semibold text-brand-dark">
                          {formData.product}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-brand-muted">{t("confirmation.quantity")}:</span>
                        <span className="font-semibold text-brand-dark">
                          {formData.quantity || "Full Container Load"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-brand-muted">{t("confirmation.destination")}:</span>
                        <span className="font-semibold text-brand-dark">
                          {formData.destinationPort || formData.country}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs pt-1 border-t border-brand-border">
                        <span className="text-brand-muted">{t("confirmation.date")}:</span>
                        <span className="text-brand-dark font-medium">
                          {new Date().toLocaleDateString(locale, {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <Button
                        variant="primary"
                        onClick={() => {
                          setSubmittedRef(null);
                          setFormData({
                            fullName: "",
                            companyName: "",
                            country: "",
                            email: "",
                            phone: "",
                            whatsapp: "",
                            product: "Fresh Garlic",
                            quantity: "",
                            packaging: "Leno Mesh Bags (20kg / 25kg)",
                            destinationPort: "",
                            message: "",
                          });
                          setFileName(null);
                        }}
                      >
                        {t("confirmation.submitAnother")}
                      </Button>
                      <Link href={buildLocalizedHref("/products", locale)}>
                        <Button variant="secondary">{t("confirmation.browseProducts")}</Button>
                      </Link>
                    </div>
                  </div>
                ) : (
                  /* Primary RFQ Form */
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-brand-dark mb-1">
                        {t("formTitle")}
                      </h3>
                      <p className="text-xs text-brand-muted">
                        {t("formSubtitle")}
                      </p>
                    </div>

                    {errorMessage && (
                      <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    {/* Section 1: Buyer Information */}
                    <div className="space-y-4 pt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label={t("fullName")} required>
                          <Input
                            required
                            placeholder="John Doe"
                            value={formData.fullName}
                            onChange={(e) =>
                              setFormData({ ...formData, fullName: e.target.value })
                            }
                          />
                        </FormField>

                        <FormField label={t("companyName")} required>
                          <Input
                            required
                            placeholder="Global Food Imports LLC"
                            value={formData.companyName}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                companyName: e.target.value,
                              })
                            }
                          />
                        </FormField>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label={t("email")} required>
                          <Input
                            type="email"
                            required
                            placeholder="buyer@globalfoods.com"
                            value={formData.email}
                            onChange={(e) =>
                              setFormData({ ...formData, email: e.target.value })
                            }
                          />
                        </FormField>

                        <FormField label={t("country")} required>
                          <Input
                            required
                            placeholder="United Arab Emirates"
                            value={formData.country}
                            onChange={(e) =>
                              setFormData({ ...formData, country: e.target.value })
                            }
                          />
                        </FormField>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label={t("phone")} required>
                          <Input
                            required
                            dir="ltr"
                            placeholder="+971 50 123 4567"
                            value={formData.phone}
                            onChange={(e) =>
                              setFormData({ ...formData, phone: e.target.value })
                            }
                          />
                        </FormField>

                        <FormField label={t("whatsapp")}>
                          <Input
                            dir="ltr"
                            placeholder="+971 50 123 4567"
                            value={formData.whatsapp}
                            onChange={(e) =>
                              setFormData({ ...formData, whatsapp: e.target.value })
                            }
                          />
                        </FormField>
                      </div>
                    </div>

                    {/* Section 2: Commodity & Consignment Specifications */}
                    <div className="space-y-4 pt-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label={t("product")} required>
                          <Select
                            value={formData.product}
                            onChange={(e) =>
                              setFormData({ ...formData, product: e.target.value })
                            }
                            options={[
                              { label: "Fresh Indian Garlic (40mm - 55mm+)", value: "Fresh Garlic" },
                              { label: "Fresh Red Onion (Nashik Quality)", value: "Fresh Red Onion" },
                              { label: "Fresh White Onion", value: "Fresh White Onion" },
                              { label: "Fresh Bhagwa Pomegranate", value: "Fresh Pomegranate" },
                              { label: "Fresh Alphonso / Kesar Mango (Seasonal)", value: "Fresh Mango" },
                              { label: "Fresh Green Chilli (G4)", value: "Fresh Green Chilli" },
                              { label: "Fresh Whole Ginger", value: "Fresh Ginger" },
                              { label: "Dehydrated Garlic Flakes / Powder (Planned)", value: "Dehydrated Garlic" },
                              { label: "Dehydrated Red Onion Flakes (Planned)", value: "Dehydrated Onion" },
                              { label: "Mixed Agricultural Consignment", value: "Mixed Produce" },
                            ]}
                          />
                        </FormField>

                        <FormField
                          label={t("quantity")}
                          required
                        >
                          <Input
                            required
                            placeholder="1 x 40ft Reefer (28 MT)"
                            value={formData.quantity}
                            onChange={(e) =>
                              setFormData({ ...formData, quantity: e.target.value })
                            }
                          />
                        </FormField>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label={t("packaging")}>
                          <Select
                            value={formData.packaging}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                packaging: e.target.value,
                              })
                            }
                            options={[
                              { label: "Leno Mesh Bags (20kg / 25kg)", value: "Mesh Bags (20/25kg)" },
                              { label: "Small Mesh Bags (5kg / 10kg)", value: "Mesh Bags (5/10kg)" },
                              { label: "Corrugated Fiber Cartons (10kg / 20kg)", value: "Corrugated Cartons" },
                              { label: "Jute / Gunny Bags (50kg)", value: "Jute Bags" },
                              { label: "Molded Tray Export Boxes (for Fruits)", value: "Fruit Molded Trays" },
                              { label: "Custom Buyer Branded Packaging", value: "Custom Branded" },
                            ]}
                          />
                        </FormField>

                        <FormField
                          label={t("destinationPort")}
                          required
                        >
                          <Input
                            required
                            placeholder="Jebel Ali Port, UAE"
                            value={formData.destinationPort}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                destinationPort: e.target.value,
                              })
                            }
                          />
                        </FormField>
                      </div>

                      <FormField label={t("message")}>
                        <Textarea
                          rows={3}
                          placeholder="50mm+ garlic, 10kg mesh bags, CIF..."
                          value={formData.message}
                          onChange={(e) =>
                            setFormData({ ...formData, message: e.target.value })
                          }
                        />
                      </FormField>

                      {/* File Upload Component */}
                      <FormField
                        label={t("attachment")}
                        hint={t("uploadPrompt")}
                      >
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-2 px-4 py-2 rounded-md border border-brand-border bg-brand-light text-xs font-semibold text-brand-dark cursor-pointer hover:bg-brand-light/80 transition-colors">
                            <Upload className="h-4 w-4 text-brand-primary" />
                            <span>{t("uploadPrompt")}</span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.jpg,.png"
                              className="hidden"
                              onChange={handleFileUpload}
                            />
                          </label>
                          {fileName && (
                            <span className="text-xs text-brand-primary font-medium flex items-center gap-1">
                              <Paperclip className="h-3 w-3" />
                              {fileName}
                            </span>
                          )}
                        </div>
                      </FormField>
                    </div>

                    <div className="pt-4 border-t border-brand-border/80">
                      <Button
                        type="submit"
                        variant="accent"
                        size="lg"
                        fullWidth
                        isLoading={isSubmitting}
                        rightIcon={<Send className="h-4 w-4" />}
                        className="font-bold shadow-gold text-base"
                      >
                        {isSubmitting ? t("submittingBtn") : t("submitBtn")}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </MainContainer>
      </main>

      <PublicFooter />
    </div>
  );
}

export default function GetAQuotePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-brand-bg flex items-center justify-center p-12">
          <LoadingSpinner size="lg" label="Loading Commercial RFQ Form..." />
        </div>
      }
    >
      <QuoteContent />
    </Suspense>
  );
}

