import "server-only";
import { cacheLife } from "next/cache";

/**
 * Marca de tiempo del static shell.
 *
 * `new Date()` no es predecible, así que Next.js exige decidir: aquí lo
 * cacheamos con el perfil `max`, de modo que se calcula una vez durante
 * `next build` y queda fijado en el HTML prerenderizado.
 */
export async function getShellStamp(): Promise<string> {
  "use cache";
  cacheLife("max");
  return new Date().toISOString();
}
