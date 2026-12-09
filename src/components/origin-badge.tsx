import { ORIGINS, originColor, type Origin } from "@/lib/origins";

interface OriginBadgeProps {
  origin: Origin;
  /** Texto alternativo; por defecto el nombre corto del origen. */
  children?: React.ReactNode;
}

/** Etiqueta compacta que indica en qué momento se produce un fragmento de UI. */
export function OriginBadge({ origin, children }: OriginBadgeProps) {
  const color = originColor(origin);
  return (
    <span
      title={ORIGINS[origin].description}
      className="label inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 leading-none"
      style={{ color, borderColor: `color-mix(in srgb, ${color} 45%, transparent)` }}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
      {children ?? ORIGINS[origin].short}
    </span>
  );
}

/** Franja de colores que resume los orígenes que cubre una lección o lab. */
export function OriginRail({ origins }: { origins: Origin[] }) {
  return (
    <span aria-label={`Orígenes: ${origins.map((o) => ORIGINS[o].label).join(", ")}`} className="flex gap-[3px]">
      {origins.map((origin) => (
        <span key={origin} className="h-1 w-5 rounded-full" style={{ background: originColor(origin) }} />
      ))}
    </span>
  );
}
