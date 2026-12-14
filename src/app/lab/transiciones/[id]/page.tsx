import { Suspense, ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FRAMES, findFrame, neighbours } from "@/lib/lab/frames";

export const metadata: Metadata = { title: "Lab · Transiciones · Ficha" };

export function generateStaticParams() {
  return FRAMES.map((frame) => ({ id: frame.id }));
}

const DIRECTIONAL = {
  enter: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
  exit: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
} as const;

/** El wrapper direccional va en cada page.tsx, no en el layout: los layouts persisten. */
export default function FramePage({ params }: PageProps<"/lab/transiciones/[id]">) {
  return (
    <ViewTransition enter={DIRECTIONAL.enter} exit={DIRECTIONAL.exit}>
      <article className="mx-auto max-w-3xl px-5 pt-10">
        <Link href="/lab/transiciones" transitionTypes={["nav-back"]} className="label text-muted hover:text-ink">
          ← Volver a la galería
        </Link>
        <Suspense fallback={<div className="skeleton mt-6 aspect-[16/9] w-full" />}>
          <FrameDetail params={params} />
        </Suspense>
      </article>
    </ViewTransition>
  );
}

async function FrameDetail({ params }: Pick<PageProps<"/lab/transiciones/[id]">, "params">) {
  const { id } = await params;
  const frame = findFrame(id);
  if (!frame) notFound();
  const { previous, next } = neighbours(id);

  return (
    <>
      {/* Mismo name que la miniatura: React anima entre ambos (morph). */}
      <ViewTransition name={`frame-${frame.id}`}>
        <div className="mt-6 aspect-[16/9] w-full rounded-2xl" style={{ background: frame.gradient }} />
      </ViewTransition>
      <h1 className="display mt-6 text-5xl text-ink">{frame.title}</h1>
      <p className="mt-3 text-lg text-ink-soft">{frame.caption}</p>
      <nav aria-label="Fichas" className="mt-8 flex justify-between gap-3">
        {previous ? (
          <Link href={`/lab/transiciones/${previous.id}`} transitionTypes={["nav-back"]} className="text-ink underline underline-offset-4">
            ← {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/lab/transiciones/${next.id}`} transitionTypes={["nav-forward"]} className="text-ink underline underline-offset-4">
            {next.title} →
          </Link>
        ) : null}
      </nav>
    </>
  );
}
