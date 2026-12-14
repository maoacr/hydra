import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Entrada a Draft Mode, como la llamaría un CMS al pulsar "Previsualizar":
 *   /api/lab/draft?secret=…&slug=/lab/draft
 *
 * Valida el secreto y el destino antes de activar la cookie. En el
 * laboratorio el secreto tiene un valor por defecto para que funcione sin
 * configuración; en una app real vendría solo de una variable de entorno.
 */
const SECRET = process.env.LAB_DRAFT_SECRET ?? "hydra-preview";
const ALLOWED_SLUGS = new Set(["/lab/draft"]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") ?? "/lab/draft";

  if (searchParams.get("secret") !== SECRET) {
    return new Response("Token inválido", { status: 401 });
  }
  // Solo destinos conocidos: evita una redirección abierta.
  if (!ALLOWED_SLUGS.has(slug)) {
    return new Response("Slug inválido", { status: 401 });
  }

  (await draftMode()).enable(); // cookie __prerender_bypass
  redirect(slug);
}
