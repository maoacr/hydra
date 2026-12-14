"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { createSession, deleteSession, readSession } from "@/lib/lab/auth/session";
import { verifyCredentials } from "@/lib/lab/auth/users";
import { saveNote } from "@/lib/lab/auth/dal";
import type { FormState } from "./form-state";

/**
 * Server Actions del laboratorio. Son endpoints POST públicos: cada una
 * valida su entrada y se autoriza por sí misma, aunque la UI ya oculte
 * los formularios a quien no tiene sesión.
 */

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Escribe usuario y contraseña.", username };
  }

  const user = verifyCredentials(username, password);
  if (!user) {
    // Mismo mensaje para usuario inexistente y contraseña errónea.
    return { error: "Usuario o contraseña incorrectos.", username };
  }

  await createSession(user.id);
  redirect("/lab/autenticacion"); // fuera de try/catch: redirect lanza
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/lab/autenticacion");
}

export async function addNote(_prev: FormState, formData: FormData): Promise<FormState> {
  // Se vuelve a leer la sesión: la acción no confía en lo que mostró la UI.
  const session = await readSession();
  if (!session) return { error: "Tu sesión caducó. Vuelve a entrar." };

  const text = String(formData.get("text") ?? "").trim();
  if (text.length < 2 || text.length > 140) {
    return { error: "La nota debe tener entre 2 y 140 caracteres." };
  }

  saveNote(session.userId, text);
  updateTag(`lab-notas-${session.userId}`); // read-your-own-writes
  return { ok: true };
}
