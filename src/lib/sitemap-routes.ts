import { curriculum, lessonHref } from "@/content/curriculum";
import { labs } from "@/content/labs";
import { LOCALES } from "@/app/lab/i18n/[lang]/dictionaries";

/**
 * Rutas públicas e indexables del sitio, derivadas del temario y de los labs
 * (la misma fuente que usa la navegación), así el sitemap nunca se desincroniza.
 *
 * Quedan fuera a propósito:
 * - /progreso: depende del localStorage de cada visitante.
 * - /lab/i18n: solo redirige; se listan sus variantes por idioma.
 * - Variantes y detalles internos de labs (proxy/variante-*, isr/productos/*…).
 */
export function getIndexableRoutes(): string[] {
  const staticRoutes = ["/", "/modulos", "/lab"];

  const moduleRoutes = curriculum.flatMap((mod) => [
    `/modulos/${mod.slug}`,
    ...mod.lessons.map((lesson) => lessonHref(mod.slug, lesson.slug)),
  ]);

  const labRoutes = labs.flatMap((lab) =>
    lab.slug === "i18n" ? LOCALES.map((lang) => `/lab/i18n/${lang}`) : [`/lab/${lab.slug}`],
  );

  return [...new Set([...staticRoutes, ...moduleRoutes, ...labRoutes])];
}
