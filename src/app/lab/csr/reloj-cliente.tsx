"use client";

import { useCallback, useEffect, useState } from "react";
import { RenderStamp } from "@/components/render-stamp";

interface Reloj {
  generatedAt: string;
  requestId: string;
}

/** Unión discriminada: imposible estar "cargando" y "con error" a la vez. */
type State =
  | { status: "loading" }
  | { status: "ready"; data: Reloj; receivedAt: number; startedAt: number }
  | { status: "error"; message: string };

/**
 * El dato de este componente NO está en el HTML: se pide desde el navegador
 * después de hidratar. Eso es CSR.
 */
export function RelojCliente() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const startedAt = performance.now();

    fetch("/api/lab/reloj", { signal: controller.signal, cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Reloj>;
      })
      .then((data) => setState({ status: "ready", data, startedAt, receivedAt: performance.now() }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState({ status: "error", message: error instanceof Error ? error.message : String(error) });
      });

    // Cancela la petición si el componente se desmonta o se vuelve a pedir.
    return () => controller.abort();
  }, [attempt]);

  const refetch = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return (
    <div className="space-y-3">
      {state.status === "loading" ? (
        <div className="rounded-lg border border-dashed border-client/60 p-5 text-client" aria-live="polite">
          <p className="label">Pidiendo la hora al servidor…</p>
          <div className="skeleton mt-3 h-8 w-56" />
        </div>
      ) : null}

      {state.status === "error" ? (
        <p role="alert" className="rounded-lg border border-request p-4 text-request">
          No se pudo obtener la hora ({state.message}).
        </p>
      ) : null}

      {state.status === "ready" ? (
        <RenderStamp
          origin="client"
          label="Dato obtenido por el navegador vía fetch"
          generatedAt={state.data.generatedAt}
          detail={`requestId ${state.data.requestId} · ida y vuelta ${Math.round(state.receivedAt - state.startedAt)} ms desde el navegador`}
        />
      ) : null}

      <button
        type="button"
        onClick={refetch}
        disabled={state.status === "loading"}
        className="rounded-md border border-rule-strong px-3 py-1.5 text-sm text-ink hover:bg-ink hover:text-paper disabled:opacity-50"
      >
        Volver a pedir desde el cliente
      </button>
    </div>
  );
}
