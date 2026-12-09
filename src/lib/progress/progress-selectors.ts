import type { LessonKey, ProgressState } from "./progress-schema";

/** Consultas puras sobre el progreso. */

export type LessonStatus = "pending" | "visited" | "completed";

export function lessonStatus(state: ProgressState, key: LessonKey): LessonStatus {
  const record = state.lessons[key];
  if (!record) return "pending";
  return record.completedAt ? "completed" : "visited";
}

export function countCompleted(state: ProgressState, keys: LessonKey[]): number {
  return keys.reduce((total, key) => total + (state.lessons[key]?.completedAt ? 1 : 0), 0);
}

export interface QuizScore {
  answered: number;
  correct: number;
  total: number;
}

export function quizScore(state: ProgressState, key: LessonKey): QuizScore | null {
  const quiz = state.quizzes[key];
  if (!quiz) return null;
  return {
    total: quiz.answers.length,
    answered: quiz.answers.filter((a) => a !== null).length,
    correct: quiz.correct.filter((c) => c === true).length,
  };
}

export function hasAnyProgress(state: ProgressState): boolean {
  return (
    Object.keys(state.lessons).length > 0 || Object.keys(state.quizzes).length > 0 || Object.keys(state.labs).length > 0
  );
}
