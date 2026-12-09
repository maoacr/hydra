import { connection } from "next/server";
import { shortId, sleep } from "@/lib/lab/timing";

/**
 * Endpoint del laboratorio CSR.
 *
 * Con Cache Components, un GET se prerenderiza igual que una página si no
 * accede a nada dinámico. connection() declara que debe ejecutarse en cada
 * petición: sin esa línea, la hora quedaría congelada en el build.
 */
export async function GET() {
  await connection();
  await sleep(700); // latencia simulada de una API real

  return Response.json(
    { generatedAt: new Date().toISOString(), requestId: shortId() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
