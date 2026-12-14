"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  Phone,
  Mail,
  Clock,
  MapPin,
  MessageSquare,
  Send,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea, Select } from "@/components/ui/FormField";
import { buildLocalizedHref } from "@/i18n/config";

import { useSiteSettings } from "@/components/providers/SiteSettingsContext";
import { isRealEmail, sanitizeWhatsAppDigits } from "@/lib/siteConfig";

export default function ContactPage() {
  const settings = useSiteSettings();
  const locale = useLocale();
  const t = useTranslations("Contact");
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const tQuote = useTranslations("Quote");

  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    country: "",
    subject: "Agricultural Export Enquiry",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.name,
          companyName: formData.company || "Direct Trade Consignee",
          country: formData.country || "International",
          email: formData.email,
          phone: formData.phone || "+91 00000 00000",
          productName: formData.subject,
          quantity: "Standard Consignment",
          packaging: "Standard Packaging",
          destinationPort: "Destination Seaport to be confirmed",
          message:
            formData.message && formData.message.length >= 5
              ? formData.message
              : "Inbound general enquiry submitted through international website contact form.",
        }),
      });
    } catch (err) {
      console.warn("Contact submission API error:", err);
    } finally {
      setIsLoading(false);
      setIsSubmitted(true);
    }
  };

  const waDigits = sanitizeWhatsAppDigits(settings.whatsapp || settings.phone);
  const whatsappMessage = encodeURIComponent(
    settings.whatsappWelcomeMsg ||
    "Hello Mohanlal & Sons Exim Private Limited. I am interested in your agricultural products and would like to discuss a business enquiry."
  );
  const whatsappUrl = `https://wa.me/${waDigits}?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col antialiased">
      <PublicHeader />

      {/* Header Banner */}
      <section className="bg-brand-primary text-white py-12 sm:py-16 border-b border-brand-secondary/40 relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <Image
            src="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1600&q=80"
            alt="Customer support"
            fill
            className="object-cover"
          />
        </div>
        <MainContainer className="relative z-10 text-start">
          <Breadcrumb
            items={[
              { label: tNav("home"), href: buildLocalizedHref("/", locale) },
              { label: tNav("contact"), current: true },
            ]}
            className="text-white/70"
          />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/10 text-brand-accent border border-white/10 mb-3.5">
              <Phone className="h-3.5 w-3.5" />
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
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-secondary mb-1.5 block">
                  {t("infoEyebrow")}
                </span>
                <h2 className="text-2xl font-bold text-brand-dark mb-3">
                  {t("infoTitle")}
                </h2>
                <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                  {t("infoDesc")}
                </p>
              </div>

              {/* Verified Contact Card */}
              <div className="brand-card p-6 space-y-5 bg-white">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-brand-light flex items-center justify-center text-brand-primary shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted block">
                      {t("phoneTitle")}
                    </span>
                    <a
                      href={`tel:${(settings.phone || "+918871029820").replace(/[^\d+]/g, "")}`}
                      dir="ltr"
                      className="text-base font-bold text-brand-primary hover:text-brand-accent transition-colors block"
                    >
                      {settings.phone || tCommon("helpline")}
                    </a>
                    <span className="text-[11px] text-brand-muted">
                      {t("phoneHint")}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-4 border-t border-brand-border/60 pt-4">
                  <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted block">
                      {t("whatsappTitle")}
                    </span>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      dir="ltr"
                      className="text-base font-bold text-emerald-700 hover:text-emerald-800 transition-colors block"
                    >
                      {settings.whatsapp || settings.phone || tCommon("helpline")}
                    </a>
                    <span className="text-[11px] text-brand-muted">
                      {t("whatsappHint")}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-4 border-t border-brand-border/60 pt-4">
                  <div className="h-10 w-10 rounded-lg bg-brand-light flex items-center justify-center text-brand-primary shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted block">
                      {t("hoursTitle")}
                    </span>
                    <span className="text-sm font-semibold text-brand-dark block">
                      {settings.businessHours || tCommon("businessHoursValue")}
                    </span>
                    <span className="text-[11px] text-brand-muted">
                      {t("hoursSub")}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-4 border-t border-brand-border/60 pt-4">
                  <div className="h-10 w-10 rounded-lg bg-brand-light flex items-center justify-center text-brand-primary shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted block">
                      {t("emailTitle")}
                    </span>
                    {isRealEmail(settings.officialEmail) ? (
                      <a
                        href={`mailto:${settings.officialEmail}`}
                        className="text-sm font-semibold text-brand-primary hover:text-brand-accent transition-colors block break-all"
                      >
                        {settings.officialEmail}
                      </a>
                    ) : (
                      <span className="text-sm font-semibold text-brand-muted italic block">
                        {settings.officialEmail || tCommon("toBeProvided")}
                      </span>
                    )}
                    <span className="text-[11px] text-brand-muted">
                      {t("emailHint")}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-4 border-t border-brand-border/60 pt-4">
                  <div className="h-10 w-10 rounded-lg bg-brand-light flex items-center justify-center text-brand-primary shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted block">
                      {t("addressTitle")}
                    </span>
                    <span
                      className={`text-sm font-semibold block ${settings.registeredAddress.includes("To be provided")
                          ? "text-brand-muted italic"
                          : "text-brand-dark"
                        }`}
                    >
                      {settings.registeredAddress &&
                        settings.registeredAddress !== "[To be provided, India]"
                        ? settings.registeredAddress
                        : tCommon("toBeProvidedIndia")}
                    </span>
                    <span className="text-[11px] text-brand-muted">
                      {t("addressHint")}
                    </span>
                  </div>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  leftIcon={<MessageSquare className="h-5 w-5 text-emerald-600" />}
                  className="bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                >
                  {t("startWhatsapp")}
                </Button>
              </a>
            </div>

            {/* Right Column: Contact Inquiry Form */}
            <div className="lg:col-span-7">
              <div className="brand-card p-6 sm:p-10 bg-white">
                <div className="mb-6">
                  <h3 className="text-xl sm:text-2xl font-bold text-brand-dark mb-2">
                    {t("formTitle")}
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                    {t("formDesc")}
                  </p>
                </div>

                {isSubmitted ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mx-auto">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h4 className="text-lg font-bold text-emerald-900">
                      {t("submittedTitle")}
                    </h4>
                    <p className="text-xs text-emerald-800 leading-relaxed max-w-md mx-auto">
                      {t("submittedDesc")}
                    </p>
                    <div className="pt-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setIsSubmitted(false)}
                      >
                        {tQuote("confirmation.submitAnother")}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label={tQuote("fullName")} required>
                        <Input
                          placeholder="Your Name"
                          required
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                        />
                      </FormField>

                      <FormField label={tQuote("companyName")} required>
                        <Input
                          placeholder="Company / Organization"
                          required
                          value={formData.company}
                          onChange={(e) =>
                            setFormData({ ...formData, company: e.target.value })
                          }
                        />
                      </FormField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label={tQuote("email")} required>
                        <Input
                          type="email"
                          placeholder="email@company.com"
                          required
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                        />
                      </FormField>

                      <FormField label={tQuote("phone")} required>
                        <Input
                          dir="ltr"
                          placeholder="+971 / +966 / +1 ..."
                          required
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                        />
                      </FormField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label={tQuote("country")} required>
                        <Input
                          placeholder="UAE, Saudi Arabia, UK..."
                          required
                          value={formData.country}
                          onChange={(e) =>
                            setFormData({ ...formData, country: e.target.value })
                          }
                        />
                      </FormField>

                      <FormField label={tQuote("product")}>
                        <Select
                          value={formData.subject}
                          onChange={(e) =>
                            setFormData({ ...formData, subject: e.target.value })
                          }
                          options={[
                            { label: "Fresh Garlic Export", value: "Fresh Garlic" },
                            { label: "Fresh Red Onion Export", value: "Fresh Red Onion" },
                            { label: "Fresh Fruits (Pomegranate / Mango)", value: "Fresh Fruits" },
                            { label: "Fresh Vegetables", value: "Fresh Vegetables" },
                            { label: "Dehydrated Products (Planned)", value: "Dehydrated" },
                            { label: "General Business Partnership", value: "Partnership" },
                          ]}
                        />
                      </FormField>
                    </div>

                    <FormField
                      label={tQuote("message")}
                      required
                    >
                      <Textarea
                        rows={4}
                        required
                        placeholder="..."
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                      />
                    </FormField>

                    <div className="pt-2">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        fullWidth
                        isLoading={isLoading}
                        rightIcon={<Send className="h-4 w-4" />}
                      >
                        {isLoading ? t("submittingBtn") : t("submitBtn")}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Google Map Embed / Geographic Hub */}
          <section className="mt-16 text-left">
            <div className="brand-card overflow-hidden bg-white">
              <div className="p-6 border-b border-brand-border bg-brand-light/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-brand-dark">
                    Corporate Headquarters & Indian Sourcing Location
                  </h3>
                  <p className="text-xs text-brand-muted">
                    Operating across prime agricultural belts of western and central India.
                  </p>
                </div>
                <a
                  href={settings.googleMapsLink || "https://maps.google.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:text-brand-accent transition-colors"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Map View */}
              <div className="relative aspect-[21/9] min-h-[300px] w-full bg-brand-light flex items-center justify-center">
                <iframe
                  title="Mohanlal & Sons Exim Location Hub"
                  width="100%"
                  height="100%"
                  className="border-0 w-full h-full min-h-[300px]"
                  src={
                    settings.googleMapsEmbedUrl ||
                    "https://maps.google.com/maps?q=India&t=&z=5&ie=UTF8&iwloc=&output=embed"
                  }
                  loading="lazy"
                />
              </div>
            </div>
          </section>
        </MainContainer>
      </main>

      <PublicFooter />
    </div>
  );
}

