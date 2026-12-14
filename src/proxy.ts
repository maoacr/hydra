import { NextResponse, type NextRequest } from "next/server";

/**
 * Proxy de Hydra (antes "middleware"). Se ejecuta ANTES de resolver la ruta,
 * solo para las rutas del matcher. Lo usa el laboratorio de Proxy.
 *
 * Reglas:
 *  1. /lab/proxy/experimento → rewrite a la variante A o B según una cookie.
 *     La URL del navegador no cambia.
 *  2. /lab/i18n sin idioma → redirect a /lab/i18n/es|en según Accept-Language.
 *  3. Toda petición del laboratorio de Proxy recibe una cabecera de petición
 *     `x-hydra-proxy` con el instante en que corrió el proxy; la página la
 *     lee con headers(). También añadimos una cabecera de respuesta visible
 *     en DevTools.
 */
const SUPPORTED_LOCALES = ["es", "en"] as const;

/**
 * Negociación mínima de idioma: recorre Accept-Language por orden de
 * preferencia (q) y devuelve el primer idioma soportado. En producción,
 * @formatjs/intl-localematcher + negotiator hacen esto de forma completa.
 */
function negotiateLocale(acceptLanguage: string | null): (typeof SUPPORTED_LOCALES)[number] {
  const ranked = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = Number(params.find((p) => p.trim().startsWith("q="))?.split("=")[1] ?? 1);
      return { base: tag.toLowerCase().split("-")[0], q: Number.isFinite(q) ? q : 0 };
    })
    .sort((a, b) => b.q - a.q);
  const match = ranked.find((entry) => (SUPPORTED_LOCALES as readonly string[]).includes(entry.base));
  return (match?.base as (typeof SUPPORTED_LOCALES)[number]) ?? "es";
}

export function proxy(request: NextRequest) {
  const ranAt = new Date().toISOString();

  if (request.nextUrl.pathname === "/lab/i18n") {
    const locale = negotiateLocale(request.headers.get("accept-language"));
    return NextResponse.redirect(new URL(`/lab/i18n/${locale}`, request.url));
  }

  if (request.nextUrl.pathname === "/lab/proxy/experimento") {
    const variant = request.cookies.get("lab-variante")?.value === "b" ? "b" : "a";
    const response = NextResponse.rewrite(new URL(`/lab/proxy/variante-${variant}`, request.url));
    response.headers.set("x-hydra-proxy-rewrite", `variante-${variant}`);
    return response;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-hydra-proxy", ranAt);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("x-hydra-proxy-ran-at", ranAt);
  return response;
}

export const config = {
  matcher: ["/lab/proxy", "/lab/proxy/:path*", "/lab/i18n"],
};
