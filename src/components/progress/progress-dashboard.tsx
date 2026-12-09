"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { curriculum, lessonHref, lessonSequence } from "@/content/curriculum";
import { labs } from "@/content/labs";
import { toLessonKey } from "@/lib/progress/lesson-key";
import { countCompleted, hasAnyProgress, lessonStatus, quizScore } from "@/lib/progress/progress-selectors";
import { progress, useIsHydrated, useProgress } from "@/lib/progress/use-progress";
import { LessonStatusMark, ProgressBar } from "@/components/progress/progress-indicators";

const ALL_KEYS = lessonSequence.map(({ module, lesson }) => toLessonKey(module.slug, lesson.slug));

/**
 * Panel de progreso: resumen, detalle por módulo, laboratorios y gestión
 * de los datos (exportar, importar, borrar). Todo ocurre en el navegador.
 */
export function ProgressDashboard() {
  const state = useProgress();
  const isHydrated = useIsHydrated();
  const done = countCompleted(state, ALL_KEYS);
  const started = ALL_KEYS.filter((key) => lessonStatus(state, key) !== "pending").length;
  const labsVisited = labs.filter((lab) => state.labs[lab.slug]).length;
  const quizTotals = ALL_KEYS.reduce(
    (acc, key) => {
      const score = quizScore(state, key);
      return score ? { correct: acc.correct + score.correct, answered: acc.answered + score.answered } : acc;
    },
    { correct: 0, answered: 0 },
  );

  if (!isHydrated) {
    return <div className="skeleton h-72 w-full" aria-busy="true" aria-label="Leyendo tu progreso" />;
  }

  return (
    <div className="space-y-12">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-rule bg-rule md:grid-cols-4">
        <Stat label="Lecciones completadas" value={`${done}/${ALL_KEYS.length}`} />
        <Stat label="Lecciones empezadas" value={String(started)} />
        <Stat
          label="Aciertos en quizzes"
          value={quizTotals.answered ? `${Math.round((quizTotals.correct / quizTotals.answered) * 100)} %` : "—"}
          hint={quizTotals.answered ? `${quizTotals.correct} de ${quizTotals.answered} ${quizTotals.answered === 1 ? "respuesta" : "respuestas"}` : "Aún sin respuestas"}
        />
        <Stat label="Laboratorios visitados" value={`${labsVisited}/${labs.length}`} />
      </dl>

      <section aria-labelledby="por-modulo">
        <h2 id="por-modulo" className="display-wide text-2xl text-ink">
          Por módulo
        </h2>
        <ol className="mt-4 space-y-6">
          {curriculum.map((mod, index) => {
            const keys = mod.lessons.map((l) => toLessonKey(mod.slug, l.slug));
            return (
              <li key={mod.slug} className="rounded-xl border border-rule bg-surface p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <Link href={`/modulos/${mod.slug}`} className="font-semibold text-ink hover:underline">
                    <span className="mr-2 font-mono text-sm font-normal text-muted">{String(index + 1).padStart(2, "0")}</span>
                    {mod.title}
                  </Link>
                  <span className="font-mono text-sm tabular-nums text-muted">
                    {countCompleted(state, keys)}/{keys.length}
                  </span>
                </div>
                <div className="mt-3">
                  <ProgressBar label={`Progreso en ${mod.title}`} lessonKeys={keys} />
                </div>
                <ul className="mt-4 divide-y divide-rule">
                  {mod.lessons.map((lesson) => {
                    const key = toLessonKey(mod.slug, lesson.slug);
                    const score = quizScore(state, key);
                    return (
                      <li key={key} className="flex items-center gap-3 py-2 text-[0.95rem]">
                        <LessonStatusMark lessonKey={key} />
                        <Link href={lessonHref(mod.slug, lesson.slug)} className="flex-1 text-ink-soft hover:text-ink">
                          {lesson.title}
                        </Link>
                        {score ? (
                          <span className="font-mono text-xs tabular-nums text-muted" title="Aciertos en el quiz">
                            quiz {score.correct}/{score.total}
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="labs-visitados">
        <h2 id="labs-visitados" className="display-wide text-2xl text-ink">
          Laboratorios
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {labs.map((lab) => {
            const visited = state.labs[lab.slug];
            return (
              <li key={lab.slug}>
                <Link
                  href={`/lab/${lab.slug}`}
                  className={`flex h-full flex-col gap-1 rounded-lg border p-3 text-sm transition-colors hover:border-ink ${visited ? "border-client/60 text-ink" : "border-rule text-muted"}`}
                >
                  <span className="font-semibold">{lab.title}</span>
                  <span className="label">{visited ? `Visitado ${visited.visitedAt.slice(0, 10)}` : "Sin visitar"}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <DataManagement hasProgress={hasAnyProgress(state)} />
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="bg-surface p-5">
      <dt className="label text-muted">{label}</dt>
      <dd className="mt-2 font-mono text-3xl tabular-nums text-ink">{value}</dd>
      {hint ? <dd className="mt-1 text-xs text-muted">{hint}</dd> : null}
    </div>
  );
}

type Notice = { tone: "ok" | "error"; text: string } | null;

/** Exportar, importar y borrar. Sin cuentas: el archivo JSON es tu copia de seguridad. */
function DataManagement({ hasProgress }: { hasProgress: boolean }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const exportProgress = () => {
    const blob = new Blob([progress.exportJSON()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hydra-progreso-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice({ tone: "ok", text: "Progreso exportado. Guarda el archivo para importarlo en otro navegador." });
  };

  const importProgress = async (file: File | undefined) => {
    if (!file) return;
    const imported = progress.importJSON(await file.text());
    setNotice(
      imported
        ? { tone: "ok", text: "Progreso importado." }
        : { tone: "error", text: "El archivo no es un progreso de Hydra válido. No se cambió nada." },
    );
    if (fileInput.current) fileInput.current.value = "";
  };

  const deleteProgress = () => {
    progress.clear();
    setConfirmingDelete(false);
    setNotice({ tone: "ok", text: "Progreso borrado." });
  };

  return (
    <section aria-labelledby="tus-datos" className="rounded-2xl border border-rule p-6">
      <h2 id="tus-datos" className="display-wide text-2xl text-ink">
        Tus datos
      </h2>
      <p className="mt-2 max-w-2xl text-ink-soft">
        El progreso se guarda automáticamente en este navegador (<code className="font-mono text-ink">localStorage</code>). No hay
        cuentas ni servidor: nadie más lo ve. Si cambias de navegador o de equipo, expórtalo aquí e impórtalo allí.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={exportProgress} className="rounded-md bg-ink px-4 py-2 text-sm text-paper hover:opacity-90">
          Exportar progreso
        </button>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="rounded-md border border-rule-strong px-4 py-2 text-sm text-ink hover:border-ink"
        >
          Importar progreso
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Archivo de progreso"
          onChange={(e) => importProgress(e.target.files?.[0])}
        />

        {hasProgress ? (
          confirmingDelete ? (
            <span className="flex flex-wrap items-center gap-2 rounded-md border border-request/60 px-3 py-1.5 text-sm text-ink">
              Se borrarán lecciones, quizzes y laboratorios. No se puede deshacer.
              <button type="button" onClick={deleteProgress} className="rounded bg-request px-2.5 py-1 text-paper">
                Borrar progreso
              </button>
              <button type="button" onClick={() => setConfirmingDelete(false)} className="px-2 py-1 text-muted hover:text-ink">
                Cancelar
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="rounded-md border border-rule-strong px-4 py-2 text-sm text-request hover:border-request"
            >
              Borrar progreso…
            </button>
          )
        ) : null}
      </div>

      {notice ? (
        <p role={notice.tone === "error" ? "alert" : "status"} className={`mt-4 text-sm ${notice.tone === "error" ? "text-request" : "text-client"}`}>
          {notice.text}
        </p>
      ) : null}
    </section>
  );
}
