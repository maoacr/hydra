import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { getIndexableRoutes } from "@/lib/sitemap-routes";

/**
 * /sitemap.xml generado en el build (○ Static).
 * Sin lastModified: el contenido no tiene fechas reales por página y Google
 * ignora valores que no sean fiables.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return getIndexableRoutes().map((path) => ({ url: absoluteUrl(path) }));
}
