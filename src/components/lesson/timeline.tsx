import { LANE_LABELS, TIMELINES, type Lane, type TimelinePattern } from "@/lib/timelines";
import { originColor } from "@/lib/origins";

const LANES: Lane[] = ["build", "server", "browser"];

/**
 * Diagrama de línea de tiempo de un patrón de renderizado.
 * Server Component puro: se resuelve en el build y no envía JS.
 */
export function Timeline({ pattern }: { pattern: TimelinePattern }) {
  const model = TIMELINES[pattern];
  const usedLanes = LANES.filter((lane) => model.steps.some((s) => s.lane === lane));

  return (
    <figure className="not-prose my-8 rounded-xl border border-rule bg-surface p-4 [--lane:4.75rem] sm:p-5 sm:[--lane:7.5rem]">
      <figcaption className="mb-4 text-sm font-semibold text-ink">{model.title}</figcaption>

      <div className="relative">
        {/* Marcadores verticales: hitos que percibe el usuario. */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[var(--lane)] right-0">
          {model.markers.map((marker) => (
            <div key={marker.label} className="absolute inset-y-0 border-l border-dashed border-ink/30" style={{ left: `${marker.at}%` }} />
          ))}
        </div>

        <ol className="space-y-2">
          {usedLanes.map((lane) => (
            <li key={lane} className="flex items-stretch gap-0">
              <span className="label flex w-[var(--lane)] shrink-0 items-center pr-2 text-[0.62rem] leading-tight text-muted sm:text-[0.72rem]">{LANE_LABELS[lane]}</span>
              <div className="relative h-9 flex-1 rounded bg-ink/[0.035]">
                {model.steps
                  .filter((step) => step.lane === lane)
                  .map((step) => (
                    <div
                      key={step.label}
                      title={step.label}
                      className="absolute top-1 flex h-7 items-center overflow-hidden rounded px-1.5 text-[0.68rem] font-medium leading-tight text-paper"
                      style={{
                        left: `${step.from}%`,
                        width: `${step.to - step.from}%`,
                        background: originColor(step.origin),
                      }}
                    >
                      <span className="truncate">{step.label}</span>
                    </div>
                  ))}
              </div>
            </li>
          ))}
        </ol>

        {/* Las etiquetas alternan de fila para que no se solapen cuando los hitos están cerca. */}
        <div className="relative ml-[var(--lane)] mt-2 h-[4.25rem]">
          {model.markers.map((marker, index) => (
            <span
              key={marker.label}
              className="absolute -translate-x-1/2 whitespace-nowrap text-center font-mono text-[0.66rem] leading-tight text-ink"
              style={{ left: `${Math.min(Math.max(marker.at, 9), 88)}%`, top: index % 2 === 0 ? 0 : "1.9rem" }}
            >
              ▲<br />
              {marker.label}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-2 border-t border-rule pt-3 text-sm text-ink-soft">{model.takeaway}</p>
    </figure>
  );
}
