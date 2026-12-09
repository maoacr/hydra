import Link from "next/link";
import type { Metadata } from "next";
import { labs } from "@/content/labs";
import { OriginBadge } from "@/components/origin-badge";
import { LabVisitedMark } from "@/components/progress/progress-indicators";

export const metadata: Metadata = {
  title: "Laboratorios",
  description: "Rutas reales de Hydra que se renderizan con cada patrón para que lo observes y lo modifiques.",
};

export default function LabsIndex() {
  return (
    <section className="mx-auto max-w-[1100px] px-5 pt-10">
      <h1 className="display text-[clamp(2.4rem,6vw,4.2rem)] text-ink">Laboratorios</h1>
      <div className="mt-4 max-w-2xl space-y-3 text-lg text-ink-soft">
        <p>
          Cada laboratorio es una ruta real de esta aplicación, construida con el patrón que estudia. No hay simulaciones: el
          sello de render te dice cuándo se produjo cada fragmento y el código que ves es el que se está ejecutando.
        </p>
        <p className="text-base">
          Para los retos, trabaja sobre tu copia local con <code className="font-mono text-ink">npm run dev</code>. Para
          observar la caché tal como se comporta en producción, usa{" "}
          <code className="font-mono text-ink">npm run build &amp;&amp; npm run start</code>.
        </p>
      </div>

      <ul className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-rule-strong bg-ink sm:grid-cols-2">
        {labs.map((lab) => (
          <li key={lab.slug} className="bg-surface">
            <Link href={`/lab/${lab.slug}`} className="group flex h-full flex-col gap-4 p-6 transition-colors hover:bg-paper">
              <span className="flex flex-wrap items-center gap-1.5">
                {lab.origins.map((origin) => (
                  <OriginBadge key={origin} origin={origin} />
                ))}
                <span className="ml-auto">
                  <LabVisitedMark slug={lab.slug} />
                </span>
              </span>
              <span className="display-wide text-2xl text-ink">{lab.title}</span>
              <span className="text-ink-soft">{lab.question}</span>
              <span aria-hidden className="mt-auto font-mono text-sm text-muted transition-transform group-hover:translate-x-1">
                Abrir →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
