import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readSession } from "./session";
import { findUserById, type Role } from "./users";

/**
 * Data Access Layer del laboratorio.
 *
 * Es el ÚNICO módulo que convierte una sesión en un usuario y el único que
 * lee datos por usuario. Cada función se autoriza a sí misma: ningún
 * componente puede pedir datos de otro usuario por descuido.
 */

/** DTO: solo los campos que la UI necesita. Nada de hashes ni notas internas. */
export interface CurrentUser {
  id: string;
  name: string;
  role: Role;
}

/**
 * Usuario actual. 'use cache: private' permite leer cookies() dentro de un
 * ámbito cacheado: el resultado se reutiliza dentro de la petición y en la
 * memoria del navegador, pero nunca se guarda en cachés del servidor.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  "use cache: private";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const session = await readSession();
  if (!session) return null;
  const user = findUserById(session.userId);
  return user ? { id: user.id, name: user.name, role: user.role } : null;
}

// ---------------------------------------------------------------------------
// Notas por usuario
// ---------------------------------------------------------------------------

export interface Note {
  id: string;
  text: string;
  createdAt: string;
}

const notesByUser = new Map<string, Note[]>();

/** Exportada: resuelve el usuario ella misma; el llamador no puede elegir el id. */
export async function getMyNotes(): Promise<Note[] | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  return getNotesByUserId(user.id);
}

/**
 * NO exportada a propósito: recibe el id como argumento (parte de la clave
 * de caché, una entrada por usuario) y por eso solo debe poder llamarla
 * código que ya verificó la sesión.
 */
async function getNotesByUserId(userId: string): Promise<Note[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(`lab-notas-${userId}`);
  return [...(notesByUser.get(userId) ?? [])];
}

/** Escritura: la llama la Server Action después de verificar la sesión. */
export function saveNote(userId: string, text: string): void {
  const notes = notesByUser.get(userId) ?? [];
  notes.unshift({ id: crypto.randomUUID(), text, createdAt: new Date().toISOString() });
  notesByUser.set(userId, notes.slice(0, 20));
}
