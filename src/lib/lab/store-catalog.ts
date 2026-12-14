/**
 * Catálogo estático del laboratorio de estado en la URL, más la lógica pura
 * de filtrado/orden/paginación. Sin dependencias de Next.js: testeable.
 */

export const CATEGORIES = ["teclados", "monitores", "audio", "accesorios"] as const;
export type Category = (typeof CATEGORIES)[number];

export const SORTS = ["relevancia", "precio-asc", "precio-desc", "nombre"] as const;
export type Sort = (typeof SORTS)[number];

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
}

const NAMES: Record<Category, string[]> = {
  teclados: ["Mecánico 65%", "Low profile", "Ergonómico split", "TKL silencioso", "Inalámbrico 75%", "Ortolineal 40%", "Full size RGB", "Compacto Bluetooth", "Gamer óptico"],
  monitores: ["27 4K IPS", "34 ultrawide", "24 144 Hz", "32 OLED", "27 QHD", "Portátil 15", "49 super ultrawide", "24 vertical", "27 5K"],
  audio: ["Auriculares ANC", "Micrófono USB", "Monitores de estudio", "In-ear deportivos", "Barra de sonido", "Interfaz de audio", "Auriculares abiertos", "Altavoz portátil", "Micrófono de solapa"],
  accesorios: ["Soporte de monitor", "Hub USB-C", "Alfombrilla XL", "Lámpara de escritorio", "Webcam 4K", "Brazo de micrófono", "Dock Thunderbolt", "Reposamuñecas", "Organizador de cables"],
};

export const PRODUCTS: Product[] = CATEGORIES.flatMap((category, c) =>
  NAMES[category].map((name, i) => ({
    id: c * 100 + i + 1,
    name,
    category,
    price: 29 + ((c * 37 + i * 53) % 470),
  })),
);

export const PAGE_SIZE = 6;

export interface CatalogQuery {
  q: string;
  category: Category | null;
  sort: Sort;
  page: number;
}

/** Normaliza searchParams no confiables a una consulta válida. */
export function parseCatalogQuery(params: Record<string, string | string[] | undefined>): CatalogQuery {
  const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const category = single(params.categoria);
  const sort = single(params.orden);
  const page = Number.parseInt(single(params.pagina), 10);

  return {
    q: single(params.q).trim().slice(0, 60),
    category: (CATEGORIES as readonly string[]).includes(category) ? (category as Category) : null,
    sort: (SORTS as readonly string[]).includes(sort) ? (sort as Sort) : "relevancia",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function queryCatalog({ q, category, sort, page }: CatalogQuery) {
  const needle = q.toLocaleLowerCase("es");
  const filtered = PRODUCTS.filter(
    (p) => (!category || p.category === category) && (!needle || p.name.toLocaleLowerCase("es").includes(needle)),
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "precio-asc") return a.price - b.price;
    if (sort === "precio-desc") return b.price - a.price;
    if (sort === "nombre") return a.name.localeCompare(b.name, "es");
    return a.id - b.id;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  return {
    items: sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    total: sorted.length,
    page: current,
    totalPages,
  };
}

/** Construye la URL de una página conservando el resto de filtros. */
export function catalogHref(query: CatalogQuery, changes: Partial<CatalogQuery>): string {
  const next = { ...query, ...changes };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.category) params.set("categoria", next.category);
  if (next.sort !== "relevancia") params.set("orden", next.sort);
  if (next.page > 1) params.set("pagina", String(next.page));
  const search = params.toString();
  return search ? `/lab/url?${search}` : "/lab/url";
}
