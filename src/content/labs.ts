import type { Origin } from "@/lib/origins";

export interface Lab {
  slug: string;
  title: string;
  /** Pregunta que el laboratorio responde de forma empírica. */
  question: string;
  origins: Origin[];
  /** Lección que explica la teoría detrás del laboratorio. */
  lesson: { module: string; slug: string };
}

export const labs: Lab[] = [
  {
    slug: "csr",
    title: "CSR",
    question: "¿Qué recibe el navegador cuando los datos se piden desde el cliente?",
    origins: ["client"],
    lesson: { module: "renderizado", slug: "csr" },
  },
  {
    slug: "ssr",
    title: "SSR",
    question: "¿Qué cambia entre una petición y la siguiente cuando el HTML depende de la petición?",
    origins: ["request"],
    lesson: { module: "renderizado", slug: "ssr" },
  },
  {
    slug: "ssg",
    title: "SSG",
    question: "¿Cuándo se generó realmente este HTML?",
    origins: ["build"],
    lesson: { module: "renderizado", slug: "ssg" },
  },
  {
    slug: "isr",
    title: "ISR y revalidación",
    question: "¿Qué ve el usuario justo después de revalidar con revalidateTag frente a updateTag?",
    origins: ["build", "cache"],
    lesson: { module: "renderizado", slug: "isr" },
  },
  {
    slug: "streaming",
    title: "Streaming",
    question: "¿En qué orden llega el HTML y cuánto cuesta una cascada de datos?",
    origins: ["request"],
    lesson: { module: "renderizado", slug: "streaming" },
  },
  {
    slug: "ppr",
    title: "Partial Prerendering",
    question: "¿Qué partes de una misma página son estáticas, cacheadas o dinámicas?",
    origins: ["build", "cache", "request"],
    lesson: { module: "renderizado", slug: "ppr" },
  },
  {
    slug: "acciones",
    title: "Server Actions",
    question: "¿Cómo se ve una mutación con UI optimista, validación y revalidación?",
    origins: ["request", "client"],
    lesson: { module: "mutaciones", slug: "server-actions" },
  },
  {
    slug: "hidratacion",
    title: "Hidratación",
    question: "¿En qué momento un HTML del servidor se vuelve interactivo?",
    origins: ["request", "client"],
    lesson: { module: "componentes", slug: "hidratacion" },
  },
  {
    slug: "proxy",
    title: "Proxy",
    question: "¿Qué puede hacer el código que corre antes de que la ruta se resuelva?",
    origins: ["request"],
    lesson: { module: "red", slug: "proxy" },
  },
  {
    slug: "autenticacion",
    title: "Autenticación",
    question: "¿Cómo se protege una página y una acción sin perder el static shell?",
    origins: ["build", "request", "cache"],
    lesson: { module: "seguridad", slug: "autenticacion" },
  },
  {
    slug: "url",
    title: "Estado en la URL",
    question: "¿Cómo se construye un catálogo filtrable cuyo estado se puede compartir con un enlace?",
    origins: ["build", "request", "client"],
    lesson: { module: "experiencia", slug: "estado-en-la-url" },
  },
  {
    slug: "transiciones",
    title: "Activity y transiciones",
    question: "¿Qué recuerda una página cuando vuelves a ella, y cómo se anima el viaje entre rutas?",
    origins: ["client"],
    lesson: { module: "experiencia", slug: "view-transitions" },
  },
  {
    slug: "draft",
    title: "Draft Mode",
    question: "¿Cómo ve un editor el borrador mientras el resto ve la versión cacheada?",
    origins: ["cache", "request"],
    lesson: { module: "datos-y-cache", slug: "draft-mode" },
  },
  {
    slug: "i18n",
    title: "Internacionalización",
    question: "¿Cómo elige Next.js el idioma y sirve cada versión prerenderizada?",
    origins: ["build", "request"],
    lesson: { module: "experiencia", slug: "internacionalizacion" },
  },
  {
    slug: "simulador",
    title: "Simulador de estrategia",
    question: "Dado un requisito de producto, ¿qué patrón de renderizado aplica?",
    origins: ["build", "cache", "request", "client"],
    lesson: { module: "renderizado", slug: "elegir-estrategia" },
  },
];

export function findLab(slug: string): Lab | undefined {
  return labs.find((lab) => lab.slug === slug);
}
