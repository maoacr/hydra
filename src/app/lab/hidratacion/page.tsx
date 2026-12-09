import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { HydrationProbe, NaiveClock, SafeClock } from "./relojes";

export const metadata: Metadata = { title: "Lab · Hidratación" };

export default function HydrationLab({ searchParams }: PageProps<"/lab/hidratacion">) {
  return (
    <LabFrame
      slug="hidratacion"
      intro={
        <p>
          La lista es un Server Component: llega como HTML y nunca se hidrata. La sonda es un Client Component: llega como
          HTML inerte y se vuelve interactiva cuando React se hidrata en tu navegador.
        </p>
      }
      observe={[
        <>La sonda indica cuántos milisegundos pasaron hasta la hidratación. Con red lenta, el número crece.</>,
        <>
          Activa el modo con mismatch en <C>npm run dev</C>: el overlay de Next.js muestra el error de hidratación con el
          diff entre servidor y cliente. En producción React se recupera re-renderizando en el cliente, sin avisar.
        </>,
        <>El reloj seguro no produce error: su primer render es idéntico en servidor y cliente.</>,
      ]}
      verify={[
        <>DevTools → Network → throttling &quot;Slow 4G&quot; y recarga: verás la sonda en estado inerte durante más tiempo, y el botón no responderá.</>,
        <>Desactiva JavaScript: la lista y la sonda se ven, pero la sonda nunca se hidrata.</>,
        <>
          React DevTools → Components: la lista de servidor no aparece como componente interactivo; <C>HydrationProbe</C> sí.
        </>,
      ]}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-rule bg-paper/40 p-4">
          <p className="label text-ink">Server Component · sin JS</p>
          <ul className="mt-3 space-y-1.5 text-[0.95rem] text-ink-soft">
            <li>Se renderizó en el servidor.</li>
            <li>Su código no está en ningún chunk del navegador.</li>
            <li>No hay nada que hidratar aquí.</li>
          </ul>
        </div>
        <HydrationProbe />
      </div>

      <div className="mt-6 rounded-lg border border-rule p-4">
        <Suspense fallback={<p className="text-sm text-muted">Leyendo el modo…</p>}>
          <MismatchDemo searchParams={searchParams} />
        </Suspense>
      </div>
    </LabFrame>
  );
}

/** Lee ?mismatch=1. Al usar searchParams, vive dentro de un Suspense. */
async function MismatchDemo({ searchParams }: Pick<PageProps<"/lab/hidratacion">, "searchParams">) {
  const { mismatch } = await searchParams;
  const showNaive = mismatch === "1";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <p className="label text-ink">Demostración de mismatch</p>
        <Link
          href={showNaive ? "/lab/hidratacion" : "/lab/hidratacion?mismatch=1"}
          className="rounded-md border border-rule-strong px-3 py-1 text-sm text-ink hover:bg-ink hover:text-paper"
        >
          {showNaive ? "Volver al modo seguro" : "Provocar un mismatch"}
        </Link>
      </div>
      {showNaive ? <NaiveClock /> : <SafeClock />}
      <p className="text-sm text-muted">
        {showNaive
          ? "En desarrollo, el overlay muestra el mismatch. Recarga la página: en una navegación cliente no hay HTML del servidor que comparar, así que el error solo aparece en una carga completa."
          : "Este reloj usa useEffect para leer la hora después de hidratar."}
      </p>
    </div>
  );
}
