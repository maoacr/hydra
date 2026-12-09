import type { Metadata } from "next";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RenderStamp } from "@/components/render-stamp";
import { getShellStamp } from "@/lib/lab/build-stamp";
import { RelojCliente } from "./reloj-cliente";

export const metadata: Metadata = { title: "Lab · CSR" };

/**
 * Página completamente estática: el HTML se genera en el build.
 * El único dato "vivo" lo obtiene <RelojCliente /> en el navegador.
 */
export default async function CsrLab() {
  const shellStamp = await getShellStamp();

  return (
    <LabFrame
      slug="csr"
      intro={
        <p>
          La página se prerenderiza en el build. El reloj de abajo es un Client Component que, después de hidratarse, pide la
          hora a un Route Handler. Compara los dos sellos.
        </p>
      }
      observe={[
        <>El primer sello (BUILD) no cambia al recargar: el HTML es el mismo para todos.</>,
        <>El segundo aparece tras un esqueleto: entre el primer pintado y el dato hay una descarga de JS, una hidratación y un viaje de red.</>,
        <>La cifra de ida y vuelta incluye los 700 ms de latencia simulada del endpoint.</>,
      ]}
      verify={[
        <>
          Abre <C>view-source:</C> de esta página y busca &quot;Pidiendo la hora&quot;: está en el HTML. La hora, no.
        </>,
        <>
          DevTools → Network → Fetch/XHR: verás la petición a <C>/api/lab/reloj</C> después del documento.
        </>,
        <>Desactiva JavaScript en DevTools y recarga: el esqueleto se queda para siempre. Ese es el coste de CSR para bots y conexiones lentas.</>,
      ]}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <RenderStamp origin="build" label="HTML de la página" generatedAt={shellStamp} />
        <RelojCliente />
      </div>
    </LabFrame>
  );
}
