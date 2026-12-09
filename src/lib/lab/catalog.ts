import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { shortId, sleep } from "@/lib/lab/timing";

/**
 * "Base de datos" del laboratorio de ISR. Cada ejecución real de estas
 * funciones produce una versión nueva; si ves la misma versión, viene de caché.
 *
 * Perfil `lab` (next.config.ts): stale 30 s, revalidate 20 s, expire 1 h.
 * Lo bastante corto para verlo, lo bastante largo para entrar al prerender.
 */

export interface CatalogSnapshot {
  generatedAt: string;
  version: string;
}

export async function getCatalogSnapshot(): Promise<CatalogSnapshot> {
  "use cache";
  cacheLife("lab");
  cacheTag("lab-isr");
  await sleep(400); // coste de regenerar: lo paga el servidor, no el usuario
  return { generatedAt: new Date().toISOString(), version: shortId() };
}

export interface LabProduct {
  id: string;
  name: string;
  generatedAt: string;
}

const NAMES = ["Teclado", "Monitor", "Auriculares", "Silla", "Lámpara", "Cuaderno", "Micrófono", "Webcam"];

export async function getLabProduct(id: string): Promise<LabProduct | null> {
  "use cache";
  cacheLife("lab");
  cacheTag("lab-isr", `lab-producto-${id}`);

  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1 || numericId > 99) return null;

  await sleep(500);
  return {
    id,
    name: `${NAMES[numericId % NAMES.length]} #${id}`,
    generatedAt: new Date().toISOString(),
  };
}
