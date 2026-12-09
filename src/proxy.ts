import { NextResponse, type NextRequest } from "next/server";

/**
 * Proxy de Hydra (antes "middleware"). Se ejecuta ANTES de resolver la ruta,
 * solo para las rutas del matcher. Lo usa el laboratorio de Proxy.
 *
 * Reglas:
 *  1. /lab/proxy/experimento → rewrite a la variante A o B según una cookie.
 *     La URL del navegador no cambia.
 *  2. Toda petición del laboratorio recibe una cabecera de petición
 *     `x-hydra-proxy` con el instante en que corrió el proxy; la página la
 *     lee con headers(). También añadimos una cabecera de respuesta visible
 *     en DevTools.
 */
export function proxy(request: NextRequest) {
  const ranAt = new Date().toISOString();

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
  matcher: ["/lab/proxy", "/lab/proxy/:path*"],
};
