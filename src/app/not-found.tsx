import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-5 pt-20">
      <p className="label text-muted">404</p>
      <h1 className="display mt-4 text-[clamp(2.4rem,6vw,4.4rem)] text-ink">Esta ruta no existe.</h1>
      <p className="mt-4 text-lg text-ink-soft">
        Puede que la lección haya cambiado de nombre. El temario tiene la lista completa.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/modulos" className="rounded-lg bg-ink px-5 py-3 text-paper">Ver el temario</Link>
        <Link href="/" className="rounded-lg border border-rule-strong px-5 py-3 text-ink">Ir al inicio</Link>
      </div>
    </section>
  );
}
