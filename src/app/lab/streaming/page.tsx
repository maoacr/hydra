import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RefreshButton } from "@/components/lab/refresh-button";
import { serverNow, sleep } from "@/lib/lab/timing";

export const metadata: Metadata = { title: "Lab · Streaming" };

/** Tres "fuentes de datos" con latencias distintas. */
const PANELS = [
  { id: "perfil", title: "Perfil", delay: 700 },
  { id: "pedidos", title: "Pedidos", delay: 1800 },
  { id: "recomendaciones", title: "Recomendaciones", delay: 3000 },
] as const;

type Mode = "paralelo" | "cascada";

export default function StreamingLab({ searchParams }: PageProps<"/lab/streaming">) {
  return (
    <LabFrame
      slug="streaming"
      intro={
        <p>
          Tres paneles simulan tres consultas de 0,7 s, 1,8 s y 3 s. En modo paralelo, cada uno tiene su propio{" "}
          <C>&lt;Suspense&gt;</C> y llega cuando está listo. En modo cascada, un solo componente hace los tres{" "}
          <C>await</C> seguidos.
        </p>
      }
      observe={[
        <>En paralelo, cada panel aparece cuando termina su consulta: el tiempo total es el máximo (~3 s), no la suma.</>,
        <>En cascada, nada aparece hasta el final y el total es la suma (~5,5 s), aunque haya un Suspense.</>,
        <>El orden visual de los paneles no depende del orden en que llegan.</>,
      ]}
      verify={[
        <>
          DevTools → Network → Doc → Timing: el documento tarda en &quot;terminar de descargarse&quot; tanto como el panel más lento.
          Es una sola respuesta.
        </>,
        <>
          <C>curl -N http://localhost:3000/lab/streaming</C> imprime el HTML por partes: primero el shell, luego cada{" "}
          fragmento con su <C>&lt;template&gt;</C>.
        </>,
        <>Activa el throttling de red &quot;Fast 4G&quot; y observa que los paneles siguen llegando en el mismo orden relativo.</>,
      ]}
    >
      {/* searchParams es una Runtime API: se lee dentro de un Suspense. */}
      <Suspense fallback={<ModeSwitch />}>
        <ModeFromUrl searchParams={searchParams} />
      </Suspense>
      <div className="mt-4">
        <RefreshButton label="Repetir la carga" />
      </div>
    </LabFrame>
  );
}

async function ModeFromUrl({ searchParams }: Pick<PageProps<"/lab/streaming">, "searchParams">) {
  const { modo } = await searchParams;
  const mode: Mode = modo === "cascada" ? "cascada" : "paralelo";

  await connection();
  const startedAt = serverNow();

  return (
    <>
      <ModeSwitch active={mode} />
      {mode === "paralelo" ? (
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {PANELS.map((panel) => (
            <Suspense key={panel.id} fallback={<PanelSkeleton title={panel.title} />}>
              <Panel title={panel.title} delay={panel.delay} startedAt={startedAt} />
            </Suspense>
          ))}
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {PANELS.map((panel) => (
                <PanelSkeleton key={panel.id} title={panel.title} />
              ))}
            </div>
          }
        >
          <Waterfall startedAt={startedAt} />
        </Suspense>
      )}
    </>
  );
}

/** Cada panel espera solo a su propia consulta. */
async function Panel({ title, delay, startedAt }: { title: string; delay: number; startedAt: number }) {
  await sleep(delay);
  return <PanelCard title={title} delay={delay} arrivedAfter={serverNow() - startedAt} />;
}

/** Anti-patrón: tres await independientes en secuencia. */
async function Waterfall({ startedAt }: { startedAt: number }) {
  const arrivals: number[] = [];
  for (const panel of PANELS) {
    await sleep(panel.delay);
    arrivals.push(serverNow() - startedAt);
  }
  return (
    <div className="mt-5 grid gap-3 md:grid-cols-3">
      {PANELS.map((panel, index) => (
        <PanelCard key={panel.id} title={panel.title} delay={panel.delay} arrivedAfter={arrivals[index]} shownAfter={arrivals.at(-1)} />
      ))}
    </div>
  );
}

function PanelCard({ title, delay, arrivedAfter, shownAfter }: { title: string; delay: number; arrivedAfter: number; shownAfter?: number }) {
  return (
    <div className="rounded-lg border border-request/50 bg-surface p-4">
      <p className="label text-request">{title}</p>
      <p className="mt-2 font-mono text-3xl tabular-nums text-ink">+{(arrivedAfter / 1000).toFixed(2)} s</p>
      <p className="mt-1 text-sm text-muted">
        consulta de {delay} ms
        {shownAfter ? ` · mostrado a los ${(shownAfter / 1000).toFixed(2)} s` : " · mostrado al llegar"}
      </p>
    </div>
  );
}

function PanelSkeleton({ title }: { title: string }) {
  return (
    <div className="rounded-lg border border-dashed border-rule-strong p-4" aria-busy="true">
      <p className="label text-muted">{title}</p>
      <div className="skeleton mt-3 h-8 w-28" />
      <div className="skeleton mt-2 h-4 w-40" />
    </div>
  );
}

function ModeSwitch({ active }: { active?: Mode }) {
  const modes: { mode: Mode; href: string; label: string }[] = [
    { mode: "paralelo", href: "/lab/streaming", label: "Paralelo (3 Suspense)" },
    { mode: "cascada", href: "/lab/streaming?modo=cascada", label: "Cascada (await en serie)" },
  ];
  return (
    <div role="group" aria-label="Modo" className="inline-flex rounded-lg border border-rule-strong p-1">
      {modes.map((item) => (
        <Link
          key={item.mode}
          href={item.href}
          aria-current={active === item.mode ? "true" : undefined}
          className="rounded-md px-3 py-1.5 text-sm text-ink aria-[current=true]:bg-ink/10 aria-[current=true]:text-ink"
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
