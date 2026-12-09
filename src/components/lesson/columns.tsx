/** Comparación lado a lado (p. ej. "antes / ahora", "servidor / cliente"). */
export function Columns({ children }: { children: React.ReactNode }) {
  return <div className="not-prose my-7 grid gap-4 md:grid-cols-2">{children}</div>;
}

export function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border border-rule bg-surface p-4 text-[0.95rem] leading-relaxed text-ink-soft [&_figure]:my-3 [&>*+*]:mt-2">
      <h4 className="label text-ink">{title}</h4>
      {children}
    </section>
  );
}

/** Lista de pasos de un "Reto" práctico para hacer en tu copia local. */
export function Challenge({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="my-8 rounded-xl border-2 border-dashed border-rule-strong p-5 [&>*+*]:mt-2">
      <p className="label text-ink">Reto práctico</p>
      <p className="display-wide text-lg leading-snug text-ink">{title}</p>
      <div className="text-[0.96rem] [&_li+li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&>*+*]:mt-2">{children}</div>
    </section>
  );
}
