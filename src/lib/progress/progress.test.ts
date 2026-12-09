import { describe, expect, it } from "vitest";
import { answerQuiz, resetQuiz, setLessonCompleted, visitLab, visitLesson } from "./progress-actions";
import { EMPTY_PROGRESS, PROGRESS_STORAGE_KEY, parseProgress } from "./progress-schema";
import { countCompleted, lessonStatus, quizScore } from "./progress-selectors";
import { createProgressStore, type KeyValueStorage } from "./progress-store";

const T1 = "2026-12-09T10:00:00.000Z";
const T2 = "2026-12-09T11:00:00.000Z";

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => void (data[k] = v),
    removeItem: (k) => void delete data[k],
  };
}

describe("acciones de progreso", () => {
  it("registra la visita y la última lección sin perder la primera fecha", () => {
    const first = visitLesson(EMPTY_PROGRESS, "renderizado/ppr", T1);
    const second = visitLesson(first, "renderizado/ppr", T2);
    expect(second.lessons["renderizado/ppr"]).toEqual({ visitedAt: T1, lastVisitedAt: T2 });
    expect(second.lastLesson).toEqual({ key: "renderizado/ppr", at: T2 });
  });

  it("completa y descompleta una lección; no cambia la referencia si no hay cambios", () => {
    const done = setLessonCompleted(EMPTY_PROGRESS, "a/b", true, T1);
    expect(lessonStatus(done, "a/b")).toBe("completed");
    expect(setLessonCompleted(done, "a/b", true, T2)).toBe(done);
    expect(lessonStatus(setLessonCompleted(done, "a/b", false, T2), "a/b")).toBe("visited");
  });

  it("cada pregunta del quiz se responde una sola vez", () => {
    const answered = answerQuiz(EMPTY_PROGRESS, { key: "k", questionIndex: 1, option: 2, isCorrect: true, totalQuestions: 3 }, T1);
    const again = answerQuiz(answered, { key: "k", questionIndex: 1, option: 0, isCorrect: false, totalQuestions: 3 }, T2);
    expect(again).toBe(answered);
    expect(quizScore(answered, "k")).toEqual({ answered: 1, correct: 1, total: 3 });
    expect(quizScore(resetQuiz(answered, "k"), "k")).toBeNull();
  });

  it("reinicia el quiz si cambió el número de preguntas", () => {
    const old = answerQuiz(EMPTY_PROGRESS, { key: "k", questionIndex: 0, option: 1, isCorrect: true, totalQuestions: 2 }, T1);
    const next = answerQuiz(old, { key: "k", questionIndex: 2, option: 0, isCorrect: false, totalQuestions: 4 }, T2);
    expect(next.quizzes.k.answers).toEqual([null, null, 0, null]);
  });

  it("cuenta lecciones completadas de un conjunto", () => {
    const state = setLessonCompleted(visitLesson(EMPTY_PROGRESS, "x/1", T1), "x/2", true, T1);
    expect(countCompleted(state, ["x/1", "x/2", "x/3"])).toBe(1);
    expect(visitLab(state, "ppr", T1).labs.ppr).toEqual({ visitedAt: T1 });
  });
});

describe("validación de datos externos", () => {
  it("descarta versiones desconocidas y entradas malformadas", () => {
    expect(parseProgress({ version: 99 })).toBeNull();
    const parsed = parseProgress({
      version: 1,
      lessons: { ok: { visitedAt: T1 }, roto: { visitedAt: "ayer" } },
      quizzes: { q: { answers: [1], correct: [true, false] } },
      labs: "no-es-un-objeto",
    });
    expect(Object.keys(parsed!.lessons)).toEqual(["ok"]);
    expect(parsed!.quizzes).toEqual({});
    expect(parsed!.labs).toEqual({});
  });
});

describe("store", () => {
  it("persiste en el almacenamiento y devuelve snapshots estables", () => {
    const storage = memoryStorage();
    const store = createProgressStore({ getStorage: () => storage });
    const before = store.getSnapshot();
    expect(store.getSnapshot()).toBe(before);

    let notified = 0;
    store.subscribe(() => notified++);
    store.update((s) => visitLab(s, "csr", T1));
    expect(notified).toBe(1);
    expect(JSON.parse(storage.data[PROGRESS_STORAGE_KEY]).labs.csr.visitedAt).toBe(T1);

    store.update((s) => visitLab(s, "csr", T2)); // sin cambios
    expect(notified).toBe(1);
  });

  it("sobrevive a JSON corrupto y a un almacenamiento que lanza errores", () => {
    const corrupt = createProgressStore({ getStorage: () => memoryStorage({ [PROGRESS_STORAGE_KEY]: "{no json" }) });
    expect(corrupt.getSnapshot()).toBe(EMPTY_PROGRESS);

    const failing = createProgressStore({
      getStorage: () => ({
        getItem: () => {
          throw new Error("SecurityError");
        },
        setItem: () => {
          throw new Error("QuotaExceeded");
        },
        removeItem: () => {},
      }),
    });
    failing.update((s) => visitLab(s, "ssr", T1));
    expect(failing.getSnapshot().labs.ssr).toBeDefined(); // sigue en memoria
  });
});
