import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RenderStamp } from "@/components/render-stamp";
import { getLabProduct } from "@/lib/lab/catalog";

export const metadata: Metadata = { title: "Lab · ISR · Producto" };

/** Solo los más visitados se prerenderizan en el build. */
export function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }];
}

/**
 * El componente de página NO hace await de params: lo pasa a un hijo dentro
 * de <Suspense>. Así existe un App Shell reutilizable para cualquier id no
 * listado, que se sirve al instante mientras la ficha se genera.
 */
export default function ProductPage({ params }: PageProps<"/lab/isr/productos/[id]">) {
  return (
    <article className="mx-auto max-w-3xl px-5 pt-10">
      <Link href="/lab/isr" className="label text-muted hover:text-ink">
        ← Volver al laboratorio de ISR
      </Link>
      <h1 className="display mt-4 text-4xl text-ink">Ficha de producto</h1>
      <p className="mt-3 text-ink-soft">
        El título y este párrafo son el App Shell: no dependen del <code className="font-mono">id</code>. La ficha de abajo sí.
      </p>
      <div className="mt-8">
        <Suspense fallback={<ProductSkeleton />}>
          <ProductDetails params={params} />
        </Suspense>
      </div>
    </article>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/lab/isr/productos/[id]">, "params">) {
  const { id } = await params;
  const product = await getLabProduct(id);
  if (!product) notFound();

  return (
    <div className="space-y-4">
      <h2 className="display-wide text-2xl text-ink">{product.name}</h2>
      <RenderStamp origin="cache" label={`Ficha /productos/${product.id}`} generatedAt={product.generatedAt} />
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando ficha">
      <div className="skeleton h-8 w-64" />
      <div className="skeleton h-[6.5rem] w-full" />
    </div>
  );
}
