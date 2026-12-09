/**
 * Valores compartidos entre la página y la Server Action.
 * Viven fuera de actions.ts porque un archivo "use server" solo puede
 * exportar funciones asíncronas.
 */
export const THEMES = ["claro", "oscuro", "contraste"] as const;
export type Theme = (typeof THEMES)[number];

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}
