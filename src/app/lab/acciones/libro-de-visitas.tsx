"use client";

import { useActionState, useOptimistic } from "react";
import type { Signature } from "@/lib/lab/guestbook-store";
import { initialSignState, type SignState } from "./sign-state";

type SignAction = (previous: SignState, formData: FormData) => Promise<SignState>;
type OptimisticSignature = Signature & { pending?: boolean };

interface GuestbookProps {
  signatures: Signature[];
  /** Server Action recibida como prop desde el Server Component. */
  signAction: SignAction;
}

export function LibroDeVisitas({ signatures, signAction }: GuestbookProps) {
  const [state, formAction, isPending] = useActionState(signAction, initialSignState);

  // Mientras la acción está en curso, se muestra la firma provisional.
  // Cuando termina y llega la lista real del servidor, se descarta sola.
  const [optimisticSignatures, addOptimistic] = useOptimistic<OptimisticSignature[], OptimisticSignature>(
    signatures,
    (current, pending) => [pending, ...current],
  );

  const submit = (formData: FormData) => {
    const author = String(formData.get("author") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    if (author.length >= 2 && message.length >= 3) {
      addOptimistic({ id: `optimista-${Date.now()}`, author, message, createdAt: new Date().toISOString(), pending: true });
    }
    // React 19 reinicia el formulario al terminar la acción; si hubo error,
    // los defaultValue devueltos por el servidor restauran lo escrito.
    formAction(formData);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <form action={submit} className="space-y-3" noValidate>
        <Field label="Nombre" name="author" error={state.fieldErrors.author} defaultValue={state.fields?.author} maxLength={40} />
        <Field label="Mensaje" name="message" error={state.fieldErrors.message} defaultValue={state.fields?.message} maxLength={280} multiline />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-ink px-4 py-2 text-sm text-paper transition-opacity disabled:opacity-60"
        >
          {isPending ? "Firmando…" : "Firmar el libro"}
        </button>
        {state.message ? (
          <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "text-sm text-request" : "text-sm text-client"}>
            {state.message}
          </p>
        ) : null}
      </form>

      <ol className="max-h-[26rem] space-y-2 overflow-y-auto pr-1" aria-label="Firmas">
        {optimisticSignatures.map((signature) => (
          <li
            key={signature.id}
            className={`rounded-lg border p-3 transition-opacity ${signature.pending ? "border-dashed border-client opacity-60" : "border-rule bg-paper/40"}`}
          >
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-semibold text-ink">{signature.author}</span>
              <span className="label text-muted">{/* Formato determinista (no depende del locale): evita mismatch de hidratación. */}
                {signature.pending ? "enviando…" : signature.createdAt.slice(0, 10)}</span>
            </p>
            <p className="mt-1 text-[0.95rem] text-ink-soft">{signature.message}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

interface FieldProps {
  label: string;
  name: string;
  error?: string;
  defaultValue?: string;
  maxLength: number;
  multiline?: boolean;
}

function Field({ label, name, error, defaultValue, maxLength, multiline }: FieldProps) {
  const id = `campo-${name}`;
  const errorId = `${id}-error`;
  const shared = {
    id,
    name,
    defaultValue,
    maxLength,
    required: true,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className: `w-full rounded-md border bg-surface px-3 py-2 text-ink outline-none focus:border-ink ${error ? "border-request" : "border-rule-strong"}`,
  };
  return (
    <div>
      <label htmlFor={id} className="label text-ink">
        {label}
      </label>
      <div className="mt-1">{multiline ? <textarea rows={3} {...shared} /> : <input type="text" {...shared} />}</div>
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-request">
          {error}
        </p>
      ) : null}
    </div>
  );
}
