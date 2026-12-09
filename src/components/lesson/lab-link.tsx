import Link from "next/link";
import { findLab } from "@/content/labs";
import { OriginRail } from "@/components/origin-badge";

/** Tarjeta que lleva de la teoría al laboratorio vivo correspondiente. */
export function LabLink({ slug, children }: { slug: string; children?: React.ReactNode }) {
  const lab = findLab(slug);
  if (!lab) throw new Error(`LabLink: no existe el laboratorio "${slug}"`);

  return (
    <Link
      href={`/lab/${lab.slug}`}
      className="not-prose group my-8 flex items-center justify-between gap-6 rounded-xl border border-rule-strong bg-surface px-5 py-4 !text-ink !no-underline transition-colors hover:border-ink"
    >
      <span className="space-y-1.5">
        <span className="label flex items-center gap-3 text-muted">
          Laboratorio vivo · {lab.title}
          <OriginRail origins={lab.origins} />
        </span>
        <span className="block text-[1.02rem] leading-snug">{children ?? lab.question}</span>
      </span>
      <span aria-hidden className="display text-2xl transition-transform group-hover:translate-x-1">
        →
      </span>
    </Link>
  );
}
