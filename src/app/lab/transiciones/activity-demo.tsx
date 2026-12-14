"use client";

import { useId, useLayoutEffect, useState } from "react";

/**
 * Demostración de <Activity>: con Cache Components, Next.js oculta (no
 * desmonta) las rutas que dejas, hasta 3. Al volver, el estado sigue aquí.
 */
export function ActivityDemo() {
  const [count, setCount] = useState(0);
  const [draft, setDraft] = useState("");

  return (
    <div className="space-y-3 rounded-lg border border-rule p-4">
      <p className="label text-ink">Estado que sobrevive a la navegación</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setCount((n) => n + 1)}
          className="rounded-md border border-rule-strong px-3 py-1.5 font-mono text-sm text-ink hover:border-ink"
        >
          Contador: {count}
        </button>
        <label htmlFor="activity-draft" className="sr-only">
          Borrador
        </label>
        <input
          id="activity-draft"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Escribe algo, abre una ficha y vuelve"
          className="min-w-0 flex-1 rounded-md border border-rule-strong bg-paper px-3 py-1.5 text-sm text-ink"
        />
      </div>
      <TransientMenu />
    </div>
  );
}

/**
 * Lo transitorio sí debe reiniciarse: este menú se cierra en el cleanup de
 * useLayoutEffect, que se ejecuta cuando Activity oculta la página.
 */
function TransientMenu() {
  const [open, setOpen] = useState(false);
  const menuId = useId(); // las páginas ocultas siguen en el DOM: nada de ids fijos

  useLayoutEffect(() => {
    return () => setOpen(false);
  }, []);

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="rounded-md border border-rule-strong px-3 py-1.5 text-sm text-ink hover:border-ink"
      >
        Menú transitorio {open ? "▲" : "▼"}
      </button>
      {open ? (
        <p id={menuId} className="mt-2 rounded-md border border-rule bg-surface p-3 text-sm text-ink-soft">
          Navega a otra ficha y vuelve: este menú aparecerá cerrado, pero el contador y el texto no se pierden.
        </p>
      ) : null}
    </div>
  );
}
