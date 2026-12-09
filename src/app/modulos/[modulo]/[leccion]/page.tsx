import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  DOCS_BASE_URL,
  adjacentLessons,
  findLesson,
  lessonHref,
  lessonSequence,
  type LessonRef,
} from "@/content/curriculum";
import { loadLesson } from "@/content/lesson-loaders";
import { OriginBadge } from "@/components/origin-badge";
import { LessonCompletionToggle, LessonEndSentinel, LessonProgressProvider } from "@/components/progress/lesson-context";
import { toLessonKey } from "@/lib/progress/lesson-key";

/**
 * Página de lección.
 *
 * Esta ruta es, en sí misma, un ejemplo de SSG bajo Cache Components:
 * generateStaticParams lista todas las lecciones, así que cada una se
 * prerenderiza por completo en `next build`. El `await params` vive dentro
 * de <Suspense> para que una URL desconocida reciba el App Shell y luego
 * notFound(), en lugar de bloquear la respuesta.
 */
export function generateStaticParams() {
  return lessonSequence.map(({ module, lesson }) => ({ modulo: module.slug, leccion: lesson.slug }));
}

export async function generateMetadata({ params }: PageProps<"/modulos/[modulo]/[leccion]">): Promise<Metadata> {
  const { modulo, leccion } = await params;
  const ref = findLesson(modulo, leccion);
  if (!ref) return {};
  return { title: ref.lesson.title, description: ref.lesson.summary };
}

export default function LessonPage({ params }: PageProps<"/modulos/[modulo]/[leccion]">) {
  return (
    <Suspense fallback={<LessonSkeleton />}>
      <Lesson params={params} />
    </Suspense>
  );
}

async function Lesson({ params }: Pick<PageProps<"/modulos/[modulo]/[leccion]">, "params">) {
  const { modulo, leccion } = await params;
  const ref = findLesson(modulo, leccion);
  if (!ref) notFound();

  const Content = await loadLesson(modulo, leccion);
  if (!Content) notFound();
  const lessonKey = toLessonKey(modulo, leccion);

  return (
    <article className="mx-auto max-w-[46rem] pb-10">
      <LessonHeader lessonRef={ref} />
      {/* El provider es cliente, pero el MDX sigue renderizándose en el servidor (children). */}
      <LessonProgressProvider lessonKey={lessonKey}>
        <div className="lesson mt-10">
          <Content />
        </div>
      </LessonProgressProvider>
      <LessonEndSentinel lessonKey={lessonKey} />
      <div className="mt-10">
        <LessonCompletionToggle lessonKey={lessonKey} />
      </div>
      <OfficialSources lessonRef={ref} />
      <LessonPager moduleSlug={modulo} lessonSlug={leccion} />
    </article>
  );
}

function LessonHeader({ lessonRef }: { lessonRef: LessonRef }) {
  const { module: mod, lesson, moduleIndex } = lessonRef;
  return (
    <header className="border-b border-rule-strong pb-6">
      <p className="label text-muted">
        <Link href={`/modulos/${mod.slug}`} className="hover:text-ink">
          Módulo {String(moduleIndex + 1).padStart(2, "0")} · {mod.title}
        </Link>
      </p>
      <h1 className="display mt-4 text-[clamp(2rem,4.6vw,3.3rem)] text-ink">{lesson.title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-ink-soft">{lesson.summary}</p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="label mr-2 text-muted">{lesson.minutes} min de lectura</span>
        {lesson.origins?.map((origin) => <OriginBadge key={origin} origin={origin} />)}
      </div>
    </header>
  );
}

function OfficialSources({ lessonRef }: { lessonRef: LessonRef }) {
  return (
    <section className="mt-6 rounded-xl border border-rule p-5">
      <h2 className="label text-ink">Documentación oficial de esta lección</h2>
      <ul className="mt-3 grid gap-1.5 text-[0.95rem] sm:grid-cols-2">
        {lessonRef.lesson.docs.map((doc) => (
          <li key={doc.path}>
            <a
              href={`${DOCS_BASE_URL}${doc.path}`}
              target="_blank"
              rel="noreferrer"
              className="text-build underline decoration-1 underline-offset-[3px] hover:decoration-2"
            >
              {doc.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LessonPager({ moduleSlug, lessonSlug }: { moduleSlug: string; lessonSlug: string }) {
  const { previous, next } = adjacentLessons(moduleSlug, lessonSlug);
  return (
    <nav aria-label="Lecciones" className="mt-10 grid gap-3 sm:grid-cols-2">
      {previous ? (
        <PagerLink direction="Anterior" target={previous} />
      ) : (
        <span />
      )}
      {next ? <PagerLink direction="Siguiente" target={next} alignEnd /> : null}
    </nav>
  );
}

function PagerLink({ direction, target, alignEnd }: { direction: string; target: LessonRef; alignEnd?: boolean }) {
  return (
    <Link
      href={lessonHref(target.module.slug, target.lesson.slug)}
      className={`group rounded-xl border border-rule bg-surface p-4 transition-colors hover:border-ink ${alignEnd ? "sm:text-right" : ""}`}
    >
      <span className="label text-muted">
        {direction === "Anterior" ? "← " : ""}
        {direction}
        {direction === "Siguiente" ? " →" : ""}
      </span>
      <span className="mt-1 block font-semibold text-ink">{target.lesson.title}</span>
      <span className="block text-sm text-muted">{target.module.title}</span>
    </Link>
  );
}

function LessonSkeleton() {
  return (
    <div className="mx-auto max-w-[46rem] space-y-4" aria-busy="true" aria-label="Cargando lección">
      <div className="skeleton h-4 w-48" />
      <div className="skeleton h-14 w-4/5" />
      <div className="skeleton h-5 w-full" />
      <div className="skeleton h-5 w-11/12" />
      <div className="skeleton mt-10 h-64 w-full" />
    </div>
  );
}
