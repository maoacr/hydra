"use client";

import Link from "next/link";
import { useEffect } from "react";
import { lessonHref, lessonSequence } from "@/content/curriculum";
import { toLessonKey } from "@/lib/progress/lesson-key";
import { countCompleted, lessonStatus } from "@/lib/progress/progress-selectors";
import { progress, useIsHydrated, useProgress } from "@/lib/progress/use-progress";

/**
 * Pequeñas islas cliente que leen el progreso. Cada una se renderiza en el
 * servidor con el estado vacío (mismo tamaño, sin contenido) y se completa
 * al hidratar, de modo que el layout no salta.
 */

const ALL_LESSON_KEYS = lessonSequence.map(({ module, lesson }) => toLessonKey(module.slug, lesson.slug));

/** Marca de estado de una lección en listas: ✓ completada, • visitada. */
export function LessonStatusMark({ lessonKey }: { lessonKey: string }) {
  const status = lessonStatus(useProgress(), lessonKey);
  const label = { pending: "Pendiente", visited: "Empezada", completed: "Completada" }[status];

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={[
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[0.6rem] leading-none",
        status === "completed" && "bg-client text-paper",
        status === "visited" && "border border-client",
        status === "pending" && "border border-rule-strong",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {status === "completed" ? "✓" : status === "visited" ? <span className="h-1.5 w-1.5 rounded-full bg-client" /> : null}
    </span>
  );
}

/** "2/4" de un módulo. */
export function ModuleProgressCount({ lessonKeys }: { lessonKeys: string[] }) {
  const done = countCompleted(useProgress(), lessonKeys);
  const isHydrated = useIsHydrated();
  return (
    <span className="ml-auto font-mono text-[0.68rem] font-normal tabular-nums text-muted">
      {isHydrated ? `${done}/${lessonKeys.length}` : `–/${lessonKeys.length}`}
    </span>
  );
}

/** Barra de progreso de un conjunto de lecciones. */
export function ProgressBar({ lessonKeys, label }: { lessonKeys: string[]; label: string }) {
  const done = countCompleted(useProgress(), lessonKeys);
  const ratio = lessonKeys.length ? done / lessonKeys.length : 0;
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={lessonKeys.length}
      aria-valuenow={done}
      className="block h-1 w-full overflow-hidden rounded-full bg-ink/10"
    >
      <span className="block h-full rounded-full bg-client transition-[width] duration-500" style={{ width: `${ratio * 100}%` }} />
    </span>
  );
}

/** Indicador de la cabecera: progreso global con enlace al panel. */
export function HeaderProgress() {
  const done = countCompleted(useProgress(), ALL_LESSON_KEYS);
  const isHydrated = useIsHydrated();
  const total = ALL_LESSON_KEYS.length;
  const ratio = total ? done / total : 0;

  return (
    <Link
      href="/progreso"
      className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-ink-soft hover:bg-ink/5 hover:text-ink sm:px-3"
      aria-label={isHydrated ? `Tu progreso: ${done} de ${total} lecciones` : "Tu progreso"}
    >
      <ProgressRing ratio={isHydrated ? ratio : 0} />
      <span className="hidden font-mono text-xs tabular-nums sm:inline">{isHydrated ? `${done}/${total}` : `–/${total}`}</span>
    </Link>
  );
}

function ProgressRing({ ratio }: { ratio: number }) {
  const radius = 7;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden className="-rotate-90">
      <circle cx="9" cy="9" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
      <circle
        cx="9"
        cy="9"
        r={radius}
        fill="none"
        stroke="var(--origin-client)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - ratio)}
        className="transition-[stroke-dashoffset] duration-500"
      />
    </svg>
  );
}

/**
 * Botón principal del inicio: "Empezar" la primera vez, "Continuar: …"
 * cuando ya hay una lección en curso. El shell trae la versión "Empezar".
 */
export function ResumeButton() {
  const state = useProgress();
  const last = state.lastLesson ? lessonSequence.find(({ module, lesson }) => toLessonKey(module.slug, lesson.slug) === state.lastLesson?.key) : undefined;
  const first = lessonSequence[0];
  const target = last ?? first;

  return (
    <Link
      href={lessonHref(target.module.slug, target.lesson.slug)}
      className="rounded-lg bg-ink px-5 py-3 text-paper transition-opacity hover:opacity-90"
    >
      {last ? (
        <>
          <span className="block text-[0.7rem] uppercase tracking-wider opacity-70">Continuar donde lo dejaste</span>
          {last.lesson.title}
        </>
      ) : (
        "Empezar por el principio"
      )}
    </Link>
  );
}

/** Registra la visita a un laboratorio. No renderiza nada. */
export function LabVisitTracker({ slug }: { slug: string }) {
  useEffect(() => {
    progress.visitLab(slug);
  }, [slug]);
  return null;
}

/** Marca "visitado" en las tarjetas de laboratorios. */
export function LabVisitedMark({ slug }: { slug: string }) {
  const visited = Boolean(useProgress().labs[slug]);
  if (!visited) return null;
  return <span className="label rounded-full border border-client/60 px-2 py-0.5 text-client">Visitado</span>;
}
