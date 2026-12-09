import { EMPTY_PROGRESS, PROGRESS_STORAGE_KEY, parseProgress, type ProgressState } from "./progress-schema";

/**
 * Store externo de progreso, diseñado para useSyncExternalStore.
 *
 * - Depende de una abstracción (KeyValueStorage), no de localStorage
 *   directamente: en tests se inyecta un almacén en memoria.
 * - getSnapshot devuelve siempre la misma referencia mientras no haya
 *   cambios (requisito de useSyncExternalStore para no entrar en bucle).
 * - Sincroniza pestañas: el evento `storage` llega a las OTRAS pestañas
 *   cuando una escribe, así que el progreso se ve igual en todas.
 * - Si el almacenamiento falla (modo privado, cuota llena, bloqueado por el
 *   usuario), el progreso sigue funcionando en memoria durante la sesión.
 */

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ProgressStore {
  subscribe(listener: () => void): () => void;
  getSnapshot(): ProgressState;
  getServerSnapshot(): ProgressState;
  update(recipe: (state: ProgressState) => ProgressState): void;
  replace(state: ProgressState): void;
  clear(): void;
}

interface StoreOptions {
  getStorage: () => KeyValueStorage | null;
  storageKey?: string;
  /** Para el evento `storage` entre pestañas; null fuera del navegador. */
  getWindow?: () => Pick<Window, "addEventListener" | "removeEventListener"> | null;
}

export function createProgressStore({ getStorage, storageKey = PROGRESS_STORAGE_KEY, getWindow }: StoreOptions): ProgressStore {
  let cache: ProgressState | null = null;
  const listeners = new Set<() => void>();

  const read = (): ProgressState => {
    try {
      const raw = getStorage()?.getItem(storageKey);
      return (raw && parseProgress(JSON.parse(raw))) || EMPTY_PROGRESS;
    } catch {
      return EMPTY_PROGRESS; // JSON corrupto o almacenamiento inaccesible
    }
  };

  const persist = (state: ProgressState) => {
    try {
      getStorage()?.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Sin persistencia disponible: el estado vive en memoria (cache).
    }
  };

  const emit = () => listeners.forEach((listener) => listener());

  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== storageKey) return;
    cache = read(); // otra pestaña escribió (o borró todo con key === null)
    emit();
  };

  const commit = (next: ProgressState) => {
    cache = next;
    persist(next);
    emit();
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) getWindow?.()?.addEventListener("storage", onStorage as EventListener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) getWindow?.()?.removeEventListener("storage", onStorage as EventListener);
      };
    },
    getSnapshot() {
      cache ??= read();
      return cache;
    },
    getServerSnapshot() {
      return EMPTY_PROGRESS;
    },
    update(recipe) {
      const current = (cache ??= read());
      const next = recipe(current);
      if (next !== current) commit(next);
    },
    replace(state) {
      commit(state);
    },
    clear() {
      cache = EMPTY_PROGRESS;
      try {
        getStorage()?.removeItem(storageKey);
      } catch {
        // nada que limpiar
      }
      emit();
    },
  };
}

/** Instancia única del navegador. En el servidor no hay storage: snapshot vacío. */
export const progressStore = createProgressStore({
  getStorage: () => (typeof window === "undefined" ? null : window.localStorage),
  getWindow: () => (typeof window === "undefined" ? null : window),
});
