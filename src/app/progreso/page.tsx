import type { Metadata } from "next";
import { ProgressDashboard } from "@/components/progress/progress-dashboard";

export const metadata: Metadata = {
  title: "Tu progreso",
  description: "Lecciones completadas, resultados de los quizzes y laboratorios visitados. Guardado en tu navegador.",
  // Contenido distinto para cada visitante (localStorage): no aporta nada a un buscador.
  robots: { index: false, follow: true },
};

/**
 * El shell (título y texto) es estático. Los datos viven en localStorage,
 * así que solo el navegador puede leerlos: el panel es una isla cliente.
 * Es CSR elegido a propósito: el dato literalmente no existe en el servidor.
 */
export default function ProgressPage() {
  return (
    <main className="mx-auto w-full max-w-[1100px] px-5 pt-10">
      <p className="label text-muted">Sin cuenta · guardado en este navegador</p>
      <h1 className="display mt-3 text-[clamp(2.4rem,6vw,4.2rem)] text-ink">Tu progreso</h1>
      <div className="mt-10">
        <ProgressDashboard />
      </div>
    </main>
  );
}
