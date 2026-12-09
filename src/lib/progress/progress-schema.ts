/**
 * Modelo del progreso del estudiante.
 *
 * Vive únicamente en el navegador (localStorage): no hay cuentas ni servidor.
 * El esquema está versionado para poder migrarlo sin perder el progreso de
 * quien ya estudió con una versión anterior del sitio.
 */

export const PROGRESS_VERSION = 1;
export const PROGRESS_STORAGE_KEY = "hydra:progress:v1";

/** "modulo/leccion", p. ej. "renderizado/ppr". */
export type LessonKey = string;

export interface LessonRecord {
  /** Primera vez que se abrió la lección. */
  visitedAt: string;
  /** Última vez que se abrió. */
  lastVisitedAt: string;
  /** Presente si se completó (al llegar al final o al marcarla a mano). */
  completedAt?: string;
}

export interface QuizRecord {
  /** Opción elegida por pregunta; null si aún no se respondió. */
  answers: (number | null)[];
  /** Acierto por pregunta; null si aún no se respondió. */
  correct: (boolean | null)[];
  updatedAt: string;
}

export interface LabRecord {
  visitedAt: string;
}

export interface ProgressState {
  version: typeof PROGRESS_VERSION;
  lessons: Record<LessonKey, LessonRecord>;
  quizzes: Record<LessonKey, QuizRecord>;
  labs: Record<string, LabRecord>;
  lastLesson?: { key: LessonKey; at: string };
}

/** Estado vacío. Congelado para usarlo como snapshot estable del servidor. */
export const EMPTY_PROGRESS: ProgressState = Object.freeze({
  version: PROGRESS_VERSION,
  lessons: Object.freeze({}) as Record<LessonKey, LessonRecord>,
  quizzes: Object.freeze({}) as Record<LessonKey, QuizRecord>,
  labs: Object.freeze({}) as Record<string, LabRecord>,
});

// ---------------------------------------------------------------------------
// Validación de lo que viene de localStorage o de un archivo importado.
// Todo dato externo se trata como no confiable: si no encaja, se descarta.
// ---------------------------------------------------------------------------

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isIsoString = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value));

function parseLesson(value: unknown): LessonRecord | null {
  if (!isRecord(value) || !isIsoString(value.visitedAt)) return null;
  return {
    visitedAt: value.visitedAt,
    lastVisitedAt: isIsoString(value.lastVisitedAt) ? value.lastVisitedAt : value.visitedAt,
    ...(isIsoString(value.completedAt) ? { completedAt: value.completedAt } : {}),
  };
}

function parseQuiz(value: unknown): QuizRecord | null {
  if (!isRecord(value) || !Array.isArray(value.answers) || !Array.isArray(value.correct)) return null;
  if (value.answers.length !== value.correct.length) return null;
  const answers = value.answers.map((a) => (Number.isInteger(a) ? (a as number) : null));
  const correct = value.correct.map((c) => (typeof c === "boolean" ? c : null));
  return { answers, correct, updatedAt: isIsoString(value.updatedAt) ? value.updatedAt : new Date(0).toISOString() };
}

function parseLab(value: unknown): LabRecord | null {
  return isRecord(value) && isIsoString(value.visitedAt) ? { visitedAt: value.visitedAt } : null;
}

function parseMap<T>(value: unknown, parseItem: (item: unknown) => T | null): Record<string, T> {
  if (!isRecord(value)) return {};
  const result: Record<string, T> = {};
  for (const [key, item] of Object.entries(value)) {
    const parsed = parseItem(item);
    if (parsed) result[key] = parsed;
  }
  return result;
}

/** Convierte cualquier valor desconocido en un ProgressState válido (o null). */
export function parseProgress(value: unknown): ProgressState | null {
  if (!isRecord(value) || value.version !== PROGRESS_VERSION) return null;
  const lastLesson =
    isRecord(value.lastLesson) && typeof value.lastLesson.key === "string" && isIsoString(value.lastLesson.at)
      ? { key: value.lastLesson.key, at: value.lastLesson.at }
      : undefined;

  return {
    version: PROGRESS_VERSION,
    lessons: parseMap(value.lessons, parseLesson),
    quizzes: parseMap(value.quizzes, parseQuiz),
    labs: parseMap(value.labs, parseLab),
    ...(lastLesson ? { lastLesson } : {}),
  };
}
