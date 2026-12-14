import type { ReactNode } from "react";
import { getSeoMetadataForPath } from "@/lib/seoServer";

export function generateMetadata() {
  return getSeoMetadataForPath("/get-a-quote");
}

export default function GetAQuoteLayout({ children }: { children: ReactNode }) {
  return children;
}
