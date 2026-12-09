"use client";

import { usePathname } from "next/navigation";
import { LabTabList } from "@/components/lab/lab-tab-list";

/** Resalta el laboratorio activo. Su fallback (sin resaltar) va en el shell. */
export function ActiveLabTabs() {
  const pathname = usePathname();
  return <LabTabList activePath={pathname} />;
}
