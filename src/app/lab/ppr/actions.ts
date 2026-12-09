"use server";

import { cookies } from "next/headers";
import { isTheme } from "./theme";

/**
 * Guarda la preferencia en una cookie. Modificar cookies en una Server Action
 * hace que Next.js vuelva a renderizar la ruta en la misma respuesta, así que
 * el hueco dinámico se actualiza sin código extra.
 */
export async function chooseTheme(formData: FormData): Promise<void> {
  const theme = formData.get("tema");
  if (!isTheme(theme)) return; // entrada no confiable: se valida siempre

  (await cookies()).set("lab-tema", theme, {
    path: "/lab",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
    httpOnly: true,
  });
}
