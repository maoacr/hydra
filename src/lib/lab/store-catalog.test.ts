import { describe, expect, it } from "vitest";
import { PAGE_SIZE, catalogHref, parseCatalogQuery, queryCatalog } from "./store-catalog";

describe("catálogo del laboratorio de estado en la URL", () => {
  it("normaliza searchParams no confiables", () => {
    expect(parseCatalogQuery({ pagina: "-3", orden: "<script>", categoria: "xyz", q: ["a", "b"] })).toEqual({
      q: "a",
      category: null,
      sort: "relevancia",
      page: 1,
    });
  });

  it("filtra, ordena y pagina", () => {
    const result = queryCatalog({ q: "", category: "audio", sort: "precio-asc", page: 1 });
    expect(result.items).toHaveLength(PAGE_SIZE);
    expect(result.items.every((p) => p.category === "audio")).toBe(true);
    const prices = result.items.map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("acota la página al total disponible", () => {
    expect(queryCatalog({ q: "", category: null, sort: "relevancia", page: 99 }).page).toBe(
      queryCatalog({ q: "", category: null, sort: "relevancia", page: 1 }).totalPages,
    );
  });

  it("construye URLs que conservan los filtros y omiten los valores por defecto", () => {
    const query = parseCatalogQuery({ q: "usb", categoria: "accesorios" });
    expect(catalogHref(query, { page: 2 })).toBe("/lab/url?q=usb&categoria=accesorios&pagina=2");
    expect(catalogHref(query, { q: "", category: null, page: 1 })).toBe("/lab/url");
  });
});
