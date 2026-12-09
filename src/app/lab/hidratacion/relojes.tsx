"use client";

import { useState, useSyncExternalStore } from "react";

/*
 * useSyncExternalStore recibe DOS lecturas: una para el cliente y otra para
 * el servidor (getServerSnapshot). Durante el SSR y durante la hidratación
 * React usa la del servidor, así que ambos renders coinciden; justo después
 * de hidratar vuelve a leer la del cliente y re-renderiza si cambió.
 * Es la forma idiomática de "mostrar algo solo cuando estamos en el navegador"
 * sin setState dentro de un efecto.
 */
const noopSubscribe = () => () => {};

// ---------------------------------------------------------------------------
// Sonda de hidratación
// ---------------------------------------------------------------------------

let firstClientReadAt: number | null = null;

/** Instante (ms desde el inicio de la navegación) de la primera lectura en el cliente. */
function readHydrationTime(): number {
  firstClientReadAt ??= Math.round(performance.now());
  return firstClientReadAt;
}

export function HydrationProbe() {
  const hydratedAt = useSyncExternalStore(noopSubscribe, readHydrationTime, () => null);
  const [clicks, setClicks] = useState(0);
  const isHydrated = hydratedAt !== null;

  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${isHydrated ? "border-client bg-client/5" : "border-dashed border-rule-strong"}`}
    >
      <p className="label" style={{ color: isHydrated ? "var(--origin-client)" : "var(--muted)" }}>
        {isHydrated ? "Hidratado" : "HTML del servidor · todavía inerte"}
      </p>
      <p className="mt-2 font-mono text-3xl tabular-nums text-ink">{isHydrated ? `${hydratedAt} ms` : "— ms"}</p>
      <p className="mt-1 text-sm text-muted">desde el inicio de la navegación hasta que React tomó el control</p>
      <button
        type="button"
        onClick={() => setClicks((n) => n + 1)}
        className="mt-4 rounded-md border border-rule-strong px-3 py-1.5 text-sm text-ink hover:bg-ink hover:text-paper"
      >
        Clics registrados: {clicks}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Relojes: el anti-patrón y la versión correcta
// ---------------------------------------------------------------------------

/**
 * ✗ Ingenuo: el texto depende de CUÁNDO se renderiza. El servidor y el
 * navegador producen valores distintos → mismatch de hidratación.
 */
export function NaiveClock() {
  // eslint-disable-next-line react-hooks/purity -- anti-patrón intencional: es lo que el laboratorio enseña a detectar
  const renderedAt = Date.now();
  return <p className="font-mono text-lg text-request">Renderizado en el instante {renderedAt}</p>;
}

/** Almacén externo de "hora actual": emite cada segundo mientras haya suscriptores. */
function subscribeToClock(onChange: () => void) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}

function readClock(): number {
  return Math.floor(Date.now() / 1000) * 1000; // estable dentro del mismo segundo
}

/**
 * ✓ Seguro: servidor e hidratación leen `null`; el valor real aparece justo
 * después de hidratar y se actualiza cada segundo.
 */
export function SafeClock() {
  const now = useSyncExternalStore(subscribeToClock, readClock, () => null);
  return (
    <p className="font-mono text-lg text-client">
      {now === null ? "Instante: (se calcula al hidratar)" : `Instante en tu navegador: ${now}`}
    </p>
  );
}
