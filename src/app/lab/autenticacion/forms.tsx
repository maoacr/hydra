"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { initialFormState, type FormState } from "./form-state";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

const inputClass =
  "w-full rounded-md border border-rule-strong bg-paper px-3 py-2 text-ink outline-none focus:border-ink aria-invalid:border-request";

/** Botón que refleja el estado del <form> padre con useFormStatus. */
function SubmitButton({ idle, pending }: { idle: string; pending: string }) {
  const status = useFormStatus();
  return (
    <button type="submit" disabled={status.pending} className="rounded-md bg-ink px-4 py-2 text-sm text-paper disabled:opacity-60">
      {status.pending ? pending : idle}
    </button>
  );
}

export function LoginForm({ action }: { action: Action }) {
  const [state, formAction] = useActionState(action, initialFormState);

  return (
    <form action={formAction} className="max-w-sm space-y-3" noValidate>
      <div>
        <label htmlFor="lab-username" className="label text-ink">
          Usuario
        </label>
        <input
          id="lab-username"
          name="username"
          autoComplete="username"
          defaultValue={state.username}
          aria-invalid={state.error ? true : undefined}
          className={`mt-1 ${inputClass}`}
        />
      </div>
      <div>
        <label htmlFor="lab-password" className="label text-ink">
          Contraseña
        </label>
        <input
          id="lab-password"
          name="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={state.error ? true : undefined}
          className={`mt-1 ${inputClass}`}
        />
      </div>
      {state.error ? (
        <p role="alert" className="text-sm text-request">
          {state.error}
        </p>
      ) : null}
      <SubmitButton idle="Entrar" pending="Verificando…" />
    </form>
  );
}

export function NoteForm({ action }: { action: Action }) {
  const [state, formAction] = useActionState(action, initialFormState);

  return (
    <form action={formAction} className="flex flex-wrap items-start gap-2">
      <label htmlFor="lab-note" className="sr-only">
        Nueva nota
      </label>
      <input id="lab-note" name="text" maxLength={140} placeholder="Escribe una nota privada" className={`min-w-0 flex-1 ${inputClass}`} />
      <SubmitButton idle="Guardar" pending="Guardando…" />
      {state.error ? (
        <p role="alert" className="w-full text-sm text-request">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
