import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RenderStamp } from "@/components/render-stamp";
import { RefreshButton } from "@/components/lab/refresh-button";
import { chooseVariant } from "./actions";

export const metadata: Metadata = { title: "Lab · Proxy" };

export default function ProxyLab() {
  return (
    <LabFrame
      slug="proxy"
      intro={
        <p>
          <C>src/proxy.ts</C> intercepta las rutas de este laboratorio antes de que se resuelvan. Añade una cabecera que esta
          página lee con <C>headers()</C> y reescribe <C>/lab/proxy/experimento</C> a una variante A o B según una cookie.
        </p>
      }
      observe={[
        <>El sello muestra el instante en que corrió el proxy, que llega a la página como cabecera de petición.</>,
        <>
          Elige una variante y abre el experimento: la URL sigue siendo <C>/lab/proxy/experimento</C>, pero el contenido cambia.
          Eso es un rewrite.
        </>,
        <>El proxy no se ejecuta en otras rutas de Hydra: el matcher lo limita.</>,
      ]}
      verify={[
        <>
          DevTools → Network → documento → Response Headers: <C>x-hydra-proxy-ran-at</C> y, en el experimento,{" "}
          <C>x-hydra-proxy-rewrite</C>.
        </>,
        <>
          Abre <C>/lab/ssr</C> y busca esas cabeceras: no están, porque esa ruta no coincide con el matcher.
        </>,
        <>Borra la cookie <C>lab-variante</C> en Application → Cookies: el experimento vuelve a la variante A por defecto.</>,
      ]}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Suspense fallback={<div className="skeleton h-[6.5rem] w-full" />}>
          <ProxyReport />
        </Suspense>

        <div className="space-y-4 rounded-lg border border-rule bg-paper/40 p-4">
          <p className="label text-ink">Experimento A/B</p>
          <form action={chooseVariant} className="flex gap-2">
            <button name="variante" value="a" className="rounded-md border border-rule-strong px-3 py-1.5 text-sm text-ink hover:bg-ink hover:text-paper">
              Asignarme la A
            </button>
            <button name="variante" value="b" className="rounded-md border border-rule-strong px-3 py-1.5 text-sm text-ink hover:bg-ink hover:text-paper">
              Asignarme la B
            </button>
          </form>
          <Link href="/lab/proxy/experimento" prefetch={false} className="inline-block font-mono text-sm text-build underline underline-offset-4">
            Abrir /lab/proxy/experimento →
          </Link>
        </div>
      </div>
      <div className="mt-4">
        <RefreshButton />
      </div>
    </LabFrame>
  );
}

/** Lee lo que el proxy dejó en la petición. */
async function ProxyReport() {
  const [requestHeaders, cookieStore] = await Promise.all([headers(), cookies()]);
  const ranAt = requestHeaders.get("x-hydra-proxy");
  const variant = cookieStore.get("lab-variante")?.value ?? "sin asignar";

  if (!ranAt) {
    return <p className="text-request">No llegó la cabecera del proxy. ¿Existe src/proxy.ts y el matcher incluye esta ruta?</p>;
  }

  return <RenderStamp origin="request" label="Proxy ejecutado (cabecera x-hydra-proxy)" generatedAt={ranAt} detail={`cookie lab-variante: ${variant}`} />;
}
