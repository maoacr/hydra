import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { RenderStamp } from "@/components/render-stamp";
import { getShellStamp } from "@/lib/lab/build-stamp";
import { LOCALES, getDictionary, hasLocale } from "./dictionaries";

export const metadata: Metadata = { title: "Lab · Internacionalización" };

/** Un prerender por idioma. */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const INTL_LOCALE = { es: "es-CO", en: "en-US" } as const;
const SAMPLE_DATE = new Date("2026-12-14T15:00:00Z");

export default function I18nLab({ params }: PageProps<"/lab/i18n/[lang]">) {
  return (
    <LabFrame
      slug="i18n"
      intro={
        <p>
          Entra en <C>/lab/i18n</C> sin idioma: <C>proxy.ts</C> lee tu cabecera <C>Accept-Language</C> y te redirige a{" "}
          <C>/es</C> o <C>/en</C>. Cada versión es una página prerenderizada con su propio diccionario y formatos de{" "}
          <C>Intl</C>.
        </p>
      }
      observe={[
        <>El sello es BUILD en ambos idiomas: hay dos HTML estáticos, uno por cada valor de <C>generateStaticParams</C>.</>,
        <>Precios y fechas cambian de formato con <C>Intl.NumberFormat</C> y <C>Intl.DateTimeFormat</C>, en el servidor.</>,
        <>
          Un idioma no soportado, como <C>/lab/i18n/fr</C>, muestra la UI de not-found gracias a <C>hasLocale</C> y{" "}
          <C>notFound()</C>. Como el shell ya salió en streaming, el status es 200 con <C>{"<meta name=\"robots\" content=\"noindex\">"}</C>.
        </>,
      ]}
      verify={[
        <>
          Cambia el idioma preferido del navegador a inglés y abre <C>/lab/i18n</C>: la respuesta es una redirección 307 hecha por
          Proxy.
        </>,
        <>
          Tras <C>npm run build</C>, busca <C>/lab/i18n/es</C> y <C>/lab/i18n/en</C> en la salida: ambas prerenderizadas.
        </>,
        <>DevTools → Network → JS: solo se descarga el texto del idioma actual; el diccionario se resuelve en el servidor.</>,
      ]}
    >
      <Suspense fallback={<div className="skeleton h-56 w-full" />}>
        <LocalizedContent params={params} />
      </Suspense>
    </LabFrame>
  );
}

async function LocalizedContent({ params }: Pick<PageProps<"/lab/i18n/[lang]">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const [dict, shellStamp] = await Promise.all([getDictionary(lang), getShellStamp()]);
  const intl = INTL_LOCALE[lang];
  const price = new Intl.NumberFormat(intl, { style: "currency", currency: lang === "es" ? "COP" : "USD" }).format(
    lang === "es" ? 389900 : 99,
  );
  const date = new Intl.DateTimeFormat(intl, { dateStyle: "full", timeZone: "UTC" }).format(SAMPLE_DATE);

  return (
    <div lang={lang} className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="space-y-3 rounded-lg border border-rule p-5">
        <p className="label text-muted">/{lang}</p>
        <h2 className="display-wide text-2xl text-ink">{dict.title}</h2>
        <p className="text-ink-soft">{dict.description}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted">{dict.price}</dt>
          <dd className="font-mono text-ink">{price}</dd>
          <dt className="text-muted">{dict.date}</dt>
          <dd className="text-ink">{date}</dd>
        </dl>
        <button type="button" className="rounded-md bg-ink px-4 py-2 text-sm text-paper">
          {dict.cart}
        </button>
        <p className="text-xs text-muted">{dict.negotiated}</p>
      </section>
      <div className="space-y-4">
        <RenderStamp origin="build" label={`HTML /${lang}`} generatedAt={shellStamp} />
        <nav aria-label={dict.switch} className="flex gap-2">
          {LOCALES.map((locale) => (
            <Link
              key={locale}
              href={`/lab/i18n/${locale}`}
              aria-current={locale === lang ? "page" : undefined}
              hrefLang={locale}
              className="rounded-md border border-rule-strong px-3 py-1.5 font-mono text-sm uppercase text-ink hover:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper"
            >
              {locale}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
