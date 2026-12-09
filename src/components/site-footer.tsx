import { DOCS_BASE_URL } from "@/content/curriculum";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          Contenido basado en la{" "}
          <a href={DOCS_BASE_URL} className="underline underline-offset-2 hover:text-ink">
            documentación oficial de Next.js
          </a>{" "}
          (App Router, v16.5, con Cache Components).
        </p>
        <p className="label">Hydra · un laboratorio, no un tutorial</p>
      </div>
    </footer>
  );
}
