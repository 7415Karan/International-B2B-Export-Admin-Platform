import type { ReactNode } from "react";
import { getSeoMetadataForPath } from "@/lib/seoServer";

export function generateMetadata() {
  return getSeoMetadataForPath("/contact");
}

export default function ContactLayout({ children }: { children: ReactNode }) {
  return children;
}
