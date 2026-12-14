/**
 * URL canónica del sitio. Se usa para metadataBase, sitemap.xml y robots.txt.
 * Configurable por entorno para previews o un dominio distinto.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://hydra.maoacr.com").replace(/\/$/, "");

/** Convierte una ruta interna ("/modulos") en URL absoluta. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path === "/" ? "" : path}`;
}
