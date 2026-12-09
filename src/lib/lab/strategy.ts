import type { Origin } from "@/lib/origins";

/**
 * Árbol de decisión de la lección "Elegir la estrategia correcta",
 * expresado como función pura: entradas → recomendación.
 * Sin dependencias de React, para poder testearlo de forma aislada.
 */

export type Freshness = "exacto" | "tolerante" | "edicion" | "deploy";
export type Audience = "todos" | "usuario" | "derivado";

export interface StrategyInput {
  browserOnly: boolean;
  live: boolean;
  audience: Audience;
  freshness: Freshness;
}

export interface Recommendation {
  pattern: string;
  origins: Origin[];
  rationale: string;
  code: string;
  watchOut: string;
}

export function recommendStrategy(input: StrategyInput): Recommendation {
  if (input.browserOnly) return CLIENT_ONLY;
  if (input.live) return LIVE_CLIENT;
  if (input.audience === "usuario") return PER_REQUEST_USER;
  if (input.audience === "derivado") return REQUEST_PLUS_CACHE;

  switch (input.freshness) {
    case "exacto":
      return PER_REQUEST_FRESH;
    case "tolerante":
      return TIME_BASED_CACHE;
    case "edicion":
      return ON_DEMAND_CACHE;
    case "deploy":
      return STATIC_BUILD;
  }
}

export interface Preset {
  label: string;
  input: StrategyInput;
}

export const PRESETS: Preset[] = [
  { label: "Carrito de compra", input: { browserOnly: false, live: false, audience: "usuario", freshness: "exacto" } },
  { label: "Post de blog en un CMS", input: { browserOnly: false, live: false, audience: "todos", freshness: "edicion" } },
  { label: "Cotización bursátil", input: { browserOnly: false, live: true, audience: "todos", freshness: "exacto" } },
  { label: "Stock en una venta flash", input: { browserOnly: false, live: false, audience: "todos", freshness: "exacto" } },
  { label: "Página de precios", input: { browserOnly: false, live: false, audience: "todos", freshness: "deploy" } },
  { label: "Catálogo según idioma", input: { browserOnly: false, live: false, audience: "derivado", freshness: "tolerante" } },
  { label: "Mapa con tu ubicación", input: { browserOnly: true, live: false, audience: "usuario", freshness: "exacto" } },
  { label: "Clima de la ciudad", input: { browserOnly: false, live: false, audience: "todos", freshness: "tolerante" } },
];

// ---------------------------------------------------------------------------
// Recomendaciones
// ---------------------------------------------------------------------------

const CLIENT_ONLY: Recommendation = {
  pattern: "CSR en un Client Component",
  origins: ["client"],
  rationale: "El dato no existe en el servidor: solo el navegador puede obtenerlo. Renderiza un fallback estable en el servidor y resuelve en un efecto.",
  code: `"use client";
import { useEffect, useState } from "react";

export function MiUbicacion() {
  const [coords, setCoords] = useState<GeolocationCoordinates | null>(null);
  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => setCoords(pos.coords));
  }, []);
  return coords ? <Mapa coords={coords} /> : <MapaSkeleton />;
}`,
  watchOut: "Si el componente toca window al importarse, cárgalo con next/dynamic y ssr: false desde un Client Component.",
};

const LIVE_CLIENT: Recommendation = {
  pattern: "Valor inicial del servidor + actualización en el cliente",
  origins: ["request", "client"],
  rationale: "Debe cambiar en pantalla sin recargar. El servidor entrega un primer valor (sin pantalla vacía) y el cliente lo mantiene vivo con polling, SWR o WebSockets.",
  code: `// page.tsx (Server Component)
<Suspense fallback={<CotizacionSkeleton />}>
  <CotizacionInicial />
</Suspense>

async function CotizacionInicial() {
  const inicial = await getCotizacion(); // sin caché: dato de ahora
  return <CotizacionEnVivo inicial={inicial} />;
}

// cotizacion-en-vivo.tsx
"use client";
export function CotizacionEnVivo({ inicial }: { inicial: Cotizacion }) {
  const { data } = useSWR("/api/cotizacion", fetcher, {
    fallbackData: inicial,
    refreshInterval: 2000,
  });
  return <Precio valor={data.precio} />;
}`,
  watchOut: "No uses cacheLife('seconds') para simular tiempo real: saca el resultado del prerender y sigue sin actualizar la pantalla.",
};

const PER_REQUEST_USER: Recommendation = {
  pattern: "Render por petición dentro de <Suspense>",
  origins: ["request"],
  rationale: "Depende de quién pide. Lee la Runtime API en el componente más profundo posible y envuélvelo en Suspense para que el resto siga en el static shell.",
  code: `export default function Page() {
  return (
    <>
      <Cabecera /> {/* shell */}
      <Suspense fallback={<CarritoSkeleton />}>
        <Carrito />
      </Suspense>
    </>
  );
}

async function Carrito() {
  const sesion = (await cookies()).get("sesion")?.value;
  const items = await getCarrito(sesion);
  return <ResumenCarrito items={items} />;
}`,
  watchOut: "Nunca leas cookies() dentro de 'use cache'. Si quieres cachear algo de esto, extrae el valor y pásalo como argumento.",
};

const REQUEST_PLUS_CACHE: Recommendation = {
  pattern: "Lectura por petición + trabajo cacheado por valor derivado",
  origins: ["request", "cache"],
  rationale: "Lo costoso no depende del usuario sino de un valor derivado (idioma, plan, región). Léelo en la petición y pásalo como argumento: habrá una entrada de caché por valor, compartida entre usuarios.",
  code: `async function CatalogoParaTi() {
  const idioma = (await cookies()).get("idioma")?.value ?? "es";
  return <Catalogo idioma={idioma} />;
}

async function Catalogo({ idioma }: { idioma: string }) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogo");
  return <Lista items={await getCatalogo(idioma)} />;
}

// En la página: <Suspense fallback={…}><CatalogoParaTi /></Suspense>`,
  watchOut: "El valor derivado forma parte de la clave de caché: evita derivar valores de alta cardinalidad (ids de usuario) o la caché no servirá de nada.",
};

const PER_REQUEST_FRESH: Recommendation = {
  pattern: "Consulta sin caché por petición",
  origins: ["request"],
  rationale: "Es igual para todos pero debe ser exacto en este momento. No lo caches: consúltalo en la petición, aislado en su propia frontera.",
  code: `async function Stock({ productoId }: { productoId: string }) {
  await connection(); // si la consulta no usa una Runtime API
  const unidades = await db.stock.count({ where: { productoId } });
  return <p>{unidades} unidades disponibles</p>;
}

// <Suspense fallback={<StockSkeleton />}><Stock productoId={id} /></Suspense>`,
  watchOut: "Cada visita pega a la base de datos. Si la carga es alta, plantéate un caché muy corto en el origen de datos, no en el render.",
};

const TIME_BASED_CACHE: Recommendation = {
  pattern: "ISR por tiempo: 'use cache' + cacheLife",
  origins: ["cache"],
  rationale: "Cambia, pero tolera minutos u horas de retraso y no tienes un evento que avise. Un perfil de cacheLife acorde al ritmo del dato.",
  code: `export async function getClima(ciudad: string) {
  "use cache";
  cacheLife("hours"); // stale 5 min · revalidate 1 h · expire 1 día
  cacheTag("clima", \`clima-\${ciudad}\`);
  const res = await fetch(\`https://api.clima.example/\${ciudad}\`);
  return res.json();
}`,
  watchOut: "Llama a cacheLife en cada ámbito con 'use cache'. Sin él se aplica 'default' y el comportamiento queda implícito.",
};

const ON_DEMAND_CACHE: Recommendation = {
  pattern: "Caché larga + revalidación bajo demanda",
  origins: ["build", "cache"],
  rationale: "Solo cambia cuando alguien edita. Mantenlo en el static shell con cacheLife('max') y regenéralo exactamente cuando cambie, desde un webhook o una Server Action.",
  code: `export async function getPost(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("posts", \`post-\${slug}\`);
  return cms.getPost(slug);
}

// app/api/webhooks/cms/route.ts
export async function POST(req: Request) {
  const { slug } = await req.json();
  revalidateTag(\`post-\${slug}\`, "max");
  return Response.json({ ok: true });
}`,
  watchOut: "Protege el webhook con un secreto. Desde una Server Action donde el editor debe ver su cambio, usa updateTag.",
};

const STATIC_BUILD: Recommendation = {
  pattern: "Estático (SSG)",
  origins: ["build"],
  rationale: "Solo cambia con cada deploy. Código predecible: Next.js lo prerenderiza sin que hagas nada.",
  code: `import planes from "./planes.json";

export default function Precios() {
  return <TablaDePrecios planes={planes} />;
}`,
  watchOut: "Si aparece un Date.now() o un fetch sin caché, dejará de ser estático: Next.js te avisará en desarrollo.",
};
