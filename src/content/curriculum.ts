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
      {
        slug: "estilos",
        title: "Estilos: Tailwind, CSS Modules y CSS-in-JS",
        summary: "Cómo se cargan y ordenan los estilos, cuándo usar cada enfoque y por qué CSS-in-JS choca con los Server Components.",
        minutes: 10,
        docs: [
          { label: "CSS", path: "/app/getting-started/css" },
          { label: "CSS-in-JS", path: "/app/guides/css-in-js" },
          { label: "Sass", path: "/app/guides/sass" },
        ],
      },
      {
        slug: "configuracion-y-entorno",
        title: "Configuración y variables de entorno",
        summary: "next.config.ts esencial, orden de carga de .env, NEXT_PUBLIC en el build, TypeScript con typedRoutes y Turbopack.",
        minutes: 12,
        docs: [
          { label: "Environment Variables", path: "/app/guides/environment-variables" },
          { label: "next.config.js", path: "/app/api-reference/config/next-config-js" },
          { label: "TypeScript", path: "/app/api-reference/config/typescript" },
          { label: "Turbopack", path: "/app/api-reference/turbopack" },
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
        slug: "draft-mode",
        title: "Draft Mode: previsualizar contenido del CMS",
        summary: "Saltarse todas las cachés solo para editores: activar con un Route Handler protegido, leerlo dentro de use cache y salir.",
        minutes: 10,
        origins: ["request"],
        lab: "draft",
        docs: [
          { label: "Draft Mode", path: "/app/guides/draft-mode" },
          { label: "draftMode", path: "/app/api-reference/functions/draft-mode" },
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
        slug: "formularios",
        title: "Formularios a fondo",
        summary: "Validación con esquema, errores por campo, useFormStatus, bind, varias acciones por formulario y next/form para búsquedas.",
        minutes: 12,
        origins: ["request", "client"],
        lab: "acciones",
        docs: [
          { label: "Forms", path: "/app/guides/forms" },
          { label: "Form component", path: "/app/api-reference/components/form" },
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
    slug: "seguridad",
    title: "Autenticación y seguridad",
    tagline: "Quién es el usuario, qué puede ver y cómo evitar que tus datos salgan de donde deben.",
    lessons: [
      {
        slug: "autenticacion",
        title: "Autenticación: sesiones y Data Access Layer",
        summary: "Login con Server Actions, sesiones en cookies firmadas, verificación en la DAL, DTOs y por qué Proxy solo hace comprobaciones optimistas.",
        minutes: 16,
        origins: ["request"],
        lab: "autenticacion",
        docs: [
          { label: "Authentication", path: "/app/guides/authentication" },
          { label: "Data Security", path: "/app/guides/data-security" },
        ],
      },
      {
        slug: "auth-con-cache-components",
        title: "Autenticación con Cache Components",
        summary: "Leer la sesión sin romper el static shell, use cache: private, compartir el usuario con use() y cachear datos por usuario sin filtrarlos.",
        minutes: 14,
        origins: ["request", "cache"],
        lab: "autenticacion",
        docs: [
          { label: "Authentication with Cache Components", path: "/app/guides/authentication-with-cache-components" },
          { label: "use cache: private", path: "/app/api-reference/directives/use-cache-private" },
        ],
      },
      {
        slug: "seguridad-de-datos-y-csp",
        title: "Seguridad de datos y Content Security Policy",
        summary: "Taint APIs, server-only, origen de las Server Actions, CSP con nonces (y su choque con PPR) y SRI como alternativa estática.",
        minutes: 14,
        origins: ["request"],
        docs: [
          { label: "Data Security", path: "/app/guides/data-security" },
          { label: "Content Security Policy", path: "/app/guides/content-security-policy" },
          { label: "taint", path: "/app/api-reference/config/next-config-js/taint" },
        ],
      },
    ],
  },
  {
    slug: "experiencia",
    title: "Experiencia de usuario avanzada",
    tagline: "Estado que vive en la URL, páginas que recuerdan, transiciones con significado y contenido en varios idiomas.",
    lessons: [
      {
        slug: "estado-en-la-url",
        title: "Estado en la URL y hooks de navegación",
        summary: "searchParams como estado compartible: filtros, búsqueda y paginación con useSearchParams, useRouter, next/form y Suspense.",
        minutes: 14,
        origins: ["request", "client"],
        lab: "url",
        docs: [
          { label: "useSearchParams", path: "/app/api-reference/functions/use-search-params" },
          { label: "useRouter", path: "/app/api-reference/functions/use-router" },
          { label: "useParams", path: "/app/api-reference/functions/use-params" },
        ],
      },
      {
        slug: "activity-y-estado-de-ui",
        title: "Activity: páginas que conservan su estado",
        summary: "Cómo Next.js oculta en vez de desmontar las rutas visitadas, qué se preserva, cuándo reiniciarlo y bfcacheId.",
        minutes: 10,
        origins: ["client"],
        lab: "transiciones",
        docs: [
          { label: "Preserving UI State", path: "/app/guides/preserving-ui-state" },
          { label: "useRouter (bfcacheId)", path: "/app/api-reference/functions/use-router" },
        ],
      },
      {
        slug: "view-transitions",
        title: "View Transitions",
        summary: "Elementos compartidos que se transforman entre rutas, revelado de Suspense y navegación direccional con transitionTypes.",
        minutes: 12,
        origins: ["client"],
        lab: "transiciones",
        docs: [
          { label: "View Transitions", path: "/app/guides/view-transitions" },
          { label: "Link transitionTypes", path: "/app/api-reference/components/link" },
        ],
      },
      {
        slug: "internacionalizacion",
        title: "Internacionalización",
        summary: "Rutas por idioma, negociación con Accept-Language en Proxy, diccionarios en el servidor y next/root-params.",
        minutes: 12,
        origins: ["build", "request"],
        lab: "i18n",
        docs: [
          { label: "Internationalization", path: "/app/guides/internationalization" },
          { label: "next/root-params", path: "/app/api-reference/functions/next-root-params" },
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
        slug: "redirecciones",
        title: "Redirecciones y reescrituras",
        summary: "redirect, permanentRedirect, redirects y rewrites en la config, Proxy y useRouter: cuál usar y cómo escalar a miles.",
        minutes: 10,
        origins: ["request"],
        docs: [
          { label: "Redirecting", path: "/app/guides/redirecting" },
          { label: "redirects", path: "/app/api-reference/config/next-config-js/redirects" },
          { label: "rewrites", path: "/app/api-reference/config/next-config-js/rewrites" },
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
      {
        slug: "terceros-videos-y-seo-estructurado",
        title: "Terceros, vídeos y datos estructurados",
        summary: "@next/third-parties, vídeo propio y embebido, JSON-LD seguro y cómo cargar scripts externos sin pagar en rendimiento.",
        minutes: 8,
        origins: ["client"],
        docs: [
          { label: "Third Party Libraries", path: "/app/guides/third-party-libraries" },
          { label: "Videos", path: "/app/guides/videos" },
          { label: "JSON-LD", path: "/app/guides/json-ld" },
        ],
      },
    ],
  },
  {
    slug: "produccion",
    title: "Calidad y producción",
    tagline: "Probar, depurar, desplegar y observar: lo que pasa después de que funciona en tu máquina.",
    lessons: [
      {
        slug: "testing",
        title: "Testing en Next.js",
        summary: "Unitario, de componentes, de integración y E2E; qué se puede probar con Vitest y por qué los Server Components async van a Playwright.",
        minutes: 14,
        docs: [
          { label: "Testing", path: "/app/guides/testing" },
          { label: "Vitest", path: "/app/guides/testing/vitest" },
          { label: "Playwright", path: "/app/guides/testing/playwright" },
        ],
      },
      {
        slug: "depuracion-y-devtools",
        title: "Depuración, DevTools y agentes",
        summary: "Next.js DevTools, Request Insights, depurar el servidor con --inspect, el endpoint MCP y documentación para agentes.",
        minutes: 10,
        docs: [
          { label: "Debugging", path: "/app/guides/debugging" },
          { label: "DevTools", path: "/app/guides/devtools" },
          { label: "Request Insights", path: "/app/guides/request-insights" },
          { label: "MCP", path: "/app/guides/mcp" },
        ],
      },
      {
        slug: "despliegue-y-self-hosting",
        title: "Despliegue y self-hosting",
        summary: "Vercel, Node.js, Docker y adapters; caché con varias instancias, clave de Server Actions, version skew y streaming detrás de un proxy.",
        minutes: 16,
        origins: ["build", "cache", "request"],
        docs: [
          { label: "Deploying", path: "/app/getting-started/deploying" },
          { label: "Self-Hosting", path: "/app/guides/self-hosting" },
          { label: "Deploying to Platforms", path: "/app/guides/deploying-to-platforms" },
        ],
      },
      {
        slug: "observabilidad",
        title: "Observabilidad: Web Vitals, analítica y OpenTelemetry",
        summary: "useReportWebVitals, métricas propias, spans automáticos de Next.js y cómo exportarlos con @vercel/otel.",
        minutes: 10,
        docs: [
          { label: "Analytics", path: "/app/guides/analytics" },
          { label: "OpenTelemetry", path: "/app/guides/open-telemetry" },
          { label: "Instrumentation", path: "/app/guides/instrumentation" },
        ],
      },
      {
        slug: "checklist-de-produccion",
        title: "Checklist de producción",
        summary: "Lo que revisar antes de lanzar: rendimiento, seguridad, accesibilidad, SEO, errores y tipos, ordenado por impacto.",
        minutes: 8,
        docs: [
          { label: "Production Checklist", path: "/app/guides/production-checklist" },
        ],
      },
    ],
  },
  {
    slug: "arquitectura",
    title: "Arquitectura y casos especiales",
    tagline: "Varias marcas en una app, varias apps en un dominio, trabajo en segundo plano, modo offline y migraciones.",
    lessons: [
      {
        slug: "multi-tenant-y-multi-zones",
        title: "Multi-tenant y Multi-Zones",
        summary: "Una app para muchos clientes por subdominio, y muchas apps bajo un dominio con assetPrefix y rewrites.",
        minutes: 12,
        origins: ["request"],
        docs: [
          { label: "Multi-tenant", path: "/app/guides/multi-tenant" },
          { label: "Multi-zones", path: "/app/guides/multi-zones" },
        ],
      },
      {
        slug: "background-jobs",
        title: "Trabajo en segundo plano",
        summary: "after() para lo prescindible y Workflow SDK para lo que no puede perderse: reintentos, pasos y reanudación.",
        minutes: 10,
        origins: ["request"],
        docs: [
          { label: "Background Jobs", path: "/app/guides/background-jobs" },
          { label: "after", path: "/app/api-reference/functions/after" },
        ],
      },
      {
        slug: "pwa-y-offline",
        title: "PWA y modo offline",
        summary: "Manifest, service worker y notificaciones push; useOffline para navegaciones y Server Actions que esperan a la red.",
        minutes: 10,
        origins: ["client"],
        docs: [
          { label: "Progressive Web Apps", path: "/app/guides/progressive-web-apps" },
          { label: "Offline support", path: "/app/guides/offline-support" },
          { label: "useOffline", path: "/app/api-reference/functions/use-offline" },
        ],
      },
      {
        slug: "migraciones",
        title: "Migrar y actualizar",
        summary: "De Pages Router a App Router paso a paso, convivencia de ambos routers, codemods y actualizaciones de versión con agentes.",
        minutes: 14,
        docs: [
          { label: "App Router Migration", path: "/app/guides/migrating/app-router-migration" },
          { label: "Upgrading to v16", path: "/app/guides/upgrading/version-16" },
          { label: "Codemods", path: "/app/guides/upgrading/codemods" },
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
