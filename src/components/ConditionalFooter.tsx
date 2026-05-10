"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/Footer";

export function ConditionalFooter() {
  const pathname = usePathname();
  
  // Hide global footer on docs page to avoid overlap with fixed sidebar
  if (pathname.startsWith("/docs")) {
    return null;
  }

  return <Footer />;
}
