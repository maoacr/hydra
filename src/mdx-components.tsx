import type { MDXComponents } from "mdx/types";
import { Callout } from "@/components/lesson/callout";
import { Quiz } from "@/components/lesson/quiz";
import { LabLink } from "@/components/lesson/lab-link";
import { Timeline } from "@/components/lesson/timeline";
import { Challenge, Column, Columns } from "@/components/lesson/columns";
import { OriginBadge } from "@/components/origin-badge";

/**
 * Componentes disponibles en todos los .mdx sin importarlos.
 * Requerido por @next/mdx en el App Router (archivo en la raíz de src/).
 */
const components: MDXComponents = {
  Callout,
  Quiz,
  LabLink,
  Timeline,
  Columns,
  Column,
  Challenge,
  OriginBadge,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
