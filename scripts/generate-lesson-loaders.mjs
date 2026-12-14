/**
 * Genera src/content/lesson-loaders.ts a partir de los .mdx que existen en
 * src/content/lessons/<modulo>/<leccion>.mdx.
 *
 * El registro sigue siendo un mapa de imports estáticos (el bundler conoce
 * cada archivo y cada lección es su propio chunk), pero ya no hay que
 * mantenerlo a mano. Se ejecuta en `predev` y `prebuild`.
 */
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const LESSONS_DIR = path.join(ROOT, "src/content/lessons");

async function main() {
  const modules = (await readdir(LESSONS_DIR, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();

  const entries = [];
  for (const mod of modules) {
    const files = (await readdir(path.join(LESSONS_DIR, mod))).filter((f) => f.endsWith(".mdx")).sort();
    for (const file of files) entries.push([mod, file.replace(/\.mdx$/, "")]);
  }

  const lines = entries.map(([mod, lesson]) => `  "${mod}/${lesson}": () => import("./lessons/${mod}/${lesson}.mdx"),`);

  const output = `// Archivo generado por scripts/generate-lesson-loaders.mjs. No editar a mano.
import type { MDXContent } from "mdx/types";

/**
 * Registro explícito de lecciones → módulo MDX. Imports estáticos dentro de
 * funciones: el bundler conoce cada archivo y cada lección es su propio chunk.
 */
const loaders: Record<string, () => Promise<{ default: MDXContent }>> = {
${lines.join("\n")}
};

export async function loadLesson(moduleSlug: string, lessonSlug: string): Promise<MDXContent | null> {
  const load = loaders[\`\${moduleSlug}/\${lessonSlug}\`];
  if (!load) return null;
  const mdxModule = await load();
  return mdxModule.default;
}

export const availableLessonKeys = Object.keys(loaders);
`;

  await writeFile(path.join(ROOT, "src/content/lesson-loaders.ts"), output);
  console.log(`✓ lesson-loaders: ${entries.length} lecciones`);
}

main().catch((error) => {
  console.error("✗ No se pudo generar lesson-loaders:", error.message);
  process.exit(1);
});
