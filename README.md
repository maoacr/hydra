# Hydra · Next.js en profundidad

Un laboratorio para desarrolladores que ya dominan React y quieren entender Next.js por dentro: App Router, Server Components y **todos los patrones de renderizado** (CSR, SSR, SSG, ISR, Streaming y Partial Prerendering), explicados a partir de la documentación oficial y **ejecutándose en vivo** en esta misma aplicación.

> El nombre: cada patrón de renderizado es una cabeza distinta del mismo animal, y todas terminan en la *hidratación*.

## Puesta en marcha

```bash
npm install
npm run dev          # http://localhost:3000
```

Para observar la caché tal como se comporta en producción (ISR, `revalidateTag`, prefetch):

```bash
npm run build && npm run start
```

Requiere Node.js 20.9+. Stack: Next.js 16.5 (Turbopack, Cache Components y Partial Prefetching activados), React 19, Tailwind CSS 4, MDX, Vitest. Interfaz en dark mode con la paleta de Next.js (negro y grises Geist).

## Qué contiene

| Zona | Ruta | Qué es |
| --- | --- | --- |
| Temario | `/modulos` | 12 módulos y 49 lecciones en MDX, con diagramas de línea de tiempo, retos y autoevaluaciones |
| Laboratorios | `/lab` | 15 rutas reales (renderizado, caché, Server Actions, autenticación, estado en la URL, Activity y View Transitions, Draft Mode, i18n, Proxy…) con su propio código fuente visible |
| Simulador | `/lab/simulador` | Árbol de decisión interactivo: describe un fragmento de UI y propone origen y código |
| Tu progreso | `/progreso` | Lecciones completadas, aciertos en quizzes y labs visitados; exportar, importar y borrar |

### Progreso sin cuentas

El progreso se guarda solo, en `localStorage`, sin login ni servidor:

- **Lecciones:** se registran al abrirlas y se marcan como completadas al llegar al final (o a mano).
- **Quizzes:** las respuestas se conservan entre recargas.
- **Laboratorios:** se marcan como visitados.
- **Inicio:** el botón principal pasa a "Continuar donde lo dejaste".
- **Pestañas:** el progreso se sincroniza entre pestañas abiertas (evento `storage`).
- **Otro navegador:** desde `/progreso` se exporta un JSON y se importa en el otro.

Implementación en `src/lib/progress/`: esquema versionado y validado, transiciones puras, un store externo para `useSyncExternalStore` que depende de una interfaz de almacenamiento (inyectable en tests) y hooks para Client Components. En el SSR se usa un progreso vacío, así que no hay mismatches de hidratación.

Cada laboratorio muestra un **sello de render**: la hora exacta en que se produjo su HTML y su origen (BUILD, CACHÉ, PETICIÓN o CLIENTE). Comparar sellos entre recargas es la forma más rápida de entender un patrón.

## Arquitectura

```
src/
├── app/
│   ├── modulos/[modulo]/[leccion]/page.tsx  # SSG con generateStaticParams; carga el MDX
│   ├── lab/<patrón>/                         # un laboratorio por patrón (rutas reales)
│   └── api/lab/reloj/route.ts                # Route Handler del laboratorio CSR
├── content/
│   ├── curriculum.ts        # fuente única de verdad del temario
│   ├── labs.ts              # registro de laboratorios
│   ├── lesson-loaders.ts    # mapa lección → módulo MDX (generado en predev/prebuild)
│   └── lessons/**.mdx       # contenido
├── components/
│   ├── lesson/              # Callout, Quiz, Timeline, LabLink… (disponibles en MDX)
│   └── lab/                 # LabFrame, RefreshButton, OriginOverlay…
├── lib/
│   ├── origins.ts           # el eje conceptual: build | cache | request | client
│   ├── timelines.ts         # modelos de las líneas de tiempo (datos puros)
│   └── lab/                 # utilidades y "bases de datos" de los laboratorios
├── generated/               # código resaltado de los labs (se genera en predev/prebuild)
├── mdx-components.tsx
└── proxy.ts                 # Proxy (antes middleware) del laboratorio de Proxy
```

### Decisiones y por qué

- **Datos separados de la presentación (SRP).** El temario, los laboratorios, las líneas de tiempo y el árbol de decisión del simulador son datos o funciones puras (`curriculum.ts`, `labs.ts`, `timelines.ts`, `strategy.ts`). Los componentes solo los presentan. Por eso `recommendStrategy` se puede testear sin React.
- **Abierto a extensión (OCP).** Añadir una lección es añadir una entrada en `curriculum.ts` y su `.mdx`; el registro de lecciones (`scripts/generate-lesson-loaders.mjs`), la navegación, el índice, anterior/siguiente y la metadata se derivan solos. Un laboratorio nuevo se compone con `LabFrame` sin modificarlo.
- **Componentes con una sola razón para cambiar.** `CurriculumTree` es puro y se usa tanto en el static shell como dentro de la isla cliente que resalta la lección activa (`ActiveCurriculumNav`), en lugar de duplicar la lista.
- **Fronteras cliente mínimas.** Solo son Client Components los que necesitan estado o APIs del navegador (quiz, sello de render, simulador, controles). Todo lo demás es Server Component y no envía JavaScript.
- **El sitio practica lo que enseña.** Cache Components está activado globalmente; las lecciones son SSG, los labs usan `'use cache'`, `cacheTag`, `updateTag`, Suspense y Server Actions reales, y la salida de `next build` muestra los símbolos `○` / `◐` que explican las lecciones.
- **Sin dependencias de red en el build.** Fuentes auto-alojadas con Fontsource y código resaltado con Shiki en tiempo de compilación.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Genera el registro de lecciones y el código resaltado de los labs, y arranca el servidor de desarrollo |
| `npm run build` | Ídem y compila para producción |
| `npm run lint` | ESLint (incluye las reglas de React Compiler / hooks) |
| `npm run typecheck` | Comprobación de tipos con `tsc` |
| `npm test` | Tests unitarios (Vitest) de la capa de progreso |

## Variables de entorno (opcionales)

Los laboratorios funcionan sin configuración. En un despliegue propio conviene definir:

| Variable | Para qué |
| --- | --- |
| `LAB_SESSION_SECRET` | Secreto de firma de la sesión del laboratorio de autenticación (`openssl rand -base64 32`) |
| `LAB_DRAFT_SECRET` | Secreto del enlace de Draft Mode (por defecto `hydra-preview`, visible en el propio laboratorio) |

Los datos de los laboratorios de Server Actions, autenticación y Draft Mode viven en memoria del servidor a propósito: se reinician al reiniciar el proceso y, en serverless, pueden no compartirse entre instancias.

## Cómo usarlo para estudiar

1. Lee una lección del módulo 03 (Patrones de renderizado).
2. Abre su laboratorio, recarga y compara los sellos.
3. Haz el **reto práctico** de la lección sobre los archivos del laboratorio con `npm run dev` abierto.
4. Ejecuta `npm run build` y contrasta la tabla de rutas con lo que leíste.

El contenido se basa en la documentación oficial de Next.js 16.5 (`https://nextjs.org/docs`); la misma documentación viene incluida en `node_modules/next/dist/docs/` y cada lección enlaza sus páginas de referencia.
