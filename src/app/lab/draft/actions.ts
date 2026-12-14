"use server";

import { draftMode } from "next/headers";
import { refresh, updateTag } from "next/cache";
import { publishDraft, saveDraft } from "@/lib/lab/cms-store";

/** Guardar el borrador solo tiene sentido en modo previsualización. */
export async function saveDraftAction(formData: FormData): Promise<void> {
  if (!(await draftMode()).isEnabled) return;
  const title = String(formData.get("title") ?? "").trim().slice(0, 80);
  const body = String(formData.get("body") ?? "").trim().slice(0, 400);
  if (title.length < 3 || body.length < 3) return;
  saveDraft(title, body);
  // No invalidamos ninguna etiqueta: el público no debe ver el borrador. En Draft Mode la
  // caché se omite, así que basta con pedirle al router que vuelva a renderizar la página.
  refresh();
}

/** Publicar: el borrador pasa a ser la versión pública y se invalida su caché. */
export async function publishAction(): Promise<void> {
  if (!(await draftMode()).isEnabled) return;
  publishDraft();
  updateTag("lab-draft-articulo");
}

/** Salir de la previsualización (POST, no GET: cambia el estado de futuras peticiones). */
export async function exitDraftAction(): Promise<void> {
  (await draftMode()).disable();
}
