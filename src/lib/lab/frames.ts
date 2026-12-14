/** Datos del laboratorio de transiciones: "fotogramas" dibujados con CSS. */
export interface Frame {
  id: string;
  title: string;
  /** Gradiente que hace de imagen. */
  gradient: string;
  caption: string;
}

export const FRAMES: Frame[] = [
  { id: "aurora", title: "Aurora", gradient: "linear-gradient(135deg,#52a8ff,#2fd6b6)", caption: "Frío sobre frío: el azul de BUILD se funde en el verde de CLIENTE." },
  { id: "brasa", title: "Brasa", gradient: "linear-gradient(135deg,#ff6b9a,#ffb224)", caption: "La petición calienta la caché." },
  { id: "noche", title: "Noche", gradient: "linear-gradient(135deg,#1f2937,#52a8ff)", caption: "Un static shell bajo la luna." },
  { id: "lima", title: "Lima", gradient: "linear-gradient(135deg,#2fd6b6,#d9f99d)", caption: "Hidratación a primera hora." },
  { id: "ocaso", title: "Ocaso", gradient: "linear-gradient(135deg,#ffb224,#7c3aed)", caption: "Stale-while-revalidate al atardecer." },
  { id: "grafito", title: "Grafito", gradient: "linear-gradient(135deg,#3d3d3d,#ededed)", caption: "La paleta de Next.js, sin color." },
];

export function findFrame(id: string): Frame | undefined {
  return FRAMES.find((frame) => frame.id === id);
}

export function neighbours(id: string) {
  const index = FRAMES.findIndex((frame) => frame.id === id);
  return {
    previous: index > 0 ? FRAMES[index - 1] : undefined,
    next: index >= 0 && index < FRAMES.length - 1 ? FRAMES[index + 1] : undefined,
  };
}
