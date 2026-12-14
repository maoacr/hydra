import "server-only";

/**
 * Diccionarios por idioma, cargados con import dinámico: cada JSON es su
 * propio módulo y solo se carga el del idioma pedido. Al ser un import de
 * módulo, es trabajo predecible y entra al prerender.
 */
const dictionaries = {
  es: () => import("./dictionaries/es.json").then((module) => module.default),
  en: () => import("./dictionaries/en.json").then((module) => module.default),
};

export type Locale = keyof typeof dictionaries;
export const LOCALES = Object.keys(dictionaries) as Locale[];
export const DEFAULT_LOCALE: Locale = "es";

/** Estrecha un string cualquiera (de la URL) al tipo Locale. */
export function hasLocale(value: string): value is Locale {
  return value in dictionaries;
}

export function getDictionary(locale: Locale) {
  return dictionaries[locale]();
}
