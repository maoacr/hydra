"use server";

import { cookies } from "next/headers";

/** Fija la variante del experimento A/B que leerá proxy.ts. */
export async function chooseVariant(formData: FormData): Promise<void> {
  const variant = formData.get("variante");
  if (variant !== "a" && variant !== "b") return;

  (await cookies()).set("lab-variante", variant, { path: "/lab/proxy", sameSite: "lax", httpOnly: true });
}
