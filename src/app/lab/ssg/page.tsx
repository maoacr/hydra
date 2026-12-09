import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RenderStamp } from "@/components/render-stamp";

export const metadata: Metadata = { title: "Lab · SSG" };

interface BuildSnapshot {
  generatedAt: string;
  nodeVersion: string;
  /** Un valor aleatorio: si cambiara entre recargas, no sería SSG. */
  fingerprint: string;
}

/**
 * Todo lo no determinista (fecha, aleatorio) está dentro de 'use cache'
 * con el perfil `max`: se calcula UNA vez en `next build` y queda fijado.
 */
async function getBuildSnapshot(): Promise<BuildSnapshot> {
  "use cache";
  cacheLife("max");
  return {
    generatedAt: new Date().toISOString(),
    nodeVersion: process.version,
    fingerprint: Math.random().toString(36).slice(2, 10),
  };
}

export default async function SsgLab() {
  const snapshot = await getBuildSnapshot();

  return (
    <LabFrame
      slug="ssg"
      intro={
        <p>
          Esta página no tiene ningún hueco dinámico. Su HTML se escribió en disco durante <C>next build</C> y cada visita lo
          copia tal cual. La edad del sello es, literalmente, la edad de tu último build.
        </p>
      }
      observe={[
        <>Recarga cuantas veces quieras: la hora y la huella no cambian.</>,
        <>
          En producción, la edad crece hasta que vuelvas a ejecutar <C>npm run build</C>.
        </>,
        <>
          En <C>npm run dev</C> el valor se recalcula cuando editas el archivo: el modo desarrollo no prerenderiza igual que el
          build.
        </>,
      ]}
      verify={[
        <>
          Tras <C>npm run build</C>, abre <C>.next/server/app/lab/ssg.html</C>: la hora ya está escrita en el archivo.
        </>,
        <>
          En la salida del build, <C>/lab/ssg</C> aparece con <C>○</C> (Static).
        </>,
        <>
          DevTools → Network → Doc: el tiempo de respuesta es mínimo porque no hay render, solo lectura de un archivo.
        </>,
      ]}
    >
      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <RenderStamp
          origin="build"
          label="Página completa"
          generatedAt={snapshot.generatedAt}
          detail={`huella ${snapshot.fingerprint} · node ${snapshot.nodeVersion}`}
        />
        <div className="rounded-lg border border-rule bg-paper/40 p-4 text-sm leading-relaxed text-ink-soft">
          <p className="label text-ink">Por qué no cambia</p>
          <p className="mt-2">
            <C>new Date()</C> y <C>Math.random()</C> no son predecibles. Next.js obliga a decidir: por petición (con{" "}
            <C>connection()</C>) o compartido (con <C>&apos;use cache&apos;</C>). Aquí elegimos compartido y para siempre.
          </p>
        </div>
      </div>
    </LabFrame>
  );
}
