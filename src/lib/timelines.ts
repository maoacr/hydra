import type { Origin } from "@/lib/origins";

/**
 * Modelos simplificados de la línea de tiempo de cada patrón.
 * Las unidades son relativas (0–100): sirven para comparar la FORMA de cada
 * patrón, no para medir milisegundos reales.
 */
export type Lane = "build" | "server" | "browser";

export interface TimelineStep {
  lane: Lane;
  label: string;
  from: number;
  to: number;
  origin: Origin;
}

export interface TimelineMarker {
  at: number;
  label: string;
}

export interface TimelineModel {
  title: string;
  steps: TimelineStep[];
  markers: TimelineMarker[];
  takeaway: string;
}

export const LANE_LABELS: Record<Lane, string> = {
  build: "next build",
  server: "Servidor / CDN",
  browser: "Navegador",
};

export const TIMELINES = {
  csr: {
    title: "CSR: el servidor entrega un cascarón; el navegador hace el resto",
    steps: [
      { lane: "build", label: "Compila el bundle", from: 0, to: 14, origin: "build" },
      { lane: "server", label: "HTML vacío", from: 18, to: 24, origin: "build" },
      { lane: "browser", label: "Descarga JS", from: 25, to: 46, origin: "client" },
      { lane: "browser", label: "Monta React", from: 46, to: 56, origin: "client" },
      { lane: "browser", label: "fetch de datos", from: 56, to: 80, origin: "client" },
      { lane: "server", label: "API responde", from: 60, to: 76, origin: "request" },
      { lane: "browser", label: "Pinta datos", from: 80, to: 90, origin: "client" },
    ],
    markers: [
      { at: 26, label: "Primer pintado (vacío)" },
      { at: 90, label: "Contenido útil" },
    ],
    takeaway: "El contenido útil llega al final de una cadena de tres viajes: HTML → JS → datos.",
  },
  ssr: {
    title: "SSR: el servidor espera los datos y responde con HTML completo",
    steps: [
      { lane: "server", label: "Lee la petición", from: 4, to: 10, origin: "request" },
      { lane: "server", label: "Obtiene datos", from: 10, to: 44, origin: "request" },
      { lane: "server", label: "Render HTML", from: 44, to: 54, origin: "request" },
      { lane: "browser", label: "Pinta HTML", from: 56, to: 62, origin: "request" },
      { lane: "browser", label: "Descarga JS", from: 58, to: 76, origin: "client" },
      { lane: "browser", label: "Hidrata", from: 76, to: 86, origin: "client" },
    ],
    markers: [
      { at: 60, label: "Contenido útil" },
      { at: 86, label: "Interactivo" },
    ],
    takeaway: "Nada se pinta hasta que el dato más lento termina. El TTFB es el precio de la frescura.",
  },
  ssg: {
    title: "SSG: todo el trabajo ocurrió en el build",
    steps: [
      { lane: "build", label: "Datos + render HTML", from: 0, to: 22, origin: "build" },
      { lane: "server", label: "Sirve archivo", from: 30, to: 34, origin: "build" },
      { lane: "browser", label: "Pinta HTML", from: 35, to: 40, origin: "build" },
      { lane: "browser", label: "Descarga JS", from: 37, to: 52, origin: "client" },
      { lane: "browser", label: "Hidrata", from: 52, to: 60, origin: "client" },
    ],
    markers: [
      { at: 38, label: "Contenido útil" },
      { at: 60, label: "Interactivo" },
    ],
    takeaway: "La petición solo copia bytes. El contenido es tan viejo como el último build.",
  },
  isr: {
    title: "ISR: se sirve lo cacheado y se regenera en segundo plano",
    steps: [
      { lane: "build", label: "Render inicial", from: 0, to: 18, origin: "build" },
      { lane: "server", label: "Sirve caché (stale)", from: 28, to: 32, origin: "cache" },
      { lane: "server", label: "Regenera en background", from: 33, to: 66, origin: "cache" },
      { lane: "browser", label: "Pinta HTML", from: 33, to: 38, origin: "cache" },
      { lane: "browser", label: "Hidrata", from: 44, to: 56, origin: "client" },
    ],
    markers: [
      { at: 36, label: "Contenido útil (puede estar stale)" },
      { at: 66, label: "Próximo visitante ve lo nuevo" },
    ],
    takeaway: "Quien dispara la revalidación no la espera: la paga el servidor, la disfruta el siguiente.",
  },
  streaming: {
    title: "Streaming: el HTML llega por partes en una sola respuesta",
    steps: [
      { lane: "server", label: "Shell + fallbacks", from: 4, to: 12, origin: "request" },
      { lane: "server", label: "Bloque rápido", from: 12, to: 34, origin: "request" },
      { lane: "server", label: "Bloque lento", from: 12, to: 70, origin: "request" },
      { lane: "browser", label: "Pinta shell", from: 13, to: 18, origin: "request" },
      { lane: "browser", label: "Inserta rápido", from: 35, to: 39, origin: "request" },
      { lane: "browser", label: "Inserta lento", from: 71, to: 75, origin: "request" },
      { lane: "browser", label: "Hidratación selectiva", from: 30, to: 80, origin: "client" },
    ],
    markers: [
      { at: 16, label: "Primer pintado" },
      { at: 75, label: "Página completa" },
    ],
    takeaway: "Cada Suspense desacopla un dato lento del resto. El TTFB ya no depende del más lento.",
  },
  ppr: {
    title: "PPR: shell prerenderizado + huecos dinámicos en la misma respuesta",
    steps: [
      { lane: "build", label: "Prerender del shell + use cache", from: 0, to: 18, origin: "build" },
      { lane: "server", label: "Shell desde CDN", from: 24, to: 27, origin: "build" },
      { lane: "server", label: "Render de huecos dinámicos", from: 24, to: 56, origin: "request" },
      { lane: "browser", label: "Pinta shell", from: 28, to: 32, origin: "build" },
      { lane: "browser", label: "Inserta huecos", from: 57, to: 61, origin: "request" },
      { lane: "browser", label: "Hidrata", from: 38, to: 66, origin: "client" },
    ],
    markers: [
      { at: 30, label: "Shell instantáneo" },
      { at: 61, label: "Datos personales" },
    ],
    takeaway: "Lo estático sale a velocidad de CDN; solo los huecos esperan al servidor, y en paralelo.",
  },
} satisfies Record<string, TimelineModel>;

export type TimelinePattern = keyof typeof TIMELINES;
