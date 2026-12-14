import "server-only";

/**
 * "CMS headless" en memoria para el laboratorio de Draft Mode.
 * Hay una versión publicada (lo que ve todo el mundo) y un borrador.
 */
export interface ArticleVersion {
  title: string;
  body: string;
  updatedAt: string;
}

const state: { published: ArticleVersion; draft: ArticleVersion } = {
  published: {
    title: "Cache Components en producción",
    body: "Esta es la versión publicada. Se sirve desde la caché con cacheLife('max').",
    updatedAt: "2026-12-01T09:00:00.000Z",
  },
  draft: {
    title: "Cache Components en producción (borrador)",
    body: "Aquí el editor prueba un nuevo párrafo que todavía nadie más ve.",
    updatedAt: "2026-12-10T15:30:00.000Z",
  },
};

export function getArticle(version: "published" | "draft"): ArticleVersion {
  return { ...state[version] };
}

export function saveDraft(title: string, body: string): void {
  state.draft = { title, body, updatedAt: new Date().toISOString() };
}

export function publishDraft(): void {
  state.published = { ...state.draft, updatedAt: new Date().toISOString() };
}
