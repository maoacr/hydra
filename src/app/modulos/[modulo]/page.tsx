import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { curriculum, findModule, lessonHref } from "@/content/curriculum";
import { OriginBadge } from "@/components/origin-badge";
import { LessonStatusMark } from "@/components/progress/progress-indicators";
import { toLessonKey } from "@/lib/progress/lesson-key";

export function generateStaticParams() {
  return curriculum.map((mod) => ({ modulo: mod.slug }));
}

export async function generateMetadata({ params }: PageProps<"/modulos/[modulo]">): Promise<Metadata> {
  const { modulo } = await params;
  const mod = findModule(modulo);
  return mod ? { title: mod.title, description: mod.tagline } : {};
}

export default function ModulePage({ params }: PageProps<"/modulos/[modulo]">) {
  return (
    <Suspense fallback={<div className="skeleton h-64 w-full max-w-3xl" />}>
      <ModuleOverview params={params} />
    </Suspense>
  );
}

async function ModuleOverview({ params }: Pick<PageProps<"/modulos/[modulo]">, "params">) {
  const { modulo } = await params;
  const mod = findModule(modulo);
  if (!mod) notFound();
  const index = curriculum.indexOf(mod);

  return (
    <section className="max-w-3xl">
      <p className="label text-muted">Módulo {String(index + 1).padStart(2, "0")}</p>
      <h1 className="display mt-3 text-[clamp(2.2rem,5vw,3.6rem)] text-ink">{mod.title}</h1>
      <p className="mt-4 text-lg text-ink-soft">{mod.tagline}</p>

      <ol className="mt-10 divide-y divide-rule border-y border-rule-strong">
        {mod.lessons.map((lesson, i) => (
          <li key={lesson.slug}>
            <Link href={lessonHref(mod.slug, lesson.slug)} className="group grid gap-1 py-5 sm:grid-cols-[4rem_1fr_auto] sm:gap-4">
              <span className="flex items-center gap-2 font-mono text-sm text-muted">
                {String(i + 1).padStart(2, "0")}
                <LessonStatusMark lessonKey={toLessonKey(mod.slug, lesson.slug)} />
              </span>
              <span>
                <span className="block text-lg font-semibold text-ink group-hover:underline">{lesson.title}</span>
                <span className="mt-1 block text-[0.95rem] text-ink-soft">{lesson.summary}</span>
                {lesson.origins ? (
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    {lesson.origins.map((origin) => (
                      <OriginBadge key={origin} origin={origin} />
                    ))}
                  </span>
                ) : null}
              </span>
              <span className="label text-muted">{lesson.minutes} min</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
