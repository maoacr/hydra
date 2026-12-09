import type { LessonKey, ProgressState } from "./progress-schema";

/**
 * Transiciones de estado puras: (estado, datos, ahora) → nuevo estado.
 * No tocan localStorage ni React, así que se testean con objetos planos.
 * Devuelven la MISMA referencia cuando no hay cambios, para no notificar
 * a los suscriptores ni escribir en disco sin necesidad.
 */

export function visitLesson(state: ProgressState, key: LessonKey, now: string): ProgressState {
  const current = state.lessons[key];
  return {
    ...state,
    lessons: {
      ...state.lessons,
      [key]: current ? { ...current, lastVisitedAt: now } : { visitedAt: now, lastVisitedAt: now },
    },
    lastLesson: { key, at: now },
  };
}

export function setLessonCompleted(state: ProgressState, key: LessonKey, completed: boolean, now: string): ProgressState {
  const current = state.lessons[key];
  const isCompleted = Boolean(current?.completedAt);
  if (isCompleted === completed) return state;

  const base = current ?? { visitedAt: now, lastVisitedAt: now };
  const next = completed ? { ...base, completedAt: now } : { visitedAt: base.visitedAt, lastVisitedAt: base.lastVisitedAt };
  return { ...state, lessons: { ...state.lessons, [key]: next } };
}

export interface QuizAnswerInput {
  key: LessonKey;
  questionIndex: number;
  option: number;
  isCorrect: boolean;
  totalQuestions: number;
}

export function answerQuiz(state: ProgressState, input: QuizAnswerInput, now: string): ProgressState {
  const { key, questionIndex, option, isCorrect, totalQuestions } = input;
  const existing = state.quizzes[key];
  // Si el número de preguntas cambió (se editó la lección), se empieza de cero.
  const fresh = !existing || existing.answers.length !== totalQuestions;
  const answers = fresh ? Array<number | null>(totalQuestions).fill(null) : [...existing.answers];
  const correct = fresh ? Array<boolean | null>(totalQuestions).fill(null) : [...existing.correct];

  if (answers[questionIndex] !== null) return state; // cada pregunta se responde una vez
  answers[questionIndex] = option;
  correct[questionIndex] = isCorrect;

  return { ...state, quizzes: { ...state.quizzes, [key]: { answers, correct, updatedAt: now } } };
}

export function resetQuiz(state: ProgressState, key: LessonKey): ProgressState {
  if (!state.quizzes[key]) return state;
  const quizzes = { ...state.quizzes };
  delete quizzes[key];
  return { ...state, quizzes };
}

export function visitLab(state: ProgressState, slug: string, now: string): ProgressState {
  if (state.labs[slug]) return state;
  return { ...state, labs: { ...state.labs, [slug]: { visitedAt: now } } };
}
