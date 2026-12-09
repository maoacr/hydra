"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

/**
 * Pide de nuevo el RSC payload de la ruta actual sin recargar el documento.
 * Lo estático y lo cacheado se reutilizan; lo dinámico se vuelve a renderizar.
 */
export function RefreshButton({ label = "Volver a pedir (router.refresh)" }: { label?: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={isPending}
      className="rounded-md border border-ink bg-ink px-3 py-1.5 text-sm text-paper transition-opacity hover:opacity-90 disabled:opacity-60"
    >
      {isPending ? "Pidiendo…" : label}
    </button>
  );
}
