"use client";

import { useId, useState } from "react";
import { useLessonKey } from "@/components/progress/lesson-context";
import { progress, useProgress } from "@/lib/progress/use-progress";

export interface QuizItem {
  question: string;
  options: string[];
  /** Índice de la opción correcta. */
  answer: number;
  /** Explicación que se muestra tras responder. */
  why: string;
}

/**
 * Autoevaluación al final de cada lección.
 *
 * Es Client Component porque mantiene estado de respuesta. Las preguntas
 * llegan como props serializables desde el MDX (Server Component).
 * Dentro de una lección, las respuestas se guardan en el navegador.
 */
export function Quiz({ items }: { items: QuizItem[] }) {
  const { answers, choose, reset } = useQuizAnswers(items);
  const answered = answers.filter((a) => a !== null).length;
  const correct = answers.filter((a, i) => a === items[i].answer).length;

  return (
    <section aria-label="Comprueba lo aprendido" className="not-prose my-12 rounded-xl border border-rule-strong bg-surface">
      <header className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3">
        <h2 className="display-wide text-lg text-ink">Comprueba lo aprendido</h2>
        <p className="label text-muted" aria-live="polite">
          {answered === items.length ? `${correct} / ${items.length} correctas` : `${answered} / ${items.length}`}
        </p>
      </header>
      <ol className="divide-y divide-rule">
        {items.map((item, index) => (
          <QuizQuestion
            key={item.question}
            index={index}
            item={item}
            selected={answers[index]}
            onSelect={(option) => choose(index, option)}
          />
        ))}
      </ol>
      {answered > 0 ? (
        <div className="border-t border-rule px-5 py-3 text-right">
          <button type="button" onClick={reset} className="text-sm text-muted underline underline-offset-2 hover:text-ink">
            Reiniciar preguntas
          </button>
        </div>
      ) : null}
    </section>
  );
}

interface QuizQuestionProps {
  index: number;
  item: QuizItem;
  selected: number | null;
  onSelect: (option: number) => void;
}

function QuizQuestion({ index, item, selected, onSelect }: QuizQuestionProps) {
  const groupId = useId();
  const isAnswered = selected !== null;
  const isCorrect = selected === item.answer;

  return (
    <li className="px-5 py-5">
      <p id={groupId} className="font-medium text-ink">
        <span className="mr-2 font-mono text-muted">{index + 1}.</span>
        {item.question}
      </p>
      <div role="group" aria-labelledby={groupId} className="mt-3 grid gap-2">
        {item.options.map((option, optionIndex) => {
          const state = !isAnswered
            ? "idle"
            : optionIndex === item.answer
              ? "correct"
              : optionIndex === selected
                ? "wrong"
                : "dim";
          return (
            <button
              key={option}
              type="button"
              disabled={isAnswered}
              onClick={() => onSelect(optionIndex)}
              className={[
                "rounded-md border px-3 py-2 text-left text-[0.94rem] transition-colors",
                state === "idle" && "border-rule bg-paper/40 hover:border-ink hover:bg-paper",
                state === "correct" && "border-client bg-client/10 text-ink",
                state === "wrong" && "border-request bg-request/10 text-ink",
                state === "dim" && "border-rule text-muted",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {option}
            </button>
          );
        })}
      </div>
      {isAnswered ? (
        <p className="mt-3 text-[0.94rem] text-ink-soft" aria-live="polite">
          <strong className={isCorrect ? "text-client" : "text-request"}>{isCorrect ? "Correcto. " : "No exactamente. "}</strong>
          {item.why}
        </p>
      ) : null}
    </li>
  );
}

/**
 * Respuestas del quiz: persistentes si hay una lección en contexto,
 * locales (se pierden al recargar) si el quiz se usa fuera de una lección.
 */
function useQuizAnswers(items: QuizItem[]) {
  const lessonKey = useLessonKey();
  const state = useProgress();
  const [localAnswers, setLocalAnswers] = useState<(number | null)[]>(() => items.map(() => null));

  const stored = lessonKey ? state.quizzes[lessonKey] : undefined;
  const persisted = stored && stored.answers.length === items.length ? stored.answers : items.map(() => null);
  const answers = lessonKey ? persisted : localAnswers;

  const choose = (questionIndex: number, option: number) => {
    if (!lessonKey) {
      setLocalAnswers((prev) => prev.map((value, i) => (i === questionIndex && value === null ? option : value)));
      return;
    }
    progress.answerQuiz({
      key: lessonKey,
      questionIndex,
      option,
      isCorrect: option === items[questionIndex].answer,
      totalQuestions: items.length,
    });
  };

  const reset = () => (lessonKey ? progress.resetQuiz(lessonKey) : setLocalAnswers(items.map(() => null)));

  return { answers, choose, reset };
}
