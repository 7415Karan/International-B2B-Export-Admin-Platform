import type { ReactNode } from "react";
import { getSeoMetadataForPath } from "@/lib/seoServer";

export function generateMetadata() {
  return getSeoMetadataForPath("/products");
}

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return children;
}
