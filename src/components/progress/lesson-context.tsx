"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import type { LessonKey } from "@/lib/progress/progress-schema";
import { progress, useProgress } from "@/lib/progress/use-progress";

const LessonKeyContext = createContext<LessonKey | null>(null);

/** Lección actual para los componentes del MDX (p. ej. el Quiz) sin prop drilling. */
export function useLessonKey(): LessonKey | null {
  return useContext(LessonKeyContext);
}

/**
 * Envuelve el contenido de una lección (renderizado en el servidor) y:
 *  1. Registra la visita y la marca como "última lección" al montar.
 *  2. Marca la lección como completada cuando el lector llega al final.
 *
 * El contenido llega como children, así que sigue siendo Server Component:
 * este provider solo añade el contexto y un pequeño efecto.
 */
export function LessonProgressProvider({ lessonKey, children }: { lessonKey: LessonKey; children: React.ReactNode }) {
  useEffect(() => {
    progress.visitLesson(lessonKey);
  }, [lessonKey]);

  return <LessonKeyContext.Provider value={lessonKey}>{children}</LessonKeyContext.Provider>;
}

/**
 * Marcador invisible al final del artículo. Cuando entra en pantalla, la
 * lección se da por leída. Se desconecta en cuanto cumple su función.
 */
export function LessonEndSentinel({ lessonKey }: { lessonKey: LessonKey }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          progress.setLessonCompleted(lessonKey, true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [lessonKey]);

  return <div ref={ref} aria-hidden className="h-px" />;
}

/** Interruptor manual: completar o devolver a pendiente. */
export function LessonCompletionToggle({ lessonKey }: { lessonKey: LessonKey }) {
  const state = useProgress();
  const completedAt = state.lessons[lessonKey]?.completedAt;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-surface p-4">
      <p className="text-sm text-ink-soft">
        {completedAt ? (
          <>
            <span className="mr-2 text-client">✓</span>
            Lección completada el {completedAt.slice(0, 10)}. Tu progreso se guarda en este navegador.
          </>
        ) : (
          "Al llegar al final, la lección se marca como completada automáticamente."
        )}
      </p>
      <button
        type="button"
        onClick={() => progress.setLessonCompleted(lessonKey, !completedAt)}
        className="rounded-md border border-rule-strong px-3 py-1.5 text-sm text-ink hover:border-ink"
      >
        {completedAt ? "Marcar como pendiente" : "Marcar como completada"}
      </button>
    </div>
  );
}
