"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Search,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Eye,
  Edit,
  TrendingUp,
  Download,
  Filter,
} from "lucide-react";

import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { MainContainer } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  Button,
  PrimaryButton,
  SecondaryButton,
  OutlineButton,
  AccentButton,
  DangerButton,
} from "@/components/ui/Button";
import { Badge, EnquiryStatusBadge } from "@/components/ui/Badge";
import {
  FormField,
  Input,
  Textarea,
  Select,
  SearchInput,
} from "@/components/ui/FormField";
import { ProductCard } from "@/components/ui/ProductCard";
import { CategoryCard } from "@/components/ui/CategoryCard";
import { EnquiryCTA } from "@/components/ui/EnquiryCTA";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { AdminKPICard } from "@/components/admin/AdminCard";
import { AdminTable, type Column } from "@/components/admin/AdminTable";

interface SampleEnquiry {
  id: string;
  refNo: string;
  buyerName: string;
  company: string;
  country: string;
  product: string;
  quantity: string;
  status: "New" | "Contacted" | "Quotation Sent" | "Under Discussion" | "Converted" | "Closed";
  date: string;
}

const SAMPLE_ENQUIRIES: SampleEnquiry[] = [
  {
    id: "1",
    refNo: "RFQ-2026-001",
    buyerName: "Ahmed Al-Mansoor",
    company: "Gulf Fresh Trading LLC",
    country: "United Arab Emirates",
    product: "Fresh Garlic (50mm+)",
    quantity: "28 Metric Tons",
    status: "New",
    date: "15 Nov 2026",
  },
  {
    id: "2",
    refNo: "RFQ-2026-002",
    buyerName: "Jean-Paul Laurent",
    company: "Europe Agro Import SAS",
    country: "France",
    product: "Fresh Red Onion (45-60mm)",
    quantity: "56 Metric Tons",
    status: "Quotation Sent",
    date: "14 Nov 2026",
  },
  {
    id: "3",
    refNo: "RFQ-2026-003",
    buyerName: "Kenji Sato",
    company: "Tokyo Agri Wholesalers",
    country: "Japan",
    product: "Dehydrated Garlic Flakes",
    quantity: "14 Metric Tons",
    status: "Under Discussion",
    date: "13 Nov 2026",
  },
  {
    id: "4",
    refNo: "RFQ-2026-004",
    buyerName: "Carlos Mendez",
    company: "Iberian Foods Co.",
    country: "Spain",
    product: "Fresh Garlic (White)",
    quantity: "28 Metric Tons",
    status: "Converted",
    date: "11 Nov 2026",
  },
];

export default function DesignSystemPreviewPage() {
  const [searchValue, setSearchValue] = useState("");
  const [tableData, setTableData] = useState<SampleEnquiry[]>(SAMPLE_ENQUIRIES);
  const [currentPage, setCurrentPage] = useState(1);

  const tableColumns: Column<SampleEnquiry>[] = [
    {
      header: "Ref No",
      accessorKey: "refNo",
      cell: (item) => (
        <span className="font-mono font-bold text-brand-primary">
          {item.refNo}
        </span>
      ),
    },
    {
      header: "Buyer & Company",
      cell: (item) => (
        <div>
          <div className="font-semibold text-brand-dark">{item.buyerName}</div>
          <div className="text-[11px] text-brand-muted">{item.company}</div>
        </div>
      ),
    },
    {
      header: "Country",
      accessorKey: "country",
    },
    {
      header: "Product & Quantity",
      cell: (item) => (
        <div>
          <div className="font-medium text-brand-dark">{item.product}</div>
          <div className="text-[11px] text-brand-muted">{item.quantity}</div>
        </div>
      ),
    },
    {
      header: "Status",
      cell: (item) => <EnquiryStatusBadge status={item.status} />,
    },
    {
      header: "Date",
      accessorKey: "date",
    },
    {
      header: "Actions",
      align: "right",
      cell: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            title="View Details"
            className="p-1.5 rounded hover:bg-brand-light text-brand-muted hover:text-brand-primary"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            title="Edit Status"
            className="p-1.5 rounded hover:bg-brand-light text-brand-muted hover:text-brand-secondary"
          >
            <Edit className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col">
      <PublicHeader />

      {/* Header Notice Banner */}
      <div className="bg-brand-secondary text-white py-3 border-b border-brand-accent/30 text-xs">
        <MainContainer>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-brand-accent animate-ping" />
              <span className="font-semibold">Phase 1 Design System & Component Library Showcase</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/admin/dashboard" className="text-brand-accent hover:underline flex items-center gap-1">
                <span>View Admin Layout Preview</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </MainContainer>
      </div>

      <main className="flex-1 py-12 sm:py-16">
        <MainContainer>
          {/* Main Title Section */}
          <SectionHeading
            eyebrow="Global Design Tokens & Reusable Elements"
            title="Design System & UI Architecture"
            description="Established for Mohanlal & Sons Exim Private Limited. All public and admin components follow strict brand guidelines: Dark Green, Subtle Gold, White, and Neutral Greys."
          />

          {/* 1. COLOR PALETTE */}
          <section className="mb-16">
            <h3 className="text-lg font-bold text-brand-dark mb-4 flex items-center gap-2">
              <span className="h-3 w-1 bg-brand-primary rounded" />
              1. Brand Color Tokens
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {[
                { name: "Primary Navy", hex: "#1E2973", class: "bg-[#1E2973] text-white", role: "Primary Brand / Header / Hero / Action" },
                { name: "Maritime Trade Blue", hex: "#147EB3", class: "bg-[#147EB3] text-white", role: "Secondary Accents / Links / Hover" },
                { name: "Agro Leaf Green", hex: "#8DC640", class: "bg-[#8DC640] text-[#141D54]", role: "Freshness & Growth Highlights" },
                { name: "White Surface", hex: "#FFFFFF", class: "bg-white text-brand-dark border border-brand-border", role: "Cards & Surfaces" },
                { name: "Light Background", hex: "#F5F8FC", class: "bg-[#F5F8FC] text-brand-dark border border-brand-border", role: "Canvas Background" },
                { name: "Cool Sky Tint", hex: "#EBF2F7", class: "bg-[#EBF2F7] text-brand-dark", role: "Neutral Fill / Tags" },
                { name: "Dark Navy Ink", hex: "#161F38", class: "bg-[#161F38] text-white", role: "Headings & Primary Text" },
                { name: "Slate Secondary Text", hex: "#55637A", class: "bg-[#55637A] text-white", role: "Body & Subtitles" },
                { name: "Border Cool", hex: "#DCE4EE", class: "bg-[#DCE4EE] text-brand-dark", role: "Card & Input Borders" },
                { name: "Success Green", hex: "#4D8A16", class: "bg-[#4D8A16] text-white", role: "Success State / Converted" },
                { name: "Error Red", hex: "#DC2626", class: "bg-[#DC2626] text-white", role: "Validation Errors / Alerts" },
              ].map((c) => (
                <div key={c.name} className="brand-card p-3 flex flex-col text-left">
                  <div className={`h-16 rounded-md mb-3 flex items-end p-2 font-mono text-xs font-bold ${c.class}`}>
                    {c.hex}
                  </div>
                  <span className="text-xs font-bold text-brand-dark">{c.name}</span>
                  <span className="text-[10px] text-brand-muted mt-0.5">{c.role}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 2. BUTTON SYSTEM */}
          <section className="mb-16">
            <h3 className="text-lg font-bold text-brand-dark mb-4 flex items-center gap-2">
              <span className="h-3 w-1 bg-brand-primary rounded" />
              2. Button Hierarchy & States
            </h3>
            <div className="brand-card p-6 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-muted block mb-3">
                  Button Variants (Medium Size)
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <PrimaryButton>Primary Button</PrimaryButton>
                  <SecondaryButton>Secondary Button</SecondaryButton>
                  <OutlineButton>Outline Button</OutlineButton>
                  <AccentButton>Accent Gold Button</AccentButton>
                  <DangerButton>Danger Button</DangerButton>
                  <Button variant="ghost">Ghost Button</Button>
                  <Button variant="link">Text Link Action</Button>
                </div>
              </div>

              <div className="pt-4 border-t border-brand-border/70">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-muted block mb-3">
                  Sizes & Icon Integrations
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm" variant="primary">Small (sm)</Button>
                  <Button size="md" variant="primary">Medium (md)</Button>
                  <Button size="lg" variant="primary">Large (lg)</Button>
                  <Button
                    variant="primary"
                    leftIcon={<ShieldCheck className="h-4 w-4 text-brand-accent" />}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    With Left & Right Icons
                  </Button>
                  <Button variant="primary" isLoading>
                    Loading State
                  </Button>
                  <Button variant="secondary" disabled>
                    Disabled State
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* 3. BADGES & ENQUIRY STATUSES */}
          <section className="mb-16">
            <h3 className="text-lg font-bold text-brand-dark mb-4 flex items-center gap-2">
              <span className="h-3 w-1 bg-brand-primary rounded" />
              3. Badges & B2B RFQ Status System
            </h3>
            <div className="brand-card p-6 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-muted block mb-3">
                  General Badges
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="default">Default Tag</Badge>
                  <Badge variant="primary" dot>Primary Tag</Badge>
                  <Badge variant="secondary" dot>Secondary Tag</Badge>
                  <Badge variant="accent" dot>Premium Grade</Badge>
                  <Badge variant="success" dot>Export Ready</Badge>
                  <Badge variant="warning" dot>Seasonal Low</Badge>
                  <Badge variant="danger" dot>Out of Stock</Badge>
                  <Badge variant="outline">Border Outline</Badge>
                </div>
              </div>

              <div className="pt-4 border-t border-brand-border/70">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-muted block mb-3">
                  Specific Enquiry Workflow Badges (Used in Admin & CRM)
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <EnquiryStatusBadge status="New" />
                  <EnquiryStatusBadge status="Contacted" />
                  <EnquiryStatusBadge status="Quotation Sent" />
                  <EnquiryStatusBadge status="Under Discussion" />
                  <EnquiryStatusBadge status="Converted" />
                  <EnquiryStatusBadge status="Closed" />
                </div>
              </div>
            </div>
          </section>

          {/* 4. FORM CONTROLS */}
          <section className="mb-16">
            <h3 className="text-lg font-bold text-brand-dark mb-4 flex items-center gap-2">
              <span className="h-3 w-1 bg-brand-primary rounded" />
              4. Form Controls & Validation States
            </h3>
            <div className="brand-card p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FormField
                  label="Search Products / Inquiries"
                  hint="Type keywords with auto-clear"
                >
                  <SearchInput
                    value={searchValue}
                    onChange={setSearchValue}
                    placeholder="Search fresh garlic, onions..."
                  />
                </FormField>

                <FormField
                  label="Business Email"
                  required
                  hint="We never share your email with third parties."
                >
                  <Input
                    placeholder="importer@globaltrade.com"
                    leftIcon={<Mail className="h-4 w-4" />}
                  />
                </FormField>

                <FormField
                  label="Product Category"
                  required
                >
                  <Select
                    options={[
                      { label: "Select Category...", value: "" },
                      { label: "Fresh Garlic", value: "garlic" },
                      { label: "Fresh Onion", value: "onion" },
                      { label: "Fresh Fruits", value: "fruits" },
                      { label: "Fresh Vegetables", value: "vegetables" },
                      { label: "Dehydrated Products (Planned)", value: "dehydrated" },
                    ]}
                  />
                </FormField>

                <FormField
                  label="Quantity in Metric Tons (MT)"
                  required
                  error="Quantity is required (Minimum Order Quantity: 1x20ft Container / 14 MT)"
                >
                  <Input error defaultValue="0" />
                </FormField>

                <FormField
                  label="Disabled Field"
                  hint="Readonly or system generated"
                >
                  <Input disabled value="SYS-REF-AUTO-9820" />
                </FormField>

                <div className="md:col-span-2 lg:col-span-3">
                  <FormField
                    label="Packing & Container Specifications"
                    hint="Describe your mesh bag, carton box, or vacuum pack requirements."
                  >
                    <Textarea placeholder="Example: 10kg red mesh bags in 40ft reefer container with temp control at +1°C..." />
                  </FormField>
                </div>
              </div>
            </div>
          </section>

          {/* 5. CARDS SHOWCASE */}
          <section className="mb-16">
            <h3 className="text-lg font-bold text-brand-dark mb-4 flex items-center gap-2">
              <span className="h-3 w-1 bg-brand-primary rounded" />
              5. Product & Category Cards
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <ProductCard
                slug="fresh-indian-garlic"
                name="Indian Fresh Garlic"
                category="Fresh Garlic"
                shortDescription="Superior quality Indian white garlic with strong aroma, pungent flavor, and firm cloves. Thoroughly cleaned and graded."
                imageUrl="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=800&q=80"
                origin="India"
                grade="40mm+, 45mm+, 50mm+"
                packaging="5kg, 10kg, 20kg Mesh Bags"
              />

              <ProductCard
                slug="fresh-red-onion"
                name="Fresh Red Onion"
                category="Fresh Onion"
                shortDescription="Naturally harvested Indian red onions known for long shelf-life, crisp texture, and rich pungency for worldwide export."
                imageUrl="https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80"
                origin="India"
                grade="45-60mm, 55mm+"
                packaging="10kg, 25kg Jute & Mesh Bags"
              />

              <ProductCard
                slug="dehydrated-garlic-flakes"
                name="Dehydrated Garlic Flakes"
                category="Dehydrated Products"
                shortDescription="Premium dehydrated garlic flakes and powder processed in modern hygienic facilities for long-term food manufacturing."
                imageUrl="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80"
                origin="India"
                grade="A-Grade Export Quality"
                packaging="20kg Carton Box with Poly Liner"
                isPlanned={true}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <CategoryCard
                title="Fresh Garlic"
                slug="garlic"
                description="Export-grade fresh garlic bulbs sourced directly from reputable growing regions in India."
                imageUrl="https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=800&q=80"
                itemCount="Multiple Grades"
              />
              <CategoryCard
                title="Fresh Onion"
                slug="onion"
                description="High pungency red and pink onions properly cured and sorted for sea freight transit."
                imageUrl="https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80"
                itemCount="Export Pack"
              />
              <CategoryCard
                title="Dehydrated Products"
                slug="dehydrated"
                description="Planned modern food processing for flakes, minced, granules and fine agricultural powders."
                imageUrl="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80"
                isPlanned={true}
              />
            </div>
          </section>

          {/* 6. ADMIN KPI CARDS & RESPONSIVE DATA TABLE */}
          <section className="mb-16">
            <h3 className="text-lg font-bold text-brand-dark mb-4 flex items-center gap-2">
              <span className="h-3 w-1 bg-brand-primary rounded" />
              6. Admin KPI Metric Cards & Responsive Data Table
            </h3>
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <AdminKPICard
                title="Total Enquiries"
                value="142"
                change="+18% this month"
                isPositive={true}
                subtitle="All time incoming RFQs"
              />
              <AdminKPICard
                title="New / Action Needed"
                value="12"
                change="+4 today"
                isPositive={true}
                subtitle="Requires quotation response"
              />
              <AdminKPICard
                title="Active Products"
                value="24"
                change="5 Categories"
                isPositive={true}
                subtitle="Live on public catalogue"
              />
              <AdminKPICard
                title="Converted Deals"
                value="38"
                change="+12% growth"
                isPositive={true}
                subtitle="Shipments confirmed"
              />
            </div>

            {/* Admin Table */}
            <AdminTable
              columns={tableColumns}
              data={tableData}
              currentPage={currentPage}
              totalPages={3}
              onPageChange={setCurrentPage}
            />
          </section>

          {/* 7. FEEDBACK & ERROR STATES */}
          <section className="mb-16">
            <h3 className="text-lg font-bold text-brand-dark mb-4 flex items-center gap-2">
              <span className="h-3 w-1 bg-brand-primary rounded" />
              7. System Feedback, Loading & Empty States
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="brand-card p-6 flex flex-col justify-center">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-4 block">
                  Loading Spinner States
                </span>
                <LoadingSpinner size="md" label="Processing enquiry transmission to server..." />
              </div>

              <div className="brand-card p-6">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-4 block">
                  Alert & Error Messages
                </span>
                <ErrorMessage
                  title="Enquiry Transmission Notice"
                  message="Unable to verify turnstile token. Please refresh the page and verify your internet connection."
                  onRetry={() => alert("Retry triggered")}
                />
              </div>

              <div className="md:col-span-2">
                <EmptyState
                  title="No Search Results Found"
                  description="We couldn't find any export products matching your current filter. Try adjusting your category or searching for 'garlic' or 'onion'."
                  actionLabel="Reset Filters"
                  onAction={() => setSearchValue("")}
                />
              </div>
            </div>
          </section>
        </MainContainer>
      </main>

      {/* Global Enquiry CTA Component */}
      <EnquiryCTA />

      <PublicFooter />
    </div>
  );
}

