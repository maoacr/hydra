// Archivo generado por scripts/generate-lesson-loaders.mjs. No editar a mano.
import type { MDXContent } from "mdx/types";

/**
 * Registro explícito de lecciones → módulo MDX. Imports estáticos dentro de
 * funciones: el bundler conoce cada archivo y cada lección es su propio chunk.
 */
const loaders: Record<string, () => Promise<{ default: MDXContent }>> = {
  "arquitectura/background-jobs": () => import("./lessons/arquitectura/background-jobs.mdx"),
  "arquitectura/migraciones": () => import("./lessons/arquitectura/migraciones.mdx"),
  "arquitectura/multi-tenant-y-multi-zones": () => import("./lessons/arquitectura/multi-tenant-y-multi-zones.mdx"),
  "arquitectura/pwa-y-offline": () => import("./lessons/arquitectura/pwa-y-offline.mdx"),
  "componentes/frontera-cliente": () => import("./lessons/componentes/frontera-cliente.mdx"),
  "componentes/hidratacion": () => import("./lessons/componentes/hidratacion.mdx"),
  "componentes/server-components": () => import("./lessons/componentes/server-components.mdx"),
  "datos-y-cache/draft-mode": () => import("./lessons/datos-y-cache/draft-mode.mdx"),
  "datos-y-cache/modelo-anterior": () => import("./lessons/datos-y-cache/modelo-anterior.mdx"),
  "datos-y-cache/obtener-datos": () => import("./lessons/datos-y-cache/obtener-datos.mdx"),
  "datos-y-cache/revalidacion": () => import("./lessons/datos-y-cache/revalidacion.mdx"),
  "datos-y-cache/use-cache": () => import("./lessons/datos-y-cache/use-cache.mdx"),
  "errores/manejo-de-errores": () => import("./lessons/errores/manejo-de-errores.mdx"),
  "experiencia/activity-y-estado-de-ui": () => import("./lessons/experiencia/activity-y-estado-de-ui.mdx"),
  "experiencia/estado-en-la-url": () => import("./lessons/experiencia/estado-en-la-url.mdx"),
  "experiencia/internacionalizacion": () => import("./lessons/experiencia/internacionalizacion.mdx"),
  "experiencia/view-transitions": () => import("./lessons/experiencia/view-transitions.mdx"),
  "fundamentos/anatomia-de-una-peticion": () => import("./lessons/fundamentos/anatomia-de-una-peticion.mdx"),
  "fundamentos/configuracion-y-entorno": () => import("./lessons/fundamentos/configuracion-y-entorno.mdx"),
  "fundamentos/estilos": () => import("./lessons/fundamentos/estilos.mdx"),
  "fundamentos/navegacion-y-prefetch": () => import("./lessons/fundamentos/navegacion-y-prefetch.mdx"),
  "fundamentos/rutas-avanzadas": () => import("./lessons/fundamentos/rutas-avanzadas.mdx"),
  "fundamentos/rutas-y-layouts": () => import("./lessons/fundamentos/rutas-y-layouts.mdx"),
  "mutaciones/formularios": () => import("./lessons/mutaciones/formularios.mdx"),
  "mutaciones/route-handlers": () => import("./lessons/mutaciones/route-handlers.mdx"),
  "mutaciones/server-actions": () => import("./lessons/mutaciones/server-actions.mdx"),
  "optimizacion/bundle-y-carga-diferida": () => import("./lessons/optimizacion/bundle-y-carga-diferida.mdx"),
  "optimizacion/imagenes-y-fuentes": () => import("./lessons/optimizacion/imagenes-y-fuentes.mdx"),
  "optimizacion/metadata-y-seo": () => import("./lessons/optimizacion/metadata-y-seo.mdx"),
  "optimizacion/terceros-videos-y-seo-estructurado": () => import("./lessons/optimizacion/terceros-videos-y-seo-estructurado.mdx"),
  "produccion/checklist-de-produccion": () => import("./lessons/produccion/checklist-de-produccion.mdx"),
  "produccion/depuracion-y-devtools": () => import("./lessons/produccion/depuracion-y-devtools.mdx"),
  "produccion/despliegue-y-self-hosting": () => import("./lessons/produccion/despliegue-y-self-hosting.mdx"),
  "produccion/observabilidad": () => import("./lessons/produccion/observabilidad.mdx"),
  "produccion/testing": () => import("./lessons/produccion/testing.mdx"),
  "red/proxy": () => import("./lessons/red/proxy.mdx"),
  "red/redirecciones": () => import("./lessons/red/redirecciones.mdx"),
  "red/runtime-y-after": () => import("./lessons/red/runtime-y-after.mdx"),
  "renderizado/csr": () => import("./lessons/renderizado/csr.mdx"),
  "renderizado/elegir-estrategia": () => import("./lessons/renderizado/elegir-estrategia.mdx"),
  "renderizado/espectro": () => import("./lessons/renderizado/espectro.mdx"),
  "renderizado/isr": () => import("./lessons/renderizado/isr.mdx"),
  "renderizado/ppr": () => import("./lessons/renderizado/ppr.mdx"),
  "renderizado/ssg": () => import("./lessons/renderizado/ssg.mdx"),
  "renderizado/ssr": () => import("./lessons/renderizado/ssr.mdx"),
  "renderizado/streaming": () => import("./lessons/renderizado/streaming.mdx"),
  "seguridad/autenticacion": () => import("./lessons/seguridad/autenticacion.mdx"),
  "seguridad/auth-con-cache-components": () => import("./lessons/seguridad/auth-con-cache-components.mdx"),
  "seguridad/seguridad-de-datos-y-csp": () => import("./lessons/seguridad/seguridad-de-datos-y-csp.mdx"),
};

export async function loadLesson(moduleSlug: string, lessonSlug: string): Promise<MDXContent | null> {
  const load = loaders[`${moduleSlug}/${lessonSlug}`];
  if (!load) return null;
  const mdxModule = await load();
  return mdxModule.default;
}

export const availableLessonKeys = Object.keys(loaders);
