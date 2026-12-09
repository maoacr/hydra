import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { cacheLife, cacheTag } from "next/cache";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RenderStamp } from "@/components/render-stamp";
import { OriginOverlay } from "@/components/lab/origin-overlay";
import { OriginRegion } from "@/components/lab/origin-region";
import { getShellStamp } from "@/lib/lab/build-stamp";
import { shortId, sleep } from "@/lib/lab/timing";
import { chooseTheme } from "./actions";
import { THEMES, isTheme, type Theme } from "./theme";

export const metadata: Metadata = { title: "Lab · PPR" };

/**
 * Una sola ruta, tres orígenes de servidor + una isla cliente:
 *   BUILD    → cabecera (getShellStamp con cacheLife('max'))
 *   CACHÉ    → titulares (use cache + cacheLife('hours'))
 *   PETICIÓN → preferencias (cookies() dentro de <Suspense>)
 *   CLIENTE  → el interruptor de resaltado (OriginOverlay)
 */
export default async function PprLab() {
  const shellStamp = await getShellStamp();

  return (
    <LabFrame
      slug="ppr"
      intro={
        <p>
          Esta es una sola página y una sola respuesta HTTP. La cabecera y los titulares forman el static shell; el panel de
          preferencias lee una cookie y llega por streaming. Cambia de tema y observa qué se vuelve a generar y qué no.
        </p>
      }
      observe={[
        <>Al elegir un tema, solo cambia el sello de PETICIÓN. Los de BUILD y CACHÉ permanecen idénticos.</>,
        <>El fallback del panel de preferencias forma parte del shell: aparece instantáneamente en la primera carga.</>,
        <>El interruptor de resaltado es un Client Component que envuelve regiones renderizadas en el servidor.</>,
      ]}
      verify={[
        <>
          En la salida de <C>npm run build</C>, <C>/lab/ppr</C> aparece con <C>◐</C>.
        </>,
        <>
          <C>view-source:</C>: verás la cabecera y los titulares completos; en el lugar de las preferencias, el fallback y un{" "}
          <C>&lt;template&gt;</C> que se rellena después.
        </>,
        <>
          DevTools → Application → Cookies: la cookie <C>lab-tema</C> es <C>httpOnly</C>; ningún JS del cliente la lee. La lee
          el servidor.
        </>,
      ]}
    >
      <OriginOverlay>
        <div className="space-y-4">
          <OriginRegion origin="build">
            <div className="grid items-start gap-4 md:grid-cols-[1fr_1.1fr]">
              <div>
                <p className="label text-muted">Revista Hydra</p>
                <p className="display-wide mt-1 text-2xl text-ink">Edición de hoy</p>
                <p className="mt-1 text-sm text-ink-soft">Cabecera estática: no depende de datos ni del usuario.</p>
              </div>
              <RenderStamp origin="build" label="Cabecera" generatedAt={shellStamp} />
            </div>
          </OriginRegion>

          <div className="grid gap-4 md:grid-cols-2">
            <OriginRegion origin="cache">
              <Headlines />
            </OriginRegion>
            <OriginRegion origin="request">
              <Suspense fallback={<PreferencesSkeleton />}>
                <Preferences />
              </Suspense>
            </OriginRegion>
          </div>
        </div>
      </OriginOverlay>
    </LabFrame>
  );
}

/** Igual para todos los visitantes: cacheado y parte del static shell. */
async function Headlines() {
  "use cache";
  cacheLife("hours");
  cacheTag("lab-ppr");
  await sleep(300); // "consulta" que solo se paga al regenerar

  const generatedAt = new Date().toISOString();
  const headlines = ["Cache Components ya es el modelo por defecto", "Proxy sustituye a Middleware", "El static shell llega desde el CDN"];

  return (
    <div className="space-y-3">
      <p className="label text-ink">Titulares</p>
      <ul className="space-y-1.5 text-[0.95rem] text-ink-soft">
        {headlines.map((headline) => (
          <li key={headline}>— {headline}</li>
        ))}
      </ul>
      <RenderStamp origin="cache" label="Titulares (use cache · hours)" generatedAt={generatedAt} />
    </div>
  );
}

/** Depende de la cookie: solo puede renderizarse en la petición. */
async function Preferences() {
  const stored = (await cookies()).get("lab-tema")?.value;
  const theme: Theme = isTheme(stored) ? stored : "claro";
  await sleep(500);

  return (
    <div className="space-y-3">
      <p className="label text-ink">Tus preferencias</p>
      <form action={chooseTheme} className="flex flex-wrap gap-2">
        {THEMES.map((option) => (
          <button
            key={option}
            name="tema"
            value={option}
            aria-pressed={option === theme}
            className="rounded-md border border-rule-strong px-3 py-1.5 text-sm capitalize text-ink aria-pressed:bg-ink aria-pressed:text-paper"
          >
            {option}
          </button>
        ))}
      </form>
      <RenderStamp
        origin="request"
        label={`Preferencias · tema "${theme}"`}
        generatedAt={new Date().toISOString()}
        detail={`renderId ${shortId()}`}
      />
    </div>
  );
}

function PreferencesSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Cargando preferencias">
      <p className="label text-muted">Tus preferencias</p>
      <div className="skeleton h-9 w-64" />
      <div className="skeleton h-[6.5rem] w-full" />
    </div>
  );
}
