import Link from "next/link";
import { findLab } from "@/content/labs";
import { findLesson, lessonHref } from "@/content/curriculum";
import { labSources } from "@/generated/lab-sources";
import { OriginBadge } from "@/components/origin-badge";
import { LabVisitTracker } from "@/components/progress/progress-indicators";

interface LabFrameProps {
  slug: string;
  /** Una o dos frases que sitúan el experimento. */
  intro: React.ReactNode;
  /** Qué mirar en la zona viva. */
  observe: React.ReactNode[];
  /** Cómo comprobarlo con herramientas reales (DevTools, build, view-source). */
  verify: React.ReactNode[];
  children: React.ReactNode;
}

/**
 * Marco común de todos los laboratorios: pregunta, zona viva, guía de
 * observación y el código fuente real del propio laboratorio.
 *
 * Server Component: no añade JavaScript. Cada laboratorio decide qué islas
 * cliente necesita dentro de {children}.
 */
export function LabFrame({ slug, intro, observe, verify, children }: LabFrameProps) {
  const lab = findLab(slug);
  if (!lab) throw new Error(`LabFrame: laboratorio desconocido "${slug}"`);
  const theory = findLesson(lab.lesson.module, lab.lesson.slug);
  const sources = labSources[slug] ?? [];

  return (
    <article className="mx-auto w-full max-w-[1100px] px-5 pb-10 pt-10">
      <LabVisitTracker slug={slug} />
      <header className="max-w-3xl">
        <p className="label flex flex-wrap items-center gap-2 text-muted">
          Laboratorio · {lab.title}
          {lab.origins.map((origin) => (
            <OriginBadge key={origin} origin={origin} />
          ))}
        </p>
        <h1 className="display mt-4 text-[clamp(1.9rem,4.2vw,3rem)] text-ink">{lab.question}</h1>
        <div className="mt-4 text-lg leading-relaxed text-ink-soft">{intro}</div>
      </header>

      <section aria-label="Zona viva" className="mt-10 rounded-2xl border border-rule bg-surface p-4 sm:p-6">
        <p className="label mb-4 flex items-center gap-2 text-ink">
          <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-request" />
          En vivo: esta zona se renderiza con el patrón que estudias
        </p>
        {children}
      </section>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <GuideList title="Qué observar" items={observe} />
        <GuideList title="Cómo verificarlo" items={verify} />
      </div>

      {sources.length > 0 ? (
        <section className="mt-12">
          <h2 className="display-wide text-xl text-ink">El código de este laboratorio</h2>
          <p className="mt-1 text-sm text-muted">
            Estos son los archivos reales que estás viendo ejecutarse. Ábrelos en tu editor para los retos.
          </p>
          <div className="mt-4 space-y-3">
            {sources.map((file, index) => (
              <details key={file.path} open={index === 0} className="group overflow-hidden rounded-xl border border-rule bg-code">
                <summary className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3 font-mono text-[0.78rem] text-ink-soft">
                  <span>{file.path}</span>
                  <span className="text-muted">{file.lines} líneas</span>
                </summary>
                <div
                  className="code-frame !m-0 max-h-[34rem] overflow-auto !rounded-none !border-0 border-t !border-t-rule"
                  // HTML generado por Shiki en el build a partir del código del propio repo.
                  dangerouslySetInnerHTML={{ __html: file.html }}
                />
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {theory ? (
        <Link
          href={lessonHref(theory.module.slug, theory.lesson.slug)}
          className="mt-12 flex items-center justify-between gap-4 rounded-xl border border-rule bg-surface p-5 transition-colors hover:border-ink"
        >
          <span>
            <span className="label text-muted">La teoría detrás de este laboratorio</span>
            <span className="mt-1 block text-lg font-semibold text-ink">{theory.lesson.title}</span>
          </span>
          <span aria-hidden className="display text-2xl">→</span>
        </Link>
      ) : null}
    </article>
  );
}

function GuideList({ title, items }: { title: string; items: React.ReactNode[] }) {
  return (
    <section>
      <h2 className="label border-b border-rule-strong pb-2 text-ink">{title}</h2>
      <ul className="mt-3 space-y-2.5 text-[0.96rem] leading-relaxed text-ink-soft">
        {items.map((item, index) => (
          <li key={index} className="flex gap-3">
            <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-ink/40" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Código inline con el estilo del sitio, para usar en intro/observe/verify. */
export function C({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded border border-ink/10 bg-ink/[0.06] px-1 py-px font-mono text-[0.86em] text-ink">{children}</code>
  );
}
