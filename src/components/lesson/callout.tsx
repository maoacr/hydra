type CalloutKind = "nota" | "cuidado" | "produccion" | "antes";

const CALLOUTS: Record<CalloutKind, { label: string; accent: string }> = {
  nota: { label: "Para tener en cuenta", accent: "var(--ink)" },
  cuidado: { label: "Error frecuente", accent: "var(--origin-request)" },
  produccion: { label: "En producción", accent: "var(--origin-client)" },
  antes: { label: "Modelo anterior", accent: "var(--rule-strong)" },
};

interface CalloutProps {
  kind?: CalloutKind;
  title?: string;
  children: React.ReactNode;
}

/** Aparte dentro de una lección. El tipo determina etiqueta y acento. */
export function Callout({ kind = "nota", title, children }: CalloutProps) {
  const { label, accent } = CALLOUTS[kind];
  return (
    <aside
      className="my-7 rounded-r-lg border-l-[3px] bg-surface py-4 pl-5 pr-5 text-[0.96rem] [&>*+*]:mt-2"
      style={{ borderColor: accent }}
    >
      <p className="label" style={{ color: accent }}>
        {label}
      </p>
      {title ? <p className="font-semibold text-ink">{title}</p> : null}
      {children}
    </aside>
  );
}
