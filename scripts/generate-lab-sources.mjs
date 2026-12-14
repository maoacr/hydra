/**
 * Genera src/generated/lab-sources.ts con el código fuente resaltado de cada
 * laboratorio, para mostrarlo dentro del propio laboratorio.
 *
 * ¿Por qué un script y no fs.readFile en el servidor?
 * - En producción (serverless, standalone) los archivos de src/ no se
 *   despliegan: leerlos en tiempo de ejecución fallaría.
 * - Shiki es pesado; resaltar en el build evita cargarlo en cada petición.
 *
 * Se ejecuta automáticamente en `predev` y `prebuild` (ver package.json).
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { codeToHtml } from "shiki";

const ROOT = process.cwd();

/** Archivos que componen cada laboratorio, en orden de lectura. */
const LAB_FILES = {
  csr: ["src/app/lab/csr/page.tsx", "src/app/lab/csr/reloj-cliente.tsx", "src/app/api/lab/reloj/route.ts"],
  ssr: ["src/app/lab/ssr/page.tsx"],
  ssg: ["src/app/lab/ssg/page.tsx"],
  isr: [
    "src/app/lab/isr/page.tsx",
    "src/lib/lab/catalog.ts",
    "src/app/lab/isr/actions.ts",
    "src/app/lab/isr/isr-controls.tsx",
    "src/app/lab/isr/productos/[id]/page.tsx",
  ],
  streaming: ["src/app/lab/streaming/page.tsx"],
  ppr: ["src/app/lab/ppr/page.tsx", "src/app/lab/ppr/actions.ts", "src/components/lab/origin-overlay.tsx"],
  acciones: [
    "src/app/lab/acciones/page.tsx",
    "src/app/lab/acciones/actions.ts",
    "src/app/lab/acciones/libro-de-visitas.tsx",
    "src/lib/lab/guestbook-store.ts",
  ],
  hidratacion: ["src/app/lab/hidratacion/page.tsx", "src/app/lab/hidratacion/relojes.tsx"],
  proxy: ["src/proxy.ts", "src/app/lab/proxy/page.tsx", "src/app/lab/proxy/actions.ts"],
  autenticacion: [
    "src/app/lab/autenticacion/page.tsx",
    "src/lib/lab/auth/dal.ts",
    "src/lib/lab/auth/session.ts",
    "src/app/lab/autenticacion/actions.ts",
    "src/app/lab/autenticacion/forms.tsx",
    "src/lib/lab/auth/users.ts",
  ],
  url: ["src/app/lab/url/page.tsx", "src/app/lab/url/search-box.tsx", "src/lib/lab/store-catalog.ts"],
  transiciones: [
    "src/app/lab/transiciones/page.tsx",
    "src/app/lab/transiciones/[id]/page.tsx",
    "src/app/lab/transiciones/activity-demo.tsx",
  ],
  draft: ["src/app/lab/draft/page.tsx", "src/app/api/lab/draft/route.ts", "src/app/lab/draft/actions.ts"],
  i18n: ["src/proxy.ts", "src/app/lab/i18n/[lang]/page.tsx", "src/app/lab/i18n/[lang]/dictionaries.ts"],
  simulador: ["src/lib/lab/strategy.ts", "src/app/lab/simulador/strategy-simulator.tsx"],
};

const langFor = (file) => (file.endsWith(".tsx") ? "tsx" : "ts");

async function highlight(file) {
  const code = await readFile(path.join(ROOT, file), "utf8");
  const html = await codeToHtml(code.trimEnd(), { lang: langFor(file), theme: "vitesse-dark" });
  return { path: file, lines: code.split("\n").length, html };
}

async function main() {
  const entries = await Promise.all(
    Object.entries(LAB_FILES).map(async ([slug, files]) => [slug, await Promise.all(files.map(highlight))]),
  );

  const output = `// Archivo generado por scripts/generate-lab-sources.mjs. No editar a mano.
export interface LabSourceFile {
  path: string;
  lines: number;
  html: string;
}

export const labSources: Record<string, LabSourceFile[]> = ${JSON.stringify(Object.fromEntries(entries))};
`;

  await mkdir(path.join(ROOT, "src/generated"), { recursive: true });
  await writeFile(path.join(ROOT, "src/generated/lab-sources.ts"), output);
  const total = entries.reduce((n, [, files]) => n + files.length, 0);
  console.log(`✓ lab-sources: ${total} archivos resaltados`);
}

main().catch((error) => {
  console.error("✗ No se pudo generar lab-sources:", error.message);
  process.exit(1);
});
