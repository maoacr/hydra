import { Suspense } from "react";
import Link from "next/link";
import Form from "next/form";
import type { Metadata } from "next";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { CATEGORIES, catalogHref, parseCatalogQuery, queryCatalog, type CatalogQuery } from "@/lib/lab/store-catalog";
import { CurrentUrl, SearchBox } from "./search-box";

export const metadata: Metadata = { title: "Lab · Estado en la URL" };

type SearchParams = PageProps<"/lab/url">["searchParams"];

const SORT_LABELS = {
  relevancia: "Relevancia",
  "precio-asc": "Precio: menor a mayor",
  "precio-desc": "Precio: mayor a menor",
  nombre: "Nombre",
} as const;

export default function UrlStateLab({ searchParams }: PageProps<"/lab/url">) {
  return (
    <LabFrame
      slug="url"
      intro={
        <p>
          Todo el estado de este catálogo (búsqueda, categoría, orden y página) vive en la URL. Copia la dirección y ábrela en otra
          pestaña: verás exactamente lo mismo. Los resultados se filtran en el servidor; el cliente solo escribe en la URL.
        </p>
      }
      observe={[
        <>La búsqueda en vivo usa <C>router.replace</C> con debounce: no crea una entrada de historial por tecla.</>,
        <>
          Los filtros son un <C>&lt;Form&gt;</C> de <C>next/form</C> con <C>action=&quot;&quot;</C>: navegan con GET a la misma ruta y
          funcionan sin JavaScript.
        </>,
        <>La paginación son enlaces normales que conservan el resto de parámetros. Atrás y adelante del navegador funcionan solos.</>,
      ]}
      verify={[
        <>Desactiva JavaScript: los filtros y la paginación siguen funcionando (la búsqueda en vivo no, pero el formulario sí).</>,
        <>
          Prueba <C>?pagina=99</C> o <C>?categoria=xyz</C> en la URL: los valores no confiables se normalizan en el servidor.
        </>,
        <>
          DevTools → Network: al escribir, cada actualización es una petición RSC (<C>_rsc=</C>), no una recarga del documento.
        </>,
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="space-y-5">
          <Suspense fallback={<div className="skeleton h-16 w-full" />}>
            <SearchBox />
          </Suspense>
          <Suspense fallback={<div className="skeleton h-40 w-full" />}>
            <FilterForm searchParams={searchParams} />
          </Suspense>
        </aside>

        <div className="min-w-0 space-y-4">
          <Suspense fallback={<div className="skeleton h-9 w-full" />}>
            <CurrentUrl />
          </Suspense>
          <Suspense fallback={<ResultsSkeleton />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </LabFrame>
  );
}

/** Filtros con next/form: GET a la misma ruta, con prefetch y navegación cliente. */
async function FilterForm({ searchParams }: { searchParams: SearchParams }) {
  const query = parseCatalogQuery(await searchParams);
  const selectClass = "mt-1 w-full rounded-md border border-rule-strong bg-paper px-3 py-2 text-ink";

  return (
    <Form action="" className="space-y-3" scroll={false}>
      {/* Conserva la búsqueda al aplicar filtros. */}
      {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
      <div>
        <label htmlFor="lab-categoria" className="label text-ink">
          Categoría
        </label>
        <select id="lab-categoria" name="categoria" defaultValue={query.category ?? ""} className={selectClass}>
          <option value="">Todas</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="lab-orden" className="label text-ink">
          Orden
        </label>
        <select id="lab-orden" name="orden" defaultValue={query.sort} className={selectClass}>
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <button className="w-full rounded-md bg-ink px-3 py-2 text-sm text-paper">Aplicar filtros</button>
      <Link href="/lab/url" className="block text-center text-sm text-muted underline underline-offset-4 hover:text-ink">
        Quitar filtros
      </Link>
    </Form>
  );
}

/** Lee searchParams en el servidor y filtra. Es un hueco dinámico de la página. */
async function Results({ searchParams }: { searchParams: SearchParams }) {
  const query = parseCatalogQuery(await searchParams);
  const { items, total, page, totalPages } = queryCatalog(query);

  if (total === 0) {
    return (
      <p className="rounded-lg border border-rule p-6 text-ink-soft">
        Ningún producto coincide con «{query.q}». Prueba con otra palabra o quita la categoría.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="label text-muted">
        {total} productos · página {page} de {totalPages}
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((product) => (
          <li key={product.id} className="rounded-lg border border-rule bg-paper/40 p-4">
            <p className="label text-muted">{product.category}</p>
            <p className="mt-1 font-semibold text-ink">{product.name}</p>
            <p className="mt-2 font-mono text-lg text-ink">US$ {product.price}</p>
          </li>
        ))}
      </ul>
      <Pagination query={{ ...query, page }} totalPages={totalPages} />
    </div>
  );
}

function Pagination({ query, totalPages }: { query: CatalogQuery; totalPages: number }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Paginación" className="flex flex-wrap gap-1.5">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <Link
          key={page}
          href={catalogHref(query, { page })}
          scroll={false}
          aria-current={page === query.page ? "page" : undefined}
          className="min-w-9 rounded-md border border-rule-strong px-3 py-1.5 text-center font-mono text-sm text-ink hover:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper"
        >
          {page}
        </Link>
      ))}
    </nav>
  );
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Cargando productos">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="skeleton h-28" />
      ))}
    </div>
  );
}
