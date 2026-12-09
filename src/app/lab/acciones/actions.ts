"use server";

import { updateTag } from "next/cache";
import { addSignature } from "@/lib/lab/guestbook-store";
import { sleep } from "@/lib/lab/timing";
import type { SignState } from "./sign-state";

/**
 * Server Action del libro de visitas.
 *
 * Es un endpoint POST público: valida TODO lo que llega, aunque el
 * formulario ya tenga `required` y `maxLength` (eso solo es UX).
 * Los errores esperados se DEVUELVEN como estado; no se lanzan.
 */
export async function signGuestbook(_previous: SignState, formData: FormData): Promise<SignState> {
  const author = String(formData.get("author") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  const fieldErrors: SignState["fieldErrors"] = {};
  if (author.length < 2 || author.length > 40) fieldErrors.author = "Entre 2 y 40 caracteres.";
  if (message.length < 3 || message.length > 280) fieldErrors.message = "Entre 3 y 280 caracteres.";

  if (fieldErrors.author || fieldErrors.message) {
    return { status: "error", message: "Revisa los campos marcados.", fieldErrors, fields: { author, message } };
  }

  await sleep(1200); // latencia simulada: deja ver la UI optimista
  await addSignature({ author, message });

  // Read-your-own-writes: expira la lista cacheada y refresca esta ruta.
  updateTag("lab-libro");

  return { status: "success", message: `Gracias, ${author}. Tu firma ya está en el libro.`, fieldErrors: {} };
}
