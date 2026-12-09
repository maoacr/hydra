import { Suspense } from "react";
import { CurriculumTree } from "@/components/curriculum-nav";
import { ActiveCurriculumNav } from "@/components/active-curriculum-nav";

/**
 * Layout del temario: navegación lateral persistente.
 * Al navegar entre lecciones este layout NO se vuelve a renderizar
 * (los layouts conservan estado); solo cambia {children}.
 */
export default function ModulesLayout({ children }: LayoutProps<"/modulos">) {
  const nav = (
    <Suspense fallback={<CurriculumTree />}>
      <ActiveCurriculumNav />
    </Suspense>
  );

  return (
    <div className="mx-auto grid w-full max-w-[1320px] gap-10 px-5 pt-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
      {/* Escritorio: barra lateral fija. */}
      <aside className="sticky top-20 hidden max-h-[calc(100vh-6rem)] overflow-y-auto pb-10 pr-2 lg:block">{nav}</aside>

      <div className="min-w-0">
        {/* Móvil: el temario se pliega en un <details>, sin JavaScript. */}
        <details className="mb-6 rounded-lg border border-rule bg-surface lg:hidden">
          <summary className="label cursor-pointer px-4 py-3 text-ink">Ver temario</summary>
          <div className="border-t border-rule px-4 py-4">{nav}</div>
        </details>
        {children}
      </div>
    </div>
  );
}
