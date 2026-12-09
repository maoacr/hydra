import type { NextConfig } from "next";
import createMDX from "@next/mdx";

/**
 * Configuración de Hydra.
 *
 * - cacheComponents + partialPrefetching: el modelo de renderizado actual de
 *   Next.js 16 (Partial Prerendering por defecto). Todo el sitio — incluidos
 *   los laboratorios — se construye sobre este modelo, así que lo que lees en
 *   las lecciones es exactamente lo que está ejecutándose.
 * - cacheLife.lab: perfil propio para que el laboratorio de ISR revalide
 *   cada 20 s sin caer en la categoría "short-lived" (expire >= 5 min).
 */
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  cacheLife: {
    lab: {
      stale: 30,
      revalidate: 20,
      expire: 60 * 60,
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

/**
 * MDX: los plugins se pasan como strings porque Turbopack (Rust) no puede
 * recibir funciones de JavaScript; las opciones deben ser serializables.
 */
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: [
      "rehype-slug",
      [
        "rehype-pretty-code",
        {
          theme: "vitesse-dark",
          keepBackground: false,
          defaultLang: { block: "tsx" },
          bypassInlineCode: true,
        },
      ],
    ],
  },
});

export default withMDX(nextConfig);
