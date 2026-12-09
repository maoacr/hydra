import Link from "next/link";
import type { Metadata } from "next";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RenderStamp } from "@/components/render-stamp";
import { getCatalogSnapshot } from "@/lib/lab/catalog";
import { IsrControls } from "./isr-controls";
import { refreshRoute, revalidateCatalog, updateCatalog } from "./actions";

export const metadata: Metadata = { title: "Lab · ISR" };

const PRODUCT_LINKS = [
  { id: "1", note: "en generateStaticParams" },
  { id: "2", note: "en generateStaticParams" },
  { id: "7", note: "bajo demanda" },
  { id: "42", note: "bajo demanda" },
];

/**
 * No hay <Suspense> ni Runtime APIs: todo sale de una función cacheada con
 * un perfil no corto, así que la página entera entra al prerender y luego
 * se regenera según cacheLife('lab') o bajo demanda por etiqueta.
 */
export default async function IsrLab() {
  const snapshot = await getCatalogSnapshot();

  return (
    <LabFrame
      slug="isr"
      intro={
        <p>
          El bloque de catálogo sale de una función con <C>&apos;use cache&apos;</C>, <C>cacheLife(&apos;lab&apos;)</C> (revalida a
          los 20 s) y <C>cacheTag(&apos;lab-isr&apos;)</C>. Cada regeneración produce una versión nueva, así que la versión te dice
          si estás viendo caché o contenido recién generado.
        </p>
      }
      observe={[
        <>Recarga antes de 20 s: misma versión. Pasados 20 s, la primera recarga aún muestra la vieja (stale) y dispara la regeneración; la siguiente, la nueva.</>,
        <>
          Tras <C>revalidateTag</C> el sello no cambia en tu pantalla; tras recargar dos veces, sí. Tras <C>updateTag</C> cambia
          al instante: read-your-own-writes.
        </>,
        <>
          <C>refresh()</C> no cambia la versión: no invalida cachés del servidor, y esta página no tiene partes dinámicas.
        </>,
      ]}
      verify={[
        <>
          Haz la prueba en modo producción: <C>npm run build &amp;&amp; npm run start</C>. En desarrollo la caché se comporta
          distinto.
        </>,
        <>
          Busca en la salida del build <C>/lab/isr/productos/1</C> y <C>/2</C>: prerenderizadas. <C>/7</C> y <C>/42</C> no
          existen hasta que alguien las visita.
        </>,
        <>
          DevTools → Network: tras pulsar un botón verás un POST a esta misma URL. Es la Server Action; su respuesta trae el
          RSC actualizado.
        </>,
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <RenderStamp
            origin="cache"
            label="Catálogo (use cache · perfil lab)"
            generatedAt={snapshot.generatedAt}
            detail={`versión ${snapshot.version}`}
          />
          <IsrControls actions={{ revalidate: revalidateCatalog, update: updateCatalog, refresh: refreshRoute }} />
        </div>

        <div className="rounded-lg border border-rule bg-paper/40 p-4">
          <p className="label text-ink">Rutas dinámicas: App Shell e ISR</p>
          <ul className="mt-3 divide-y divide-rule">
            {PRODUCT_LINKS.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/lab/isr/productos/${product.id}`}
                  className="flex items-center justify-between py-2.5 text-ink hover:underline"
                >
                  <span className="font-mono text-sm">/lab/isr/productos/{product.id}</span>
                  <span className="label text-muted">{product.note}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            Visita una ruta bajo demanda, vuelve y recárgala: la segunda vez ya está en caché.
          </p>
        </div>
      </div>
    </LabFrame>
  );
}
