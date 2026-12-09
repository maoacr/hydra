"use client";

import { useEffect, useState } from "react";
import { ORIGINS, originColor, type Origin } from "@/lib/origins";

interface RenderStampProps {
  origin: Origin;
  /** Momento (ISO) en que se produjo el fragmento. */
  generatedAt: string;
  /** Qué produjo este fragmento, p. ej. "HTML de la página". */
  label: string;
  /** Datos extra que ayudan a identificar el render (id de render, región…). */
  detail?: string;
}

/**
 * El "sello de render": la firma visual de los laboratorios.
 *
 * Recibe la marca de tiempo desde el servidor (o el cliente) y calcula la
 * edad en el navegador. Así puedes comprobar empíricamente si un HTML se
 * generó en el build, salió de caché o se produjo en esta misma petición.
 *
 * Es Client Component solo por el contador de edad; el valor de generatedAt
 * llega serializado como prop, por eso debe ser un string y no un Date.
 */
export function RenderStamp({ origin, generatedAt, label, detail }: RenderStampProps) {
  const age = useAgeInSeconds(generatedAt);
  const color = originColor(origin);
  const time = new Date(generatedAt);

  return (
    <figure
      className="relative overflow-hidden rounded-lg border bg-surface"
      style={{ borderColor: `color-mix(in srgb, ${color} 40%, var(--rule))` }}
    >
      <div aria-hidden className="absolute inset-y-0 left-0 w-1.5" style={{ background: color }} />
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3 pl-5 pr-4">
        <figcaption className="label text-muted">{label}</figcaption>
        <span className="label font-medium" style={{ color }}>
          {ORIGINS[origin].short}
        </span>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pb-3 pl-5 pr-4">
        <time dateTime={generatedAt} className="font-mono text-2xl tabular-nums tracking-tight text-ink">
          {/* Antes de montar se formatea en UTC: el servidor y el navegador pueden
              estar en zonas horarias distintas y eso rompería la hidratación. */}
          {age === null ? `${formatClock(time, "utc")} UTC` : formatClock(time, "local")}
        </time>
        <span className="font-mono text-sm tabular-nums text-muted" aria-live="off">
          {age === null ? "calculando edad…" : `hace ${formatAge(age)}`}
        </span>
      </div>
      {detail ? <p className="border-t border-rule px-5 py-2 font-mono text-xs text-muted">{detail}</p> : null}
    </figure>
  );
}

/** Edad en segundos; null hasta montar para no causar mismatch de hidratación. */
function useAgeInSeconds(isoDate: string): number | null {
  const [age, setAge] = useState<number | null>(null);

  useEffect(() => {
    const generated = new Date(isoDate).getTime();
    const tick = () => setAge(Math.max(0, Math.round((Date.now() - generated) / 1000)));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [isoDate]);

  return age;
}

function formatClock(date: Date, zone: "utc" | "local"): string {
  const pad = (n: number, size = 2) => String(n).padStart(size, "0");
  const parts =
    zone === "utc"
      ? [date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds()]
      : [date.getHours(), date.getMinutes(), date.getSeconds()];
  return `${parts.map((n) => pad(n)).join(":")}.${pad(date.getMilliseconds(), 3)}`;
}

function formatAge(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ${seconds % 60} s`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} h ${minutes % 60} min`;
  return `${Math.floor(hours / 24)} días`;
}
