"use client";

import { useState } from "react";
import Link from "next/link";
import { ORIGINS, ORIGIN_ORDER, originColor, type Origin } from "@/lib/origins";

interface PatternRow {
  id: string;
  name: string;
  /** Orígenes que abarca el patrón, en orden temporal. */
  spans: Origin[];
  summary: string;
  html: string;
  lesson: string;
  lab: string;
}

const PATTERNS: PatternRow[] = [
  {
    id: "ssg",
    name: "SSG",
    spans: ["build"],
    summary: "Todo el trabajo ocurre en next build. Cada petición copia bytes.",
    html: "Escrito en disco durante el build.",
    lesson: "/modulos/renderizado/ssg",
    lab: "/lab/ssg",
  },
  {
    id: "isr",
    name: "ISR",
    spans: ["build", "cache"],
    summary: "Nace en el build y se regenera en segundo plano, por tiempo o por etiqueta.",
    html: "Servido desde caché; regenerado sin redeploy.",
    lesson: "/modulos/renderizado/isr",
    lab: "/lab/isr",
  },
  {
    id: "ppr",
    name: "PPR",
    spans: ["build", "cache", "request"],
    summary: "Static shell instantáneo y huecos dinámicos por streaming, en una sola respuesta.",
    html: "Shell del build + fragmentos de la petición.",
    lesson: "/modulos/renderizado/ppr",
    lab: "/lab/ppr",
  },
  {
    id: "streaming",
    name: "Streaming",
    spans: ["request"],
    summary: "SSR que envía cada parte en cuanto está lista, sin esperar a la más lenta.",
    html: "Generado en la petición, enviado por partes.",
    lesson: "/modulos/renderizado/streaming",
    lab: "/lab/streaming",
  },
  {
    id: "ssr",
    name: "SSR",
    spans: ["request"],
    summary: "HTML completo generado para cada petición, con los datos de ese usuario y momento.",
    html: "Generado en la petición, de una vez.",
    lesson: "/modulos/renderizado/ssr",
    lab: "/lab/ssr",
  },
  {
    id: "csr",
    name: "CSR",
    spans: ["client"],
    summary: "El servidor entrega un cascarón; el navegador pide los datos y construye la UI.",
    html: "El contenido no está en el HTML.",
    lesson: "/modulos/renderizado/csr",
    lab: "/lab/csr",
  },
];

/**
 * La firma visual de Hydra: cada patrón de renderizado como una franja sobre
 * el eje temporal BUILD → CACHÉ → PETICIÓN → CLIENTE.
 */
export function RenderSpectrum() {
  const [selectedId, setSelectedId] = useState("ppr");
  const selected = PATTERNS.find((p) => p.id === selectedId) ?? PATTERNS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="rounded-2xl border border-rule bg-surface p-4 sm:p-5">
        {/* Eje: los cuatro momentos en que puede producirse la UI. */}
        <div className="grid grid-cols-[5.5rem_repeat(4,minmax(0,1fr))] gap-x-1.5 border-b border-rule pb-3">
          <span className="label self-end text-muted">Patrón</span>
          {ORIGIN_ORDER.map((origin) => (
            <span key={origin} className="label truncate text-center" style={{ color: originColor(origin) }} title={ORIGINS[origin].description}>
              {ORIGINS[origin].short}
            </span>
          ))}
        </div>

        <ul className="mt-2 space-y-1" role="listbox" aria-label="Patrones de renderizado">
          {PATTERNS.map((pattern) => {
            const first = ORIGIN_ORDER.indexOf(pattern.spans[0]);
            const isSelected = pattern.id === selected.id;
            return (
              <li key={pattern.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => setSelectedId(pattern.id)}
                  onMouseEnter={() => setSelectedId(pattern.id)}
                  onFocus={() => setSelectedId(pattern.id)}
                  className={`grid w-full grid-cols-[5.5rem_repeat(4,minmax(0,1fr))] items-center gap-x-1.5 rounded-lg px-0 py-1.5 text-left transition-colors ${isSelected ? "bg-ink/[0.06]" : "hover:bg-ink/[0.03]"}`}
                >
                  <span className={`pl-2 font-mono text-sm ${isSelected ? "font-medium text-ink" : "text-ink-soft"}`}>{pattern.name}</span>
                  <span
                    className="flex h-7 overflow-hidden rounded-md transition-transform"
                    style={{ gridColumn: `${first + 2} / span ${pattern.spans.length}` }}
                  >
                    {pattern.spans.map((origin) => (
                      <span
                        key={origin}
                        className="h-full flex-1"
                        style={{ background: originColor(origin), opacity: isSelected ? 1 : 0.55 }}
                      />
                    ))}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-muted">El eje es el tiempo: de izquierda a derecha, cada vez más cerca del usuario y más tarde.</p>
      </div>

      <aside aria-live="polite" className="flex flex-col rounded-2xl border border-rule-strong bg-surface p-6 text-ink">
        <p className="label text-muted">Patrón seleccionado</p>
        <p className="display mt-2 text-5xl">{selected.name}</p>
        <p className="mt-4 text-[1.02rem] leading-relaxed text-ink-soft">{selected.summary}</p>
        <p className="mt-3 font-mono text-xs text-muted">HTML: {selected.html}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <Link href={selected.lesson} className="rounded-md bg-ink px-3 py-2 text-sm font-medium text-paper hover:opacity-90">
            Leer la lección
          </Link>
          <Link href={selected.lab} className="rounded-md border border-rule-strong px-3 py-2 text-sm text-ink hover:border-ink">
            Verlo en vivo →
          </Link>
        </div>
      </aside>
    </div>
  );
}
