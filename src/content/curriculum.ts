/**
 * Fuente única de verdad del temario.
 *
 * Las páginas, la navegación lateral, el índice de inicio y los enlaces
 * "anterior / siguiente" se derivan de esta estructura. Agregar una lección
 * es: (1) añadirla aquí, (2) crear su .mdx, (3) registrarla en lesson-loaders.
 */

import type { Origin } from "@/lib/origins";

export interface DocReference {
  label: string;
  /** Ruta relativa a https://nextjs.org/docs */
  path: string;
}

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  /** Dónde se produce principalmente lo que enseña la lección. */
  origins?: Origin[];
  /** Slug del laboratorio vivo asociado, si existe. */
  lab?: string;
  docs: DocReference[];
}

export interface Module {
  slug: string;
  title: string;
  tagline: string;
  lessons: Lesson[];
}

export const curriculum: Module[] = [
  {
    slug: "fundamentos",
    title: "Modelo mental del App Router",
    tagline: "Qué ocurre entre una URL y los píxeles, y cómo el sistema de archivos lo describe.",
    lessons: [
      {
        slug: "anatomia-de-una-peticion",
        title: "Anatomía de una petición",
        summary: "El recorrido completo: proxy, resolución de ruta, render de RSC, HTML + RSC payload, hidratación y navegación cliente.",
        minutes: 12,
        origins: ["build", "request", "client"],
        docs: [
          { label: "Server and Client Components", path: "/app/getting-started/server-and-client-components" },
          { label: "Glossary", path: "/app/glossary" },
        ],
      },
      {
        slug: "rutas-y-layouts",
        title: "Rutas, layouts y convenciones de archivos",
        summary: "page, layout, template, loading, error, grupos de rutas, segmentos dinámicos y los tipos PageProps / LayoutProps.",
        minutes: 14,
        docs: [
          { label: "Layouts and Pages", path: "/app/getting-started/layouts-and-pages" },
          { label: "Project Structure", path: "/app/getting-started/project-structure" },
          { label: "Dynamic Segments", path: "/app/api-reference/file-conventions/dynamic-routes" },
        ],
      },
      {
        slug: "rutas-avanzadas",
        title: "Rutas paralelas e interceptadas",
        summary: "Slots con @carpeta, default.tsx, y el patrón de modal con (.)ruta que sobrevive al refresh.",
        minutes: 12,
        docs: [
          { label: "Parallel Routes", path: "/app/api-reference/file-conventions/parallel-routes" },
          { label: "Intercepting Routes", path: "/app/api-reference/file-conventions/intercepting-routes" },
        ],
      },
      {
        slug: "navegacion-y-prefetch",
        title: "Navegación, prefetch y caché del cliente",
        summary: "Link, Partial Prefetching, App Shell, prefetch={true}, useLinkStatus y por qué las navegaciones son instantáneas.",
        minutes: 12,
        origins: ["client"],
        docs: [
          { label: "Linking and Navigating", path: "/app/getting-started/linking-and-navigating" },
          { label: "Prefetching", path: "/app/guides/prefetching" },
          { label: "Instant navigation", path: "/app/guides/instant-navigation" },
        ],
      },
    ],
  },
  {
    slug: "componentes",
    title: "Server y Client Components",
    tagline: "Dónde se ejecuta cada componente, qué cruza la frontera y qué cuesta en el bundle.",
    lessons: [
      {
        slug: "server-components",
        title: "React Server Components a fondo",
        summary: "Qué es el RSC payload, por qué un Server Component no tiene estado ni efectos y cómo se compone con async/await.",
        minutes: 14,
        origins: ["build", "request"],
        docs: [
          { label: "Server and Client Components", path: "/app/getting-started/server-and-client-components" },
        ],
      },
      {
        slug: "frontera-cliente",
        title: "La frontera 'use client'",
        summary: "Serialización de props, el patrón children, providers de contexto, server-only y cómo no inflar el bundle.",
        minutes: 14,
        origins: ["client"],
        docs: [
          { label: "Server and Client Boundary", path: "/app/guides/server-and-client-boundary" },
          { label: "use client", path: "/app/api-reference/directives/use-client" },
        ],
      },
      {
        slug: "hidratacion",
        title: "Hidratación",
        summary: "Cómo React conecta el HTML del servidor con el JS del cliente, qué causa un mismatch y cómo evitar el flash.",
        minutes: 10,
        origins: ["client"],
        lab: "hidratacion",
        docs: [
          { label: "Preventing Flash", path: "/app/guides/preventing-flash-before-hydration" },
        ],
      },
    ],
  },
  {
    slug: "renderizado",
    title: "Patrones de renderizado",
    tagline: "CSR, SSR, SSG, ISR, Streaming y Partial Prerendering: qué son, cuándo ocurren y cómo se expresan hoy.",
    lessons: [
      {
        slug: "espectro",
        title: "Estático y dinámico como un espectro",
        summary: "Por qué Next.js movió la frontera estático/dinámico de la ruta al componente, y el mapa de términos antiguos al modelo actual.",
        minutes: 10,
        origins: ["build", "cache", "request", "client"],
        docs: [
          { label: "Rendering Philosophy", path: "/app/guides/rendering-philosophy" },
          { label: "Caching", path: "/app/getting-started/caching" },
        ],
      },
      {
        slug: "csr",
        title: "CSR · Client-Side Rendering",
        summary: "El navegador construye la UI con JavaScript. Cuándo sigue siendo la elección correcta y cómo hacerlo bien con un Route Handler.",
        minutes: 10,
        origins: ["client"],
        lab: "csr",
        docs: [
          { label: "Client-side data fetching", path: "/app/guides/client-side-data-fetching" },
          { label: "SPAs", path: "/app/guides/single-page-applications" },
        ],
      },
      {
        slug: "ssr",
        title: "SSR · Server-Side Rendering",
        summary: "HTML generado en cada petición. Las Runtime APIs, connection() y por qué hoy el SSR vive dentro de un Suspense.",
        minutes: 12,
        origins: ["request"],
        lab: "ssr",
        docs: [
          { label: "Caching · Runtime APIs", path: "/app/getting-started/caching#working-with-runtime-apis" },
          { label: "connection", path: "/app/api-reference/functions/connection" },
        ],
      },
      {
        slug: "ssg",
        title: "SSG · Static Site Generation",
        summary: "HTML producido en next build. Valores predecibles, use cache con cacheLife('max'), generateStaticParams y static exports.",
        minutes: 10,
        origins: ["build"],
        lab: "ssg",
        docs: [
          { label: "generateStaticParams", path: "/app/api-reference/functions/generate-static-params" },
          { label: "Static Exports", path: "/app/guides/static-exports" },
        ],
      },
      {
        slug: "isr",
        title: "ISR · Incremental Static Regeneration",
        summary: "Estático que se regenera sin redeploy: stale-while-revalidate, revalidación por tiempo y bajo demanda, y parámetros desconocidos.",
        minutes: 14,
        origins: ["build", "cache"],
        lab: "isr",
        docs: [
          { label: "ISR with Cache Components", path: "/app/guides/incremental-static-regeneration-cache-components" },
          { label: "How Revalidation Works", path: "/app/guides/how-revalidation-works" },
        ],
      },
      {
        slug: "streaming",
        title: "Streaming con Suspense",
        summary: "Enviar el HTML por partes: fronteras de Suspense, loading.tsx, orden de llegada, códigos de estado y bots.",
        minutes: 12,
        origins: ["request"],
        lab: "streaming",
        docs: [
          { label: "Streaming", path: "/app/guides/streaming" },
          { label: "loading.js", path: "/app/api-reference/file-conventions/loading" },
        ],
      },
      {
        slug: "ppr",
        title: "Partial Prerendering y Cache Components",
        summary: "Static shell + huecos dinámicos en una sola respuesta. El modelo por defecto de Next.js 16 y cómo maximizar el shell.",
        minutes: 16,
        origins: ["build", "cache", "request"],
        lab: "ppr",
        docs: [
          { label: "Caching · Prerendering", path: "/app/getting-started/caching#prerendering" },
          { label: "Optimizing the static shell", path: "/app/guides/optimizing-the-static-shell" },
          { label: "cacheComponents", path: "/app/api-reference/config/next-config-js/cacheComponents" },
        ],
      },
      {
        slug: "elegir-estrategia",
        title: "Elegir la estrategia correcta",
        summary: "Un árbol de decisión práctico por componente, no por página, con los errores de criterio más comunes.",
        minutes: 8,
        origins: ["build", "cache", "request", "client"],
        lab: "simulador",
        docs: [
          { label: "Keeping pages static", path: "/app/guides/keeping-pages-static" },
        ],
      },
    ],
  },
  {
    slug: "datos-y-cache",
    title: "Datos y caché",
    tagline: "Obtener datos sin cascadas, cachear con intención e invalidar con precisión.",
    lessons: [
      {
        slug: "obtener-datos",
        title: "Obtener datos en el servidor",
        summary: "fetch y ORMs en Server Components, cascadas vs paralelismo, React.cache, preloading y el paso de promesas a use().",
        minutes: 14,
        origins: ["request"],
        lab: "streaming",
        docs: [
          { label: "Fetching Data", path: "/app/getting-started/fetching-data" },
        ],
      },
      {
        slug: "use-cache",
        title: "La directiva 'use cache'",
        summary: "Caché a nivel de datos y de UI, claves de caché, cacheLife, anidamiento y las variantes private y remote.",
        minutes: 16,
        origins: ["cache"],
        lab: "ppr",
        docs: [
          { label: "use cache", path: "/app/api-reference/directives/use-cache" },
          { label: "cacheLife", path: "/app/api-reference/functions/cacheLife" },
          { label: "use cache: private", path: "/app/api-reference/directives/use-cache-private" },
          { label: "use cache: remote", path: "/app/api-reference/directives/use-cache-remote" },
        ],
      },
      {
        slug: "revalidacion",
        title: "Revalidación por tiempo y bajo demanda",
        summary: "cacheTag, revalidateTag(tag, 'max'), updateTag, revalidatePath y refresh: qué invalida cada uno y desde dónde.",
        minutes: 14,
        origins: ["cache"],
        lab: "isr",
        docs: [
          { label: "Revalidating", path: "/app/getting-started/revalidating" },
          { label: "updateTag", path: "/app/api-reference/functions/updateTag" },
          { label: "revalidateTag", path: "/app/api-reference/functions/revalidateTag" },
        ],
      },
      {
        slug: "modelo-anterior",
        title: "El modelo anterior (sin Cache Components)",
        summary: "Para leer y migrar código existente: fetch cache, export const revalidate / dynamic, unstable_cache y getStaticProps.",
        minutes: 10,
        docs: [
          { label: "Caching (Previous Model)", path: "/app/guides/caching-without-cache-components" },
          { label: "Migrating to Cache Components", path: "/app/guides/migrating-to-cache-components" },
        ],
      },
    ],
  },
  {
    slug: "mutaciones",
    title: "Mutaciones",
    tagline: "Escribir datos desde la UI con Server Actions y exponer HTTP con Route Handlers.",
    lessons: [
      {
        slug: "server-actions",
        title: "Server Actions",
        summary: "'use server', formularios progresivos, useActionState, useOptimistic, despacho secuencial y la frontera de seguridad.",
        minutes: 16,
        origins: ["request", "client"],
        lab: "acciones",
        docs: [
          { label: "Mutating Data", path: "/app/getting-started/mutating-data" },
          { label: "Server Actions", path: "/app/guides/server-actions" },
          { label: "Data Security", path: "/app/guides/data-security" },
        ],
      },
      {
        slug: "route-handlers",
        title: "Route Handlers",
        summary: "route.ts, métodos HTTP, NextRequest, GET bajo el modelo de prerender y cuándo preferirlos a una Server Action.",
        minutes: 10,
        origins: ["request"],
        lab: "csr",
        docs: [
          { label: "Route Handlers", path: "/app/getting-started/route-handlers" },
          { label: "Backend for Frontend", path: "/app/guides/backend-for-frontend" },
        ],
      },
    ],
  },
  {
    slug: "red",
    title: "Proxy y runtime",
    tagline: "Código que corre antes de la ruta, después de la respuesta y en qué entorno.",
    lessons: [
      {
        slug: "proxy",
        title: "Proxy (antes Middleware)",
        summary: "proxy.ts, matcher, rewrites, redirects, headers y por qué no es una capa de autorización.",
        minutes: 10,
        origins: ["request"],
        lab: "proxy",
        docs: [
          { label: "Proxy", path: "/app/getting-started/proxy" },
          { label: "proxy.js", path: "/app/api-reference/file-conventions/proxy" },
        ],
      },
      {
        slug: "runtime-y-after",
        title: "Runtimes, after() e instrumentación",
        summary: "Node.js vs Edge, trabajo posterior a la respuesta con after(), instrumentation.ts y variables de entorno.",
        minutes: 10,
        origins: ["request"],
        docs: [
          { label: "after", path: "/app/api-reference/functions/after" },
          { label: "Edge Runtime", path: "/app/api-reference/edge" },
          { label: "Instrumentation", path: "/app/guides/instrumentation" },
        ],
      },
    ],
  },
  {
    slug: "errores",
    title: "Errores y estados",
    tagline: "Fronteras de error, not-found y estados de carga como parte del diseño de la ruta.",
    lessons: [
      {
        slug: "manejo-de-errores",
        title: "Manejo de errores",
        summary: "Errores esperados vs inesperados, error.tsx, global-error, catchError, notFound, forbidden y unauthorized.",
        minutes: 12,
        docs: [
          { label: "Error Handling", path: "/app/getting-started/error-handling" },
          { label: "catchError", path: "/app/api-reference/functions/catchError" },
        ],
      },
    ],
  },
  {
    slug: "optimizacion",
    title: "Optimización",
    tagline: "Imágenes, fuentes, metadata y JavaScript: lo que separa una app correcta de una rápida.",
    lessons: [
      {
        slug: "imagenes-y-fuentes",
        title: "Imágenes y fuentes",
        summary: "next/image (tamaños, priority, sizes), next/font y cómo ambos eliminan layout shift.",
        minutes: 10,
        docs: [
          { label: "Image Optimization", path: "/app/getting-started/images" },
          { label: "Font Optimization", path: "/app/getting-started/fonts" },
        ],
      },
      {
        slug: "metadata-y-seo",
        title: "Metadata, OG images y SEO",
        summary: "metadata estática, generateMetadata, archivos especiales (sitemap, robots, opengraph-image) y metadata en streaming.",
        minutes: 10,
        docs: [
          { label: "Metadata and OG images", path: "/app/getting-started/metadata-and-og-images" },
          { label: "generateMetadata", path: "/app/api-reference/functions/generate-metadata" },
        ],
      },
      {
        slug: "bundle-y-carga-diferida",
        title: "Bundle y carga diferida",
        summary: "next/dynamic, React.lazy, optimizePackageImports, Script y cómo auditar el JavaScript que envías.",
        minutes: 10,
        origins: ["client"],
        docs: [
          { label: "Lazy Loading", path: "/app/guides/lazy-loading" },
          { label: "Package Bundling", path: "/app/guides/package-bundling" },
          { label: "Scripts", path: "/app/guides/scripts" },
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Consultas puras sobre el temario (sin efectos, fáciles de testear).
// ---------------------------------------------------------------------------

export interface LessonRef {
  module: Module;
  lesson: Lesson;
  moduleIndex: number;
}

/** Lista plana en orden de lectura; base para anterior/siguiente. */
export const lessonSequence: LessonRef[] = curriculum.flatMap((mod, moduleIndex) =>
  mod.lessons.map((lesson) => ({ module: mod, lesson, moduleIndex })),
);

export function lessonHref(moduleSlug: string, lessonSlug: string): string {
  return `/modulos/${moduleSlug}/${lessonSlug}`;
}

export function findModule(moduleSlug: string): Module | undefined {
  return curriculum.find((m) => m.slug === moduleSlug);
}

export function findLesson(moduleSlug: string, lessonSlug: string): LessonRef | undefined {
  return lessonSequence.find((ref) => ref.module.slug === moduleSlug && ref.lesson.slug === lessonSlug);
}

export function adjacentLessons(moduleSlug: string, lessonSlug: string) {
  const index = lessonSequence.findIndex(
    (ref) => ref.module.slug === moduleSlug && ref.lesson.slug === lessonSlug,
  );
  return {
    previous: index > 0 ? lessonSequence[index - 1] : undefined,
    next: index >= 0 && index < lessonSequence.length - 1 ? lessonSequence[index + 1] : undefined,
  };
}

export const totalMinutes = lessonSequence.reduce((sum, ref) => sum + ref.lesson.minutes, 0);

export const DOCS_BASE_URL = "https://nextjs.org/docs";
