import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/Button";
import { ADMIN_ENQUIRIES } from "@/data/adminMock";
import { EnquiryDetailView } from "./EnquiryDetailView";

export async function generateStaticParams() {
  return ADMIN_ENQUIRIES.map((e) => ({
    id: e.id,
  }));
}

export default function AdminEnquiryDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const enquiry = ADMIN_ENQUIRIES.find((e) => e.id === params.id) || ADMIN_ENQUIRIES[0];

  return (
    <AdminLayout
      title={`Enquiry Dossier: ${enquiry.refNo}`}
      subtitle={`Submitted by ${enquiry.buyerName} (${enquiry.companyName}, ${enquiry.country})`}
      breadcrumbs={[
        { label: "Admin", href: "/admin/dashboard" },
        { label: "Enquiries", href: "/admin/enquiries" },
        { label: enquiry.refNo, current: true },
      ]}
      actions={
        <Link href="/admin/enquiries">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
          >
            Back to Enquiries
          </Button>
        </Link>
      }
    >
      <EnquiryDetailView initialEnquiry={enquiry} />
    </AdminLayout>
  );
}
