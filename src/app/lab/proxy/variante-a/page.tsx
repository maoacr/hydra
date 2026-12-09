import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Lab · Proxy · Variante A" };

/**
 * Destino del rewrite de proxy.ts. El usuario llega aquí con la URL
 * /lab/proxy/experimento: nunca ve /lab/proxy/variante-a en la barra.
 */
export default function VarianteA() {
  return (
    <section className="mx-auto max-w-3xl px-5 pt-16 text-center">
      <p className="label text-muted">Rewrite desde proxy.ts</p>
      <h1 className="display mt-4 text-[clamp(3rem,10vw,7rem)] text-ink">Variante A</h1>
      <p className="mx-auto mt-4 max-w-lg text-lg text-ink-soft">
        Mira la barra de direcciones: dice <code className="font-mono">/lab/proxy/experimento</code>. El contenido es de{" "}
        <code className="font-mono">/lab/proxy/variante-a</code>.
      </p>
      <Link href="/lab/proxy" className="mt-8 inline-block rounded-md border border-rule-strong px-4 py-2 text-ink hover:bg-ink hover:text-paper">
        ← Volver al laboratorio
      </Link>
    </section>
  );
}
