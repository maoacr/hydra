import Link from "next/link";
import { ORIGIN_ORDER, originColor } from "@/lib/origins";
import { HeaderProgress } from "@/components/progress/progress-indicators";

const NAV_ITEMS = [
  { href: "/modulos", label: "Temario" },
  { href: "/lab", label: "Laboratorios" },
  { href: "/lab/simulador", label: "Simulador", desktopOnly: true },
] as const;

/**
 * Cabecera global. Es un Server Component sin datos: forma parte del
 * static shell de todas las rutas y no envía JavaScript al cliente.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur" style={{ viewTransitionName: "site-header" }}>
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-6 px-5">
        <Link href="/" className="group flex items-center gap-3" aria-label="Hydra, inicio">
          <Wordmark />
        </Link>
        <nav aria-label="Principal">
          <ul className="flex items-center gap-1 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.href} className={"desktopOnly" in item ? "hidden sm:block" : undefined}>
                <Link
                  href={item.href}
                  className="rounded-md px-2.5 py-1.5 text-ink-soft sm:px-3 transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <HeaderProgress />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      {/* Cuatro cabezas, cuatro orígenes. */}
      <span aria-hidden className="flex h-5 items-end gap-[3px]">
        {ORIGIN_ORDER.map((origin, i) => (
          <span
            key={origin}
            className="w-[4px] rounded-full transition-all group-hover:h-5"
            style={{ background: originColor(origin), height: `${10 + i * 3}px` }}
          />
        ))}
      </span>
      <span className="display text-[1.15rem] tracking-[0.04em]">HYDRA</span>
      <span className="label hidden text-muted sm:inline">Next.js 16.5</span>
    </span>
  );
}
