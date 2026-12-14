import Link from "next/link";
import type { Metadata } from "next";
import { curriculum, lessonHref, lessonSequence, totalMinutes } from "@/content/curriculum";
import { toLessonKey } from "@/lib/progress/lesson-key";
import { LessonStatusMark, ProgressBar } from "@/components/progress/progress-indicators";

export const metadata: Metadata = {
  title: "Temario",
  description: "Todos los módulos y lecciones de Hydra.",
};

export default function CurriculumPage() {
  return (
    <section className="max-w-4xl">
      <p className="label text-muted">
        {curriculum.length} módulos · {lessonSequence.length} lecciones · ~{Math.round(totalMinutes / 60)} h de lectura
      </p>
      <h1 className="display mt-3 text-[clamp(2.4rem,6vw,4.2rem)] text-ink">Temario</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">
        Ordenado de lo conceptual a lo operativo: primero cómo funciona Next.js por dentro, después cómo se construye una
        app real (datos, seguridad, UX) y al final cómo se prueba, despliega y escala. Cada lección se sostiene sola.
      </p>

      <ol className="mt-12 space-y-12">
        {curriculum.map((mod, index) => (
          <li key={mod.slug} className="grid gap-4 border-t border-rule-strong pt-5 md:grid-cols-[14rem_1fr]">
            <div>
              <p className="font-mono text-sm text-muted">{String(index + 1).padStart(2, "0")}</p>
              <Link href={`/modulos/${mod.slug}`} className="display-wide mt-1 block text-xl leading-tight text-ink hover:underline">
                {mod.title}
              </Link>
              <div className="mt-3 max-w-40">
                <ProgressBar label={`Progreso en ${mod.title}`} lessonKeys={mod.lessons.map((l) => toLessonKey(mod.slug, l.slug))} />
              </div>
            </div>
            <div>
              <p className="text-ink-soft">{mod.tagline}</p>
              <ul className="mt-4 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                {mod.lessons.map((lesson) => (
                  <li key={lesson.slug} className="flex items-start gap-2">
                    <span className="mt-[0.3rem]">
                      <LessonStatusMark lessonKey={toLessonKey(mod.slug, lesson.slug)} />
                    </span>
                    <Link href={lessonHref(mod.slug, lesson.slug)} className="text-[0.95rem] text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">
                      {lesson.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
