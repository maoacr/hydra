import type { Metadata } from "next";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { StrategySimulator } from "./strategy-simulator";

export const metadata: Metadata = { title: "Lab · Simulador de estrategia" };

export default function SimulatorLab() {
  return (
    <LabFrame
      slug="simulador"
      intro={
        <p>
          Describe <strong>un fragmento</strong> de UI, no una página entera. El simulador aplica el árbol de decisión de la
          lección y te propone el origen, el patrón y el código. Prueba los ejemplos y luego tus propios casos.
        </p>
      }
      observe={[
        <>Una misma página real combina varias respuestas: prueba &quot;Carrito&quot;, &quot;Post de blog&quot; y &quot;Página de precios&quot; y piensa en una tienda.</>,
        <>Cambiar solo la respuesta sobre quién pide el dato suele mover la recomendación de CACHÉ a PETICIÓN.</>,
        <>&quot;Debe cambiar sin recargar&quot; siempre implica al cliente, aunque el primer valor salga del servidor.</>,
      ]}
      verify={[
        <>
          La lógica es una función pura en <C>src/lib/lab/strategy.ts</C>: añade un caso nuevo (por ejemplo, contenido detrás de
          un feature flag) y su recomendación.
        </>,
        <>Escribe un test para recommendStrategy con Vitest: es la parte más fácil de testear de toda la app, a propósito.</>,
        <>Contrasta cada recomendación con su laboratorio: CSR, SSR, ISR, PPR.</>,
      ]}
    >
      <StrategySimulator />
    </LabFrame>
  );
}
