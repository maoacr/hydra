import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RenderStamp } from "@/components/render-stamp";
import { RefreshButton } from "@/components/lab/refresh-button";
import { getShellStamp } from "@/lib/lab/build-stamp";
import { shortId, sleep } from "@/lib/lab/timing";

export const metadata: Metadata = { title: "Lab · SSR" };

/** Cabeceras que mostramos: suficientes para ver que el HTML es "tuyo". */
const VISIBLE_HEADERS = ["user-agent", "accept-language", "sec-ch-ua-platform", "host"] as const;

export default async function SsrLab() {
  const shellStamp = await getShellStamp();

  return (
    <LabFrame
      slug="ssr"
      intro={
        <p>
          El bloque de la derecha lee las cabeceras de tu petición con <C>headers()</C> y por eso solo puede renderizarse
          cuando llegas. Vive dentro de un <C>&lt;Suspense&gt;</C>: el resto de la página sigue siendo static shell.
        </p>
      }
      observe={[
        <>Cada recarga (o cada clic en el botón) produce un sello nuevo y un <C>renderId</C> distinto.</>,
        <>El sello de la izquierda no cambia: es el shell, generado en el build.</>,
        <>Durante ~600 ms ves el esqueleto: es el fallback del Suspense, que viaja en el shell.</>,
      ]}
      verify={[
        <>
          En <C>npm run build</C>, esta ruta aparece con el símbolo <C>◐</C> (Partial Prerender), no con <C>○</C>.
        </>,
        <>
          DevTools → Network → Doc: el documento empieza a llegar enseguida y la descarga se prolonga mientras llega el
          bloque dinámico (streaming).
        </>,
        <>
          Cambia el idioma preferido del navegador y recarga: <C>accept-language</C> cambia en el HTML.
        </>,
      ]}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <RenderStamp origin="build" label="Static shell (cabecera de la página)" generatedAt={shellStamp} />
        <Suspense fallback={<RequestSkeleton />}>
          <RequestReport />
        </Suspense>
      </div>
      <div className="mt-4">
        <RefreshButton />
      </div>
    </LabFrame>
  );
}

/** Se ejecuta en cada petición: lee cabeceras y genera un id único. */
async function RequestReport() {
  await connection();
  const requestHeaders = await headers();
  await sleep(600); // simula una consulta a la base de datos

  const generatedAt = new Date().toISOString();
  const renderId = shortId();

  return (
    <div className="space-y-3">
      <RenderStamp origin="request" label="Bloque renderizado en tu petición" generatedAt={generatedAt} detail={`renderId ${renderId}`} />
      <dl className="divide-y divide-rule rounded-lg border border-rule bg-paper/40 font-mono text-xs">
        {VISIBLE_HEADERS.map((name) => (
          <div key={name} className="grid grid-cols-[9.5rem_1fr] gap-3 px-3 py-2">
            <dt className="text-muted">{name}</dt>
            <dd className="break-all text-ink">{requestHeaders.get(name) ?? "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function RequestSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Renderizando en el servidor">
      <div className="skeleton h-[6.5rem] w-full" />
      <div className="skeleton h-32 w-full" />
    </div>
  );
}
