import Link from "next/link";
import { labs } from "@/content/labs";
import { OriginRail } from "@/components/origin-badge";

interface LabTabListProps {
  activePath?: string;
}

/** Lista de laboratorios como pestañas. Pura: usable en servidor y cliente. */
export function LabTabList({ activePath }: LabTabListProps) {
  return (
    <nav aria-label="Laboratorios" className="border-b border-rule bg-paper/80">
      <ul className="mx-auto flex max-w-[1320px] gap-1 overflow-x-auto px-5 py-2 text-sm">
        <li>
          <Link
            href="/lab"
            aria-current={activePath === "/lab" ? "page" : undefined}
            className="label block whitespace-nowrap rounded-md px-3 py-2 text-muted hover:text-ink aria-[current=page]:bg-ink/10 aria-[current=page]:text-ink"
          >
            Todos
          </Link>
        </li>
        {labs.map((lab) => {
          const href = `/lab/${lab.slug}`;
          const isActive = activePath === href || activePath?.startsWith(`${href}/`);
          return (
            <li key={lab.slug}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-ink-soft hover:bg-ink/5 hover:text-ink aria-[current=page]:bg-ink/10 aria-[current=page]:text-ink"
              >
                {lab.title}
                <OriginRail origins={lab.origins} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
