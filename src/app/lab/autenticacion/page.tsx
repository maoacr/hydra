import { Suspense } from "react";
import type { Metadata } from "next";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RenderStamp } from "@/components/render-stamp";
import { getShellStamp } from "@/lib/lab/build-stamp";
import { getCurrentUser, getMyNotes } from "@/lib/lab/auth/dal";
import { addNote, login, logout } from "./actions";
import { LoginForm, NoteForm } from "./forms";

export const metadata: Metadata = { title: "Lab · Autenticación" };

/**
 * El encabezado es static shell (BUILD). Todo lo que depende de la sesión
 * vive dentro de <Suspense>: leer cookies() fuera de una frontera sería un
 * error de build con Cache Components.
 */
export default async function AuthLab() {
  const shellStamp = await getShellStamp();

  return (
    <LabFrame
      slug="autenticacion"
      intro={
        <p>
          Una sesión firmada en una cookie <C>httpOnly</C>, una Data Access Layer que convierte la sesión en un usuario y
          notas privadas cacheadas por usuario. Entra como <C>ana</C> o <C>luis</C> con la contraseña <C>hydra2026</C>. Las
          notas viven en memoria del servidor: en serverless pueden reiniciarse entre visitas.
        </p>
      }
      observe={[
        <>El sello BUILD no cambia al entrar o salir: la sesión no rompe el static shell, solo el bloque de la derecha depende de ella.</>,
        <>
          Cada usuario ve solo sus notas. La función que lee las notas no se exporta: nadie puede pedir las de otro id.
        </>,
        <>
          El usuario que llega a la UI es un DTO con <C>id</C>, <C>name</C> y <C>role</C>; el hash de la contraseña y las notas
          internas nunca salen de la DAL.
        </>,
      ]}
      verify={[
        <>
          DevTools → Application → Cookies: <C>lab-sesion</C> es <C>httpOnly</C>. Modifica un carácter y recarga: la firma
          deja de coincidir y la sesión desaparece.
        </>,
        <>
          Con sesión iniciada, observa los datos que viajan al navegador: el usuario llega como <C>{"{ id, name, role }"}</C>.
          El hash de la contraseña y las notas internas solo aparecen en el código fuente de abajo, nunca como datos.
        </>,
        <>Entra como ana en una ventana y como luis en otra de incógnito: las notas no se mezclan aunque compartan caché del servidor.</>,
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <RenderStamp origin="build" label="Static shell" generatedAt={shellStamp} />
        <Suspense fallback={<div className="skeleton h-48 w-full" aria-label="Leyendo la sesión" />}>
          <AccountPanel />
        </Suspense>
      </div>
    </LabFrame>
  );
}

async function AccountPanel() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <section aria-labelledby="login-title" className="rounded-lg border border-rule p-5">
        <h2 id="login-title" className="display-wide text-xl text-ink">
          Iniciar sesión
        </h2>
        <p className="mt-1 text-sm text-muted">Usuarios de prueba: ana (admin) y luis (lector). Contraseña: hydra2026.</p>
        <div className="mt-4">
          <LoginForm action={login} />
        </div>
      </section>
    );
  }

  const notes = (await getMyNotes()) ?? [];

  return (
    <section aria-labelledby="account-title" className="space-y-4 rounded-lg border border-client/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="account-title" className="display-wide text-xl text-ink">
          Hola, {user.name}
        </h2>
        <form action={logout}>
          <button className="rounded-md border border-rule-strong px-3 py-1.5 text-sm text-ink hover:border-ink">Cerrar sesión</button>
        </form>
      </div>
      <p className="label text-muted">Rol: {user.role}</p>

      {user.role === "admin" ? (
        <p className="rounded-md border border-cache/50 p-3 text-sm text-ink-soft">
          Panel de administración visible solo para el rol <C>admin</C>. Ocultarlo en la UI no protege nada: cualquier acción de
          admin debe comprobar el rol en el servidor.
        </p>
      ) : null}

      <NoteForm action={addNote} />
      {notes.length === 0 ? (
        <p className="text-sm text-muted">Aún no tienes notas. Son privadas: nadie más las ve.</p>
      ) : (
        <ul className="divide-y divide-rule rounded-md border border-rule">
          {notes.map((note) => (
            <li key={note.id} className="flex items-baseline justify-between gap-3 px-3 py-2 text-[0.95rem]">
              <span className="text-ink">{note.text}</span>
              <span className="font-mono text-xs text-muted">{note.createdAt.slice(11, 16)} UTC</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
