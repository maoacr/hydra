import Link from "next/link";
import { curriculum, lessonHref } from "@/content/curriculum";
import { toLessonKey } from "@/lib/progress/lesson-key";
import { LessonStatusMark, ModuleProgressCount } from "@/components/progress/progress-indicators";

/**
 * Árbol del temario. Componente puro (sin hooks) para que pueda renderizarse
 * tanto en el servidor (fallback del static shell) como dentro del Client
 * Component que resalta la lección activa.
 */
export function CurriculumTree({ activeHref }: { activeHref?: string }) {
  return (
    <nav aria-label="Temario" className="text-[0.88rem]">
      <ol className="space-y-6">
        {curriculum.map((mod, moduleIndex) => (
          <li key={mod.slug}>
            <Link
              href={`/modulos/${mod.slug}`}
              className="flex items-baseline gap-2 font-semibold text-ink hover:underline"
            >
              {/* La numeración refleja el orden de lectura recomendado. */}
              <span className="font-mono text-xs font-normal text-muted">{String(moduleIndex + 1).padStart(2, "0")}</span>
              {mod.title}
              <ModuleProgressCount lessonKeys={mod.lessons.map((l) => toLessonKey(mod.slug, l.slug))} />
            </Link>
            <ol className="mt-2 space-y-0.5 border-l border-rule">
              {mod.lessons.map((lesson) => {
                const href = lessonHref(mod.slug, lesson.slug);
                const isActive = href === activeHref;
                return (
                  <li key={lesson.slug}>
                    <Link
                      href={href}
                      aria-current={isActive ? "page" : undefined}
                      className={[
                        "-ml-px flex items-start gap-2 border-l-2 py-1 pl-3 leading-snug transition-colors",
                        isActive
                          ? "border-ink font-medium text-ink"
                          : "border-transparent text-muted hover:border-rule-strong hover:text-ink",
                      ].join(" ")}
                    >
                      <span className="mt-[0.1rem]">
                        <LessonStatusMark lessonKey={toLessonKey(mod.slug, lesson.slug)} />
                      </span>
                      {lesson.title}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </nav>
  );
}
