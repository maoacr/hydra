"use client";

import { useSyncExternalStore } from "react";
import { progressStore } from "./progress-store";
import * as actions from "./progress-actions";
import { PROGRESS_VERSION, parseProgress, type LessonKey, type ProgressState } from "./progress-schema";

/**
 * Hooks y comandos de progreso para Client Components.
 *
 * Durante el SSR y la hidratación, useSyncExternalStore usa el snapshot del
 * servidor (progreso vacío), así que el HTML coincide siempre. Justo después
 * de hidratar se lee localStorage y la UI se actualiza: sin mismatch y sin
 * setState dentro de efectos.
 */
export function useProgress(): ProgressState {
  return useSyncExternalStore(progressStore.subscribe, progressStore.getSnapshot, progressStore.getServerSnapshot);
}

const noopSubscribe = () => () => {};

/** true solo en el cliente, tras hidratar. Útil para no mostrar "0 %" antes de leer. */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

const now = () => new Date().toISOString();

/** Comandos: la única puerta de escritura al progreso. */
export const progress = {
  visitLesson: (key: LessonKey) => progressStore.update((s) => actions.visitLesson(s, key, now())),
  setLessonCompleted: (key: LessonKey, completed: boolean) =>
    progressStore.update((s) => actions.setLessonCompleted(s, key, completed, now())),
  answerQuiz: (input: actions.QuizAnswerInput) => progressStore.update((s) => actions.answerQuiz(s, input, now())),
  resetQuiz: (key: LessonKey) => progressStore.update((s) => actions.resetQuiz(s, key)),
  visitLab: (slug: string) => progressStore.update((s) => actions.visitLab(s, slug, now())),
  clear: () => progressStore.clear(),

  /** Serializa el progreso para moverlo a otro navegador. */
  exportJSON: (): string => JSON.stringify(progressStore.getSnapshot(), null, 2),

  /** Importa un archivo exportado. Devuelve false si no es válido. */
  importJSON: (text: string): boolean => {
    try {
      const parsed = parseProgress(JSON.parse(text));
      if (!parsed || parsed.version !== PROGRESS_VERSION) return false;
      progressStore.replace(parsed);
      return true;
    } catch {
      return false;
    }
  },
};
