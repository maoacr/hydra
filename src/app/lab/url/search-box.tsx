"use client";

import { useEffect, useRef, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Búsqueda en vivo que escribe en la URL.
 *
 * - useSearchParams lee el estado actual; por eso este componente vive
 *   dentro de <Suspense> (con un prerender, todo hasta esa frontera se
 *   renderiza en el cliente).
 * - router.replace (no push) para no llenar el historial con cada tecla.
 * - startTransition: la UI anterior sigue visible e interactiva mientras el
 *   servidor renderiza los nuevos resultados.
 */
export function SearchBox() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const updateQuery = (value: string) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      if (value.trim()) params.set("q", value.trim());
      else params.delete("q");
      params.delete("pagina"); // una búsqueda nueva empieza en la página 1
      const search = params.toString();
      startTransition(() => router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }));
    }, 300);
  };

  return (
    <div className="relative">
      <label htmlFor="lab-q" className="label text-ink">
        Buscar (en vivo)
      </label>
      <input
        id="lab-q"
        type="search"
        defaultValue={searchParams.get("q") ?? ""}
        onChange={(e) => updateQuery(e.target.value)}
        placeholder="monitor, audio, usb…"
        className="mt-1 w-full rounded-md border border-rule-strong bg-paper px-3 py-2 text-ink outline-none focus:border-ink"
      />
      <span aria-live="polite" className="label absolute right-3 top-[2.1rem] text-muted">
        {isPending ? "actualizando…" : ""}
      </span>
    </div>
  );
}

/** Muestra la URL actual: el estado completo de la página, compartible. */
export function CurrentUrl() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  return (
    <p className="break-all rounded-md border border-rule bg-paper px-3 py-2 font-mono text-xs text-ink-soft">
      {pathname}
      {search ? <span className="text-build">?{search}</span> : null}
    </p>
  );
}
