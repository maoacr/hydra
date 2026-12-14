import "server-only";
import { scryptSync, timingSafeEqual } from "node:crypto";

/**
 * "Tabla de usuarios" del laboratorio. Las contraseñas se guardan como hash
 * scrypt con sal, nunca en claro. Contraseña de demostración: hydra2026.
 */
export type Role = "admin" | "lector";

interface UserRecord {
  id: string;
  username: string;
  name: string;
  role: Role;
  salt: string;
  passwordHash: string;
  /** Campo sensible que NUNCA debe llegar al cliente (ver DTO en la DAL). */
  internalNotes: string;
}

const hash = (password: string, salt: string) => scryptSync(password, salt, 32).toString("hex");

const DEMO_PASSWORD = "hydra2026";

const SEED: Omit<UserRecord, "passwordHash">[] = [
  { id: "u_ana", username: "ana", name: "Ana Torres", role: "admin", salt: "s4lt-ana", internalNotes: "Cliente VIP" },
  { id: "u_luis", username: "luis", name: "Luis Pardo", role: "lector", salt: "s4lt-luis", internalNotes: "Pendiente de pago" },
];

const USERS: UserRecord[] = SEED.map((user) => ({ ...user, passwordHash: hash(DEMO_PASSWORD, user.salt) }));

export function findUserById(id: string): UserRecord | undefined {
  return USERS.find((user) => user.id === id);
}

/** Verifica credenciales en tiempo constante. Devuelve el usuario o null. */
export function verifyCredentials(username: string, password: string): UserRecord | null {
  const user = USERS.find((u) => u.username === username.toLowerCase());
  // Se calcula el hash aunque el usuario no exista, para no filtrar por tiempo qué usuarios existen.
  const candidate = Buffer.from(hash(password, user?.salt ?? "s4lt-dummy"), "hex");
  const stored = Buffer.from(user?.passwordHash ?? hash("x", "s4lt-dummy-2"), "hex");
  return user && timingSafeEqual(candidate, stored) ? user : null;
}
