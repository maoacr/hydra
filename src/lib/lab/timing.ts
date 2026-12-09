import "server-only";

/**
 * Utilidades de los laboratorios. Simulan latencia de red/base de datos
 * para que los efectos de cada patrón sean visibles a simple vista.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Identificador corto y legible para distinguir renders entre sí. */
export function shortId(): string {
  return crypto.randomUUID().slice(0, 8);
}

/**
 * Hora actual en el servidor. Envolverla en una función deja explícito que
 * leer el reloj es intencional en estos Server Components de laboratorio
 * (se ejecutan una vez por petición, después de connection()).
 */
export function serverNow(): number {
  return Date.now();
}
