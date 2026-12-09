/**
 * "Origen" = el momento en que se produce un fragmento de UI.
 * Es el eje conceptual de todo el sitio: cada patrón de renderizado no es
 * más que una respuesta distinta a la pregunta "¿cuándo se genera esto?".
 *
 * El color de cada origen se usa de forma consistente en lecciones,
 * diagramas y laboratorios, así que siempre codifica información real.
 */
export type Origin = "build" | "cache" | "request" | "client";

export interface OriginMeta {
  label: string;
  short: string;
  description: string;
  /** Nombre de la variable CSS definida en globals.css */
  cssVar: string;
}

export const ORIGINS: Record<Origin, OriginMeta> = {
  build: {
    label: "Build",
    short: "BUILD",
    description: "Se genera una vez durante next build y se sirve igual a todos.",
    cssVar: "--origin-build",
  },
  cache: {
    label: "Caché",
    short: "CACHÉ",
    description: "Se genera una vez y se reutiliza hasta que se revalida por tiempo o por etiqueta.",
    cssVar: "--origin-cache",
  },
  request: {
    label: "Petición",
    short: "PETICIÓN",
    description: "Se genera en el servidor para cada petición, con datos de ese usuario o momento.",
    cssVar: "--origin-request",
  },
  client: {
    label: "Cliente",
    short: "CLIENTE",
    description: "Se genera en el navegador con JavaScript, después de cargar la página.",
    cssVar: "--origin-client",
  },
};

export const ORIGIN_ORDER: Origin[] = ["build", "cache", "request", "client"];

export function originColor(origin: Origin): string {
  return `var(${ORIGINS[origin].cssVar})`;
}
