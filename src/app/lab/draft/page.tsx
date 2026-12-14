import { Suspense } from "react";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { cacheLife, cacheTag } from "next/cache";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RenderStamp } from "@/components/render-stamp";
import { getArticle } from "@/lib/lab/cms-store";
import { exitDraftAction, publishAction, saveDraftAction } from "./actions";

export const metadata: Metadata = { title: "Lab · Draft Mode" };

export default function DraftLab() {
  return (
    <LabFrame
      slug="draft"
      intro={
        <p>
          El artículo de la izquierda está cacheado con <C>cacheLife(&apos;max&apos;)</C>. Activa la previsualización como lo haría un
          CMS: para ti la caché desaparece y ves el borrador; para cualquier otro visitante, nada cambia. El &quot;CMS&quot; vive en
          memoria del servidor, así que sus cambios pueden reiniciarse.
        </p>
      }
      observe={[
        <>Sin Draft Mode, el sello del artículo es CACHÉ y no cambia al recargar.</>,
        <>Con Draft Mode, el mismo componente con <C>&apos;use cache&apos;</C> se ejecuta en cada petición: el sello cambia siempre.</>,
        <>Una ventana de incógnito sigue viendo la versión publicada hasta que pulsas &quot;Publicar&quot;.</>,
      ]}
      verify={[
        <>
          DevTools → Application → Cookies: tras activar aparece <C>__prerender_bypass</C>. Bórrala y vuelves a la versión
          cacheada.
        </>,
        <>
          DevTools → Network → documento: en Draft Mode la respuesta trae{" "}
          <C>Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate</C>.
        </>,
        <>
          Prueba <C>/api/lab/draft?secret=otro</C>: responde 401. El secreto y el destino se validan antes de activar nada.
        </>,
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Article />
        <Suspense fallback={<div className="skeleton h-56 w-full" />}>
          <EditorPanel />
        </Suspense>
      </div>
    </LabFrame>
  );
}

/**
 * Cacheado para siempre… salvo en Draft Mode, donde se omite la caché y se
 * vuelve a ejecutar. Leer isEnabled dentro de 'use cache' está permitido.
 */
async function Article() {
  "use cache";
  cacheLife("max");
  cacheTag("lab-draft-articulo");

  const { isEnabled } = await draftMode();
  const article = getArticle(isEnabled ? "draft" : "published");

  return (
    <article className="space-y-4 rounded-lg border border-rule p-5">
      {isEnabled ? (
        <p role="status" className="label inline-block rounded-full border border-cache/60 px-2 py-0.5 text-cache">
          Vista previa del borrador
        </p>
      ) : null}
      <h2 className="display-wide text-2xl text-ink">{article.title}</h2>
      <p className="text-ink-soft">{article.body}</p>
      <RenderStamp
        origin={isEnabled ? "request" : "cache"}
        label={isEnabled ? "Renderizado en esta petición (Draft Mode)" : "Artículo cacheado (use cache · max)"}
        generatedAt={new Date().toISOString()}
        detail={`contenido actualizado ${article.updatedAt.slice(0, 16).replace("T", " ")} UTC`}
      />
    </article>
  );
}

/** Lee draftMode() fuera de una caché: depende de la petición, va en Suspense. */
async function EditorPanel() {
  const { isEnabled } = await draftMode();

  if (!isEnabled) {
    return (
      <section className="space-y-3 rounded-lg border border-rule p-5">
        <p className="label text-ink">Eres un visitante</p>
        <p className="text-ink-soft">
          Un CMS abriría la URL de previsualización con un secreto compartido. Aquí el enlace ya lo incluye para que puedas
          probarlo.
        </p>
        {/* Navegación completa (no <Link>): el Route Handler pone la cookie y redirige. */}
        <a href="/api/lab/draft?secret=hydra-preview&slug=/lab/draft" className="inline-block rounded-md bg-ink px-4 py-2 text-sm text-paper">
          Previsualizar como editor
        </a>
      </section>
    );
  }

  return (
    <section className="space-y-3 rounded-lg border border-cache/50 p-5">
      <p className="label text-cache">Modo editor · Draft Mode activo</p>
      <form action={saveDraftAction} className="space-y-2">
        <label htmlFor="draft-title" className="label text-ink">
          Título del borrador
        </label>
        <input id="draft-title" name="title" defaultValue="" placeholder="Nuevo título" className="w-full rounded-md border border-rule-strong bg-paper px-3 py-2 text-ink" />
        <label htmlFor="draft-body" className="label text-ink">
          Texto
        </label>
        <textarea id="draft-body" name="body" rows={3} placeholder="Nuevo párrafo" className="w-full rounded-md border border-rule-strong bg-paper px-3 py-2 text-ink" />
        <button className="rounded-md border border-rule-strong px-3 py-1.5 text-sm text-ink hover:border-ink">Guardar borrador</button>
      </form>
      <div className="flex flex-wrap gap-2 border-t border-rule pt-3">
        <form action={publishAction}>
          <button className="rounded-md bg-ink px-3 py-1.5 text-sm text-paper">Publicar</button>
        </form>
        <form action={exitDraftAction}>
          <button className="rounded-md border border-rule-strong px-3 py-1.5 text-sm text-ink hover:border-ink">Salir de la vista previa</button>
        </form>
      </div>
    </section>
  );
}
