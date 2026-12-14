import Link from "next/link";
import { ViewTransition } from "react";
import type { Metadata } from "next";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { FRAMES } from "@/lib/lab/frames";
import { ActivityDemo } from "./activity-demo";

export const metadata: Metadata = { title: "Lab · Activity y transiciones" };

/** Mapa de tipos de transición → clases CSS de animación (globals.css). */
const DIRECTIONAL = {
  enter: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
  exit: { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" },
} as const;

export default function TransitionsLab() {
  return (
    <LabFrame
      slug="transiciones"
      intro={
        <p>
          Dos funciones que el App Router trae de serie con Cache Components y React 19: las rutas visitadas se conservan con{" "}
          <C>&lt;Activity&gt;</C> en lugar de desmontarse, y <C>&lt;ViewTransition&gt;</C> anima el cambio de ruta con la View
          Transitions API del navegador.
        </p>
      }
      observe={[
        <>Al abrir una ficha, su color se transforma desde la miniatura: ambos elementos comparten el mismo <C>name</C>.</>,
        <>Hacia la ficha el contenido se desliza a la izquierda (<C>nav-forward</C>); al volver, a la derecha (<C>nav-back</C>). La cabecera no se mueve.</>,
        <>Sube el contador, escribe algo y abre el menú; navega a una ficha y vuelve. Contador y texto siguen; el menú se cerró.</>,
      ]}
      verify={[
        <>
          React DevTools: al volver, el componente no se vuelve a montar. Next.js conserva hasta 3 rutas ocultas con{" "}
          <C>display: none</C>.
        </>,
        <>Activa &quot;Reducir movimiento&quot; en tu sistema: las animaciones se desactivan (regla en globals.css).</>,
        <>
          Chrome DevTools → Animations: verás los pseudo-elementos <C>::view-transition-old</C> y <C>::view-transition-new</C>.
        </>,
      ]}
    >
      <ViewTransition enter={DIRECTIONAL.enter} exit={DIRECTIONAL.exit}>
        <div className="space-y-6">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {FRAMES.map((frame) => (
              <li key={frame.id}>
                <Link
                  href={`/lab/transiciones/${frame.id}`}
                  transitionTypes={["nav-forward"]}
                  className="group block rounded-xl focus-visible:outline-offset-4"
                >
                  <ViewTransition name={`frame-${frame.id}`}>
                    <div className="aspect-[4/3] rounded-xl transition-transform group-hover:scale-[1.02]" style={{ background: frame.gradient }} />
                  </ViewTransition>
                  <p className="mt-2 text-sm font-medium text-ink">{frame.title}</p>
                </Link>
              </li>
            ))}
          </ul>
          <ActivityDemo />
        </div>
      </ViewTransition>
    </LabFrame>
  );
}
