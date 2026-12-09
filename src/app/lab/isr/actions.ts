"use server";

import { refresh, revalidateTag, updateTag } from "next/cache";

/**
 * Tres formas de "refrescar" con efectos muy distintos.
 * Todas son Server Actions: endpoints POST invocables desde el cliente.
 * (En una app real verificarías aquí que el usuario puede revalidar.)
 */

export type IsrActionResult = { action: string; at: string };

const result = (action: string): IsrActionResult => ({ action, at: new Date().toISOString() });

/** Stale-while-revalidate: la próxima visita aún puede ver lo viejo. */
export async function revalidateCatalog(): Promise<IsrActionResult> {
  revalidateTag("lab-isr", "max");
  return result("revalidateTag('lab-isr', 'max')");
}

/** Expira ya y refresca esta ruta: quien llama ve el valor nuevo. */
export async function updateCatalog(): Promise<IsrActionResult> {
  updateTag("lab-isr");
  return result("updateTag('lab-isr')");
}

/** No toca la caché del servidor: solo vuelve a ejecutar lo dinámico. */
export async function refreshRoute(): Promise<IsrActionResult> {
  refresh();
  return result("refresh()");
}
