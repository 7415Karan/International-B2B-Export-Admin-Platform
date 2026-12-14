"use client";

import React, { useState, useEffect } from "react";
import {
  Phone,
  Mail,
  Clock,
  MapPin,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Users,
  Globe2,
  Anchor,
  Truck,
  Plus,
  Trash2,
} from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminCard } from "@/components/admin/AdminCard";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea, Select } from "@/components/ui/FormField";
import {
  DEFAULT_SITE_SETTINGS,
  type LeadershipProfile,
  type TargetRegionItem,
  type SeaportHubItem,
} from "@/lib/siteConfig";

export default function AdminSettingsPage() {
  const [companyName, setCompanyName] = useState(DEFAULT_SITE_SETTINGS.companyName);
  const [phone, setPhone] = useState(DEFAULT_SITE_SETTINGS.phone);
  const [whatsapp, setWhatsapp] = useState(DEFAULT_SITE_SETTINGS.whatsapp);
  const [businessHours, setBusinessHours] = useState(DEFAULT_SITE_SETTINGS.businessHours);
  const [officialEmail, setOfficialEmail] = useState(DEFAULT_SITE_SETTINGS.officialEmail);
  const [registeredAddress, setRegisteredAddress] = useState(DEFAULT_SITE_SETTINGS.registeredAddress);
  const [notificationEmail, setNotificationEmail] = useState(
    DEFAULT_SITE_SETTINGS.notificationEmail || "export@mohanlalexim.com"
  );
  const [defaultCurrency, setDefaultCurrency] = useState(DEFAULT_SITE_SETTINGS.defaultCurrency);
  const [defaultUnit, setDefaultUnit] = useState(DEFAULT_SITE_SETTINGS.defaultUnit);
  const [whatsappWelcomeMsg, setWhatsappWelcomeMsg] = useState(
    DEFAULT_SITE_SETTINGS.whatsappWelcomeMsg
  );
  const [googleMapsEmbedUrl, setGoogleMapsEmbedUrl] = useState(
    DEFAULT_SITE_SETTINGS.googleMapsEmbedUrl
  );
  const [googleMapsLink, setGoogleMapsLink] = useState(
    DEFAULT_SITE_SETTINGS.googleMapsLink
  );
  const [cinNumber, setCinNumber] = useState(DEFAULT_SITE_SETTINGS.cinNumber);
  const [showLeadership, setShowLeadership] = useState<boolean>(
    DEFAULT_SITE_SETTINGS.showLeadership
  );
  const [leadershipProfiles, setLeadershipProfiles] = useState<LeadershipProfile[]>(
    DEFAULT_SITE_SETTINGS.leadershipProfiles
  );
  const [exportTargetRegions, setExportTargetRegions] = useState<TargetRegionItem[]>(
    DEFAULT_SITE_SETTINGS.exportTargetRegions
  );
  const [indianSeaports, setIndianSeaports] = useState<SeaportHubItem[]>(
    DEFAULT_SITE_SETTINGS.indianSeaports
  );
  const [roadCorridorsNote, setRoadCorridorsNote] = useState(
    DEFAULT_SITE_SETTINGS.roadCorridorsNote
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (!active || !resData?.success || !resData.data) return;
        const d = resData.data;
        setCompanyName(d.companyName || DEFAULT_SITE_SETTINGS.companyName);
        setPhone(d.phone || DEFAULT_SITE_SETTINGS.phone);
        setWhatsapp(d.whatsapp || DEFAULT_SITE_SETTINGS.whatsapp);
        setBusinessHours(d.businessHours || DEFAULT_SITE_SETTINGS.businessHours);
        setOfficialEmail(d.officialEmail || DEFAULT_SITE_SETTINGS.officialEmail);
        setRegisteredAddress(
          d.registeredAddress || DEFAULT_SITE_SETTINGS.registeredAddress
        );
        if (d.notificationEmail) setNotificationEmail(d.notificationEmail);
        setDefaultCurrency(
          d.defaultCurrency || DEFAULT_SITE_SETTINGS.defaultCurrency
        );
        setDefaultUnit(d.defaultUnit || DEFAULT_SITE_SETTINGS.defaultUnit);
        setWhatsappWelcomeMsg(
          d.whatsappWelcomeMsg || DEFAULT_SITE_SETTINGS.whatsappWelcomeMsg
        );
        setGoogleMapsEmbedUrl(
          d.googleMapsEmbedUrl ?? DEFAULT_SITE_SETTINGS.googleMapsEmbedUrl
        );
        setGoogleMapsLink(
          d.googleMapsLink ?? DEFAULT_SITE_SETTINGS.googleMapsLink
        );
        setCinNumber(d.cinNumber || "");
        setShowLeadership(
          typeof d.showLeadership === "boolean" ? d.showLeadership : true
        );
        if (Array.isArray(d.leadershipProfiles) && d.leadershipProfiles.length > 0) {
          setLeadershipProfiles(d.leadershipProfiles);
        }
        if (Array.isArray(d.exportTargetRegions) && d.exportTargetRegions.length > 0) {
          setExportTargetRegions(d.exportTargetRegions);
        }
        if (Array.isArray(d.indianSeaports) && d.indianSeaports.length > 0) {
          setIndianSeaports(d.indianSeaports);
        }
        if (d.roadCorridorsNote) {
          setRoadCorridorsNote(d.roadCorridorsNote);
        }
      })
      .catch(() => {
        // Keep defaults
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          phone,
          whatsapp,
          businessHours,
          officialEmail,
          registeredAddress,
          notificationEmail,
          defaultCurrency,
          defaultUnit,
          whatsappWelcomeMsg,
          googleMapsEmbedUrl,
          googleMapsLink,
          cinNumber,
          showLeadership,
          leadershipProfilesJson: JSON.stringify(leadershipProfiles),
          exportTargetRegionsJson: JSON.stringify(exportTargetRegions),
          indianSeaportsJson: JSON.stringify(indianSeaports),
          roadCorridorsNote,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save site settings.");
      }

      setSuccessMsg(
        "All company profile details, contact channels, maps, leadership, and export routes are now live on the public website!"
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to persist site settings."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Company Profile & Dynamic Site Settings"
      subtitle="Manage live public contact details, registered office, Google Maps, leadership profiles, and export corridors"
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Settings", current: true },
      ]}
      actions={
        <Button
          variant="primary"
          size="sm"
          isLoading={isSaving}
          onClick={handleSave}
          leftIcon={<Save className="h-3.5 w-3.5" />}
        >
          Save All Settings
        </Button>
      }
    >
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="p-12 text-center text-xs text-brand-muted flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
          <span>Loading live company settings from PostgreSQL...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6 text-left">
          {/* 1. Commercial Contact & WhatsApp */}
          <AdminCard title="1. Commercial Contact & Communication Channels">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Full Legal Entity Name" required>
                <Input
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </FormField>

              <FormField label="Direct Contact Phone" required hint="Displayed in Header, Footer & Contact page">
                <Input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  leftIcon={<Phone className="h-4 w-4" />}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <FormField label="WhatsApp Business Number" required hint="Used by floating WhatsApp button & CTAs">
                <Input
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </FormField>

              <FormField label="Operating Business Hours" required hint="Displayed on website topbar, footer & contact page">
                <Input
                  required
                  value={businessHours}
                  onChange={(e) => setBusinessHours(e.target.value)}
                  leftIcon={<Clock className="h-4 w-4" />}
                />
              </FormField>
            </div>

            <div className="mt-4">
              <FormField label="Pre-filled WhatsApp Inbound Message">
                <Textarea
                  rows={2}
                  value={whatsappWelcomeMsg}
                  onChange={(e) => setWhatsappWelcomeMsg(e.target.value)}
                />
              </FormField>
            </div>
          </AdminCard>

          {/* 2. Registered Office, Email, CIN & Google Maps */}
          <AdminCard
            title="2. Registered Office, Official Email, CIN & Google Maps"
            description="Updates live on Footer, About Us, and Contact Us pages immediately upon saving"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Official Public Business Email" required hint="Becomes a clickable mailto link once a valid email is entered">
                <Input
                  required
                  value={officialEmail}
                  onChange={(e) => setOfficialEmail(e.target.value)}
                  leftIcon={<Mail className="h-4 w-4" />}
                />
              </FormField>

              <FormField label="Registered Corporate Office Address" required>
                <Input
                  required
                  value={registeredAddress}
                  onChange={(e) => setRegisteredAddress(e.target.value)}
                  leftIcon={<MapPin className="h-4 w-4" />}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <FormField label="Corporate Identification No. (CIN)" hint="Optional — shown on About Us if provided">
                <Input
                  placeholder="Optional CIN number"
                  value={cinNumber}
                  onChange={(e) => setCinNumber(e.target.value)}
                />
              </FormField>

              <FormField label="Google Maps Directions Link" hint="External link for 'Open in Google Maps'">
                <Input
                  placeholder="https://maps.google.com/?q=..."
                  value={googleMapsLink}
                  onChange={(e) => setGoogleMapsLink(e.target.value)}
                />
              </FormField>

              <FormField label="Google Maps Embed URL (iframe src)" hint="Embed URL rendered on /contact">
                <Input
                  placeholder="https://maps.google.com/maps?q=...&output=embed"
                  value={googleMapsEmbedUrl}
                  onChange={(e) => setGoogleMapsEmbedUrl(e.target.value)}
                />
              </FormField>
            </div>
          </AdminCard>

          {/* 3. Leadership / Management Profiles */}
          <AdminCard
            title="3. Leadership & Management Section (/about)"
            description="Edit director names/roles or hide the leadership section completely on the public About Us page"
            action={
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLeadership}
                  onChange={(e) => setShowLeadership(e.target.checked)}
                  className="h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-accent"
                />
                <span>Show Leadership on /about</span>
              </label>
            }
          >
            <div className="space-y-4">
              {leadershipProfiles.map((profile, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-brand-border bg-brand-light/20 grid grid-cols-1 md:grid-cols-3 gap-3 items-start"
                >
                  <FormField label={`Person #${idx + 1} Name`}>
                    <Input
                      value={profile.name}
                      onChange={(e) =>
                        setLeadershipProfiles((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, name: e.target.value } : item
                          )
                        )
                      }
                      leftIcon={<Users className="h-3.5 w-3.5" />}
                    />
                  </FormField>

                  <FormField label="Designation / Role">
                    <Input
                      value={profile.roleTitle}
                      onChange={(e) =>
                        setLeadershipProfiles((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, roleTitle: e.target.value }
                              : item
                          )
                        )
                      }
                    />
                  </FormField>

                  <FormField label="Responsibility Summary">
                    <Input
                      value={profile.description}
                      onChange={(e) =>
                        setLeadershipProfiles((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, description: e.target.value }
                              : item
                          )
                        )
                      }
                    />
                  </FormField>
                </div>
              ))}
            </div>
          </AdminCard>

          {/* 4. Export Markets, Seaports & Road Corridors */}
          <AdminCard
            title="4. Export Markets, Seaports & Road Corridors (/export-markets)"
            description="Configure target regions, maritime discharge ports, Indian departure ports, and overland road routes (Road & Sea only)"
          >
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-dark flex items-center gap-1.5">
                    <Globe2 className="h-4 w-4 text-brand-primary" />
                    Prospective Target Regions ({exportTargetRegions.length})
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setExportTargetRegions((prev) => [
                        ...prev,
                        {
                          region: "New Target Region",
                          status: "Prospective Target Market",
                          ports: "Destination Ports",
                          focus: "Primary agricultural demand",
                          transitDays: "7 to 14 Days Sea Transit",
                        },
                      ])
                    }
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                  >
                    Add Region
                  </Button>
                </div>

                <div className="space-y-3">
                  {exportTargetRegions.map((reg, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-brand-border bg-brand-light/20 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-brand-primary">
                          Region #{idx + 1}: {reg.region}
                        </span>
                        {exportTargetRegions.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExportTargetRegions((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                            title="Remove region"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Input
                          value={reg.region}
                          onChange={(e) =>
                            setExportTargetRegions((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, region: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Region Name"
                        />
                        <Input
                          value={reg.status}
                          onChange={(e) =>
                            setExportTargetRegions((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, status: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Target Status Label"
                        />
                        <Input
                          value={reg.transitDays}
                          onChange={(e) =>
                            setExportTargetRegions((prev) =>
                              prev.map((r, i) =>
                                i === idx
                                  ? { ...r, transitDays: e.target.value }
                                  : r
                              )
                            )
                          }
                          placeholder="Transit Duration"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          value={reg.ports}
                          onChange={(e) =>
                            setExportTargetRegions((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, ports: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Discharge Seaports"
                        />
                        <Input
                          value={reg.focus}
                          onChange={(e) =>
                            setExportTargetRegions((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, focus: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Commodity Demand Focus"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-brand-border">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-dark flex items-center gap-1.5">
                    <Anchor className="h-4 w-4 text-brand-primary" />
                    Indian Seaport Gateways ({indianSeaports.length})
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setIndianSeaports((prev) => [
                        ...prev,
                        {
                          name: "New Indian Seaport",
                          location: "State, India",
                          role: "Container loading gateway",
                        },
                      ])
                    }
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                  >
                    Add Port
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {indianSeaports.map((port, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-brand-border bg-white space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-brand-muted">
                          Port #{idx + 1}
                        </span>
                        {indianSeaports.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setIndianSeaports((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-rose-600 hover:bg-rose-50 p-1 rounded"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <Input
                        value={port.name}
                        onChange={(e) =>
                          setIndianSeaports((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, name: e.target.value } : p
                            )
                          )
                        }
                        placeholder="Seaport Name"
                      />
                      <Input
                        value={port.location}
                        onChange={(e) =>
                          setIndianSeaports((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, location: e.target.value } : p
                            )
                          )
                        }
                        placeholder="Location"
                      />
                      <Textarea
                        rows={2}
                        value={port.role}
                        onChange={(e) =>
                          setIndianSeaports((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, role: e.target.value } : p
                            )
                          )
                        }
                        placeholder="Strategic role"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-brand-border">
                <FormField
                  label="Overland Road Corridors Description"
                  hint="Shown in Route 4: Overland Road on /export-markets"
                >
                  <Input
                    value={roadCorridorsNote}
                    onChange={(e) => setRoadCorridorsNote(e.target.value)}
                    leftIcon={<Truck className="h-4 w-4" />}
                  />
                </FormField>
              </div>
            </div>
          </AdminCard>

          {/* 5. Commercial Inbound Routing & Unit Defaults */}
          <AdminCard title="5. Commercial Inbound Routing & Unit Defaults">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label="RFQ Alert Recipient Email" required hint="Internal alert destination (never exposed publicly)">
                <Input
                  type="email"
                  required
                  value={notificationEmail}
                  onChange={(e) => setNotificationEmail(e.target.value)}
                />
              </FormField>

              <FormField label="Default Quotation Currency">
                <Select
                  value={defaultCurrency}
                  onChange={(e) => setDefaultCurrency(e.target.value)}
                  options={[
                    { label: "US Dollar ($ USD)", value: "USD ($)" },
                    { label: "Euro (€ EUR)", value: "EUR (€)" },
                    { label: "UAE Dirham (AED)", value: "AED" },
                    { label: "Saudi Riyal (SAR)", value: "SAR" },
                    { label: "Indian Rupee (₹ INR)", value: "INR (₹)" },
                  ]}
                />
              </FormField>

              <FormField label="Default Cargo Measurement Unit">
                <Select
                  value={defaultUnit}
                  onChange={(e) => setDefaultUnit(e.target.value)}
                  options={[
                    { label: "Metric Tons (MT)", value: "Metric Tons (MT)" },
                    { label: "Full Container Load (FCL)", value: "FCL" },
                    { label: "Kilograms (kg)", value: "Kilograms (kg)" },
                  ]}
                />
              </FormField>
            </div>
          </AdminCard>

          <div className="flex justify-end pt-3 border-t border-brand-border">
            <Button
              type="submit"
              variant="primary"
              isLoading={isSaving}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Save All Configurations to PostgreSQL
            </Button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
