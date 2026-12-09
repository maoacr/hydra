"use client";

import { useId, useState } from "react";
import { OriginBadge } from "@/components/origin-badge";
import { PRESETS, recommendStrategy, type Audience, type Freshness, type StrategyInput } from "@/lib/lab/strategy";

const INITIAL: StrategyInput = { browserOnly: false, live: false, audience: "todos", freshness: "edicion" };

/**
 * Interfaz del simulador. La lógica vive en lib/lab/strategy.ts (pura);
 * este componente solo gestiona el formulario y presenta el resultado.
 */
export function StrategySimulator() {
  const [input, setInput] = useState<StrategyInput>(INITIAL);
  const recommendation = recommendStrategy(input);
  const update = <K extends keyof StrategyInput>(key: K, value: StrategyInput[K]) => setInput((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="space-y-6">
      <div>
        <p className="label text-muted">Ejemplos</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setInput(preset.input)}
              className="rounded-full border border-rule-strong px-3 py-1 text-sm text-ink-soft hover:border-ink hover:text-ink"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
          <YesNo
            legend="¿El dato solo existe en el navegador?"
            hint="Geolocalización, localStorage, tamaño de ventana…"
            value={input.browserOnly}
            onChange={(v) => update("browserOnly", v)}
          />
          <YesNo
            legend="¿Debe cambiar en pantalla sin recargar?"
            hint="Cotizaciones, chat, progreso de una tarea…"
            value={input.live}
            onChange={(v) => update("live", v)}
          />
          <Choice<Audience>
            legend="¿Depende de quién lo pide?"
            value={input.audience}
            onChange={(v) => update("audience", v)}
            options={[
              { value: "todos", label: "No, es igual para todos" },
              { value: "usuario", label: "Sí, de la sesión o la cookie del usuario" },
              { value: "derivado", label: "Solo de un valor derivado (idioma, plan, región)" },
            ]}
          />
          <Choice<Freshness>
            legend="¿Cuándo debe reflejar un cambio?"
            value={input.freshness}
            onChange={(v) => update("freshness", v)}
            options={[
              { value: "exacto", label: "Al instante: debe ser exacto ahora" },
              { value: "tolerante", label: "Tolera minutos u horas de retraso" },
              { value: "edicion", label: "Cuando alguien lo edita" },
              { value: "deploy", label: "Solo cambia con cada deploy" },
            ]}
          />
        </form>

        <section aria-live="polite" className="min-w-0 rounded-xl border border-rule-strong bg-paper/40 p-5">
          <p className="label text-muted">Recomendación</p>
          <h2 className="display-wide mt-1 text-2xl text-ink">{recommendation.pattern}</h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {recommendation.origins.map((origin) => (
              <OriginBadge key={origin} origin={origin} />
            ))}
          </div>
          <p className="mt-4 text-[0.96rem] leading-relaxed text-ink-soft">{recommendation.rationale}</p>
          <pre className="code-frame mt-4 max-h-80 overflow-auto px-4 py-3 font-mono text-[0.8rem] leading-relaxed text-ink">
            <code>{recommendation.code}</code>
          </pre>
          <p className="mt-4 border-l-[3px] border-request pl-3 text-sm text-ink-soft">
            <strong className="text-ink">Cuidado: </strong>
            {recommendation.watchOut}
          </p>
        </section>
      </div>
    </div>
  );
}

function YesNo({ legend, hint, value, onChange }: { legend: string; hint: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Choice<"si" | "no">
      legend={legend}
      hint={hint}
      value={value ? "si" : "no"}
      onChange={(v) => onChange(v === "si")}
      options={[
        { value: "no", label: "No" },
        { value: "si", label: "Sí" },
      ]}
      inline
    />
  );
}

interface ChoiceProps<T extends string> {
  legend: string;
  hint?: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  inline?: boolean;
}

function Choice<T extends string>({ legend, hint, value, onChange, options, inline }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="font-medium text-ink">{legend}</legend>
      {hint ? <p className="text-sm text-muted">{hint}</p> : null}
      <div className={`mt-2 ${inline ? "flex gap-2" : "grid gap-1.5"}`}>
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2 rounded-md border border-rule px-3 py-2 text-sm text-ink-soft has-checked:border-ink has-checked:bg-surface has-checked:text-ink"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="accent-ink"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
