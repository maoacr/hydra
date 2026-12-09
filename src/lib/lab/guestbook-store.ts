import "server-only";
import { cacheLife, cacheTag } from "next/cache";

/**
 * "Base de datos" en memoria del laboratorio de Server Actions.
 *
 * Vive en el proceso del servidor: se reinicia al reiniciar `npm run dev` o
 * `npm run start`, y no se comparte entre instancias. Suficiente para
 * aprender; en producción esto sería Postgres, SQLite, etc.
 */
export interface Signature {
  id: string;
  author: string;
  message: string;
  createdAt: string;
}

const MAX_SIGNATURES = 30;

const store: Signature[] = [
  {
    id: "semilla",
    author: "Hydra",
    message: "Primera firma. Las siguientes son tuyas.",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

/**
 * Lectura cacheada con etiqueta. La página la usa sin <Suspense> porque el
 * resultado entra al prerender; la Server Action lo invalida con updateTag.
 */
export async function listSignatures(): Promise<Signature[]> {
  "use cache";
  cacheLife("max");
  cacheTag("lab-libro");
  return store.slice(); // copia: el resultado cacheado no debe mutar con el store
}

export async function addSignature(input: Pick<Signature, "author" | "message">): Promise<Signature> {
  const signature: Signature = {
    id: crypto.randomUUID(),
    author: input.author,
    message: input.message,
    createdAt: new Date().toISOString(),
  };
  store.unshift(signature);
  store.length = Math.min(store.length, MAX_SIGNATURES);
  return signature;
}
