import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Sesión "stateless" del laboratorio: el payload viaja en una cookie
 * firmada con HMAC-SHA256. El servidor no guarda nada; verifica la firma
 * y la caducidad en cada petición.
 *
 * En producción usa una librería probada (iron-session, jose) como
 * recomienda la documentación. Esto es didáctico y deliberadamente mínimo.
 */

const COOKIE_NAME = "lab-sesion";
const MAX_AGE_SECONDS = 60 * 60 * 2; // 2 horas

/**
 * El secreto debe venir del entorno (openssl rand -base64 32).
 * El valor por defecto solo existe para que el laboratorio funcione sin
 * configuración; jamás hagas esto con datos reales.
 */
const SECRET = process.env.LAB_SESSION_SECRET ?? "hydra-solo-para-el-laboratorio";

export interface SessionPayload {
  userId: string;
  /** Caducidad en epoch ms. */
  expiresAt: number;
}

function sign(value: string): string {
  return createHmac("sha256", SECRET).update(value).digest("base64url");
}

function encode(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

function decode(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = Buffer.from(sign(body));
  const received = Buffer.from(signature);
  // Comparación en tiempo constante: no filtra cuántos caracteres coinciden.
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (typeof payload.userId !== "string" || typeof payload.expiresAt !== "number") return null;
    return payload.expiresAt > Date.now() ? payload : null;
  } catch {
    return null;
  }
}

/** Crea la sesión. Solo desde Server Actions o Route Handlers. */
export async function createSession(userId: string): Promise<void> {
  const expiresAt = Date.now() + MAX_AGE_SECONDS * 1000;
  (await cookies()).set(COOKIE_NAME, encode({ userId, expiresAt }), {
    httpOnly: true, // inaccesible para JavaScript del navegador
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** Lee y verifica la sesión de la petición actual. */
export async function readSession(): Promise<SessionPayload | null> {
  return decode((await cookies()).get(COOKIE_NAME)?.value);
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}
