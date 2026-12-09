"use client";

import { useState, useTransition } from "react";
import type { IsrActionResult } from "./actions";

interface IsrControlsProps {
  /** Server Actions recibidas como props: cruzan la frontera como referencias. */
  actions: {
    revalidate: () => Promise<IsrActionResult>;
    update: () => Promise<IsrActionResult>;
    refresh: () => Promise<IsrActionResult>;
  };
}

const BUTTONS = [
  { key: "revalidate", label: "revalidateTag", hint: "stale-while-revalidate" },
  { key: "update", label: "updateTag", hint: "expira y refresca ya" },
  { key: "refresh", label: "refresh()", hint: "solo lo dinámico" },
] as const;

export function IsrControls({ actions }: IsrControlsProps) {
  const [isPending, startTransition] = useTransition();
  const [last, setLast] = useState<IsrActionResult | null>(null);

  const run = (key: keyof IsrControlsProps["actions"]) =>
    startTransition(async () => {
      setLast(await actions[key]());
    });

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        {BUTTONS.map((button) => (
          <button
            key={button.key}
            type="button"
            disabled={isPending}
            onClick={() => run(button.key)}
            className="rounded-lg border border-rule-strong bg-surface px-3 py-2.5 text-left transition-colors hover:bg-ink hover:text-paper disabled:opacity-50"
          >
            <span className="block font-mono text-sm">{button.label}</span>
            <span className="label opacity-70">{button.hint}</span>
          </button>
        ))}
      </div>
      <p className="min-h-6 font-mono text-xs text-muted" aria-live="polite">
        {isPending
          ? "Ejecutando Server Action…"
          : last
            ? `✓ ${last.action} ejecutada a las ${new Date(last.at).toLocaleTimeString()}. Mira el sello y luego recarga.`
            : "Ninguna acción ejecutada todavía."}
      </p>
    </div>
  );
}
