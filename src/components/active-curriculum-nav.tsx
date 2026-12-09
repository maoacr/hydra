"use client";

import { usePathname } from "next/navigation";
import { CurriculumTree } from "@/components/curriculum-nav";

/**
 * Isla cliente mínima: solo lee la ruta actual para marcar la lección activa.
 * Se monta dentro de <Suspense>; su fallback es el mismo árbol sin resaltar,
 * así que el static shell ya trae toda la navegación en el HTML.
 */
export function ActiveCurriculumNav() {
  const pathname = usePathname();
  return <CurriculumTree activeHref={pathname} />;
}
