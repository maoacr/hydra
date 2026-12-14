import Link from "next/link";
import { curriculum, lessonSequence, totalMinutes } from "@/content/curriculum";
import { labs } from "@/content/labs";
import { RenderSpectrum } from "@/components/home/render-spectrum";
import { OriginRail } from "@/components/origin-badge";
import { ProgressBar, ResumeButton } from "@/components/progress/progress-indicators";
import { toLessonKey } from "@/lib/progress/lesson-key";

/**
 * Inicio. Estático salvo por una isla cliente (RenderSpectrum).
 */
export default function Home() {
  /** Tres tramos del temario: cómo funciona, cómo se construye, cómo se lleva a producción. */
  const stages = [
    { label: "Cómo funciona", range: "01–04", text: "App Router, Server Components, renderizado y caché: el modelo mental." },
    { label: "Cómo se construye", range: "05–10", text: "Mutaciones, autenticación, UX avanzada, red, errores y optimización." },
    { label: "Cómo se opera", range: "11–12", text: "Testing, despliegue, observabilidad y arquitectura." },
  ];

  return (
    <main className="mx-auto w-full max-w-[1320px] px-5">
      <section className="pt-14 sm:pt-20">
        <p className="label text-muted">Next.js 16.5 · App Router · Cache Components</p>
        <h1 className="display mt-5 max-w-5xl text-[clamp(2.6rem,7.4vw,6.4rem)] text-ink">
          ¿Cuándo se renderiza tu interfaz?
        </h1>
        <div className="mt-7 grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end">
          <p className="max-w-2xl text-xl leading-relaxed text-ink-soft">
            Hydra es un laboratorio para quien ya domina React y quiere entender Next.js por dentro. Cada patrón de
            renderizado explicado desde la documentación oficial y ejecutándose en vivo en esta misma aplicación.
          </p>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <ResumeButton />
            <Link href="/modulos/renderizado" className="rounded-lg border border-rule-strong px-5 py-3 text-ink hover:bg-ink hover:text-paper">
              Ir a los patrones
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="espectro" className="mt-16">
        <h2 id="espectro" className="sr-only">
          Espectro de patrones de renderizado
        </h2>
        <RenderSpectrum />
      </section>

      <section aria-labelledby="temario" className="mt-24 grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div>
          <h2 id="temario" className="display-wide text-3xl text-ink">
            Temario
          </h2>
          <p className="mt-3 text-ink-soft">
            {curriculum.length} módulos, {lessonSequence.length} lecciones, unas {Math.round(totalMinutes / 60)} horas de
            lectura. Sin introducción a React: asumimos hooks, componentes y JavaScript moderno.
          </p>
          <ol className="mt-5 space-y-3 border-l border-rule-strong pl-4">
            {stages.map((stage) => (
              <li key={stage.label}>
                <p className="label text-muted">
                  {stage.range} · {stage.label}
                </p>
                <p className="mt-0.5 text-sm text-ink-soft">{stage.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <ol className="divide-y divide-rule border-y border-rule-strong">
          {curriculum.map((mod, index) => (
            <li key={mod.slug}>
              <Link href={`/modulos/${mod.slug}`} className="group grid gap-1 py-4 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-4">
                <span className="font-mono text-sm text-muted">{String(index + 1).padStart(2, "0")}</span>
                <span>
                  <span className="text-lg font-semibold text-ink group-hover:underline">{mod.title}</span>
                  <span className="mt-0.5 block text-[0.95rem] text-ink-soft">{mod.tagline}</span>
                </span>
                <span className="flex flex-col gap-2 sm:w-28 sm:items-end">
                  <span className="label text-muted">
                    {mod.lessons.length} {mod.lessons.length === 1 ? "lección" : "lecciones"}
                  </span>
                  <ProgressBar label={`Progreso en ${mod.title}`} lessonKeys={mod.lessons.map((l) => toLessonKey(mod.slug, l.slug))} />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="laboratorios" className="mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="laboratorios" className="display-wide text-3xl text-ink">
              Laboratorios
            </h2>
            <p className="mt-2 max-w-2xl text-ink-soft">
              Rutas reales construidas con cada patrón. Recarga, abre DevTools, rompe el código y observa qué cambia.
            </p>
          </div>
          <Link href="/lab" className="text-ink underline underline-offset-4">
            Ver todos →
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {labs.map((lab) => (
            <li key={lab.slug}>
              <Link href={`/lab/${lab.slug}`} className="flex h-full flex-col gap-3 rounded-xl border border-rule bg-surface p-4 transition-colors hover:border-ink">
                <OriginRail origins={lab.origins} />
                <span className="font-semibold text-ink">{lab.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
