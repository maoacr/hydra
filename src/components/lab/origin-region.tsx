import { ORIGINS, originColor, type Origin } from "@/lib/origins";

/**
 * Región etiquetada por origen. El contorno y la etiqueta solo se muestran
 * cuando un <OriginOverlay> ancestro los activa (data-show-origins="true").
 */
export function OriginRegion({ origin, children }: { origin: Origin; children: React.ReactNode }) {
  const color = originColor(origin);
  return (
    <div
      className="relative rounded-lg transition-[outline-color,padding] group-data-[show-origins=true]/overlay:p-3 group-data-[show-origins=true]/overlay:pt-7 group-data-[show-origins=true]/overlay:outline-2 group-data-[show-origins=true]/overlay:outline-dashed"
      style={{ outlineColor: color }}
    >
      <span
        className="label absolute left-3 top-2 hidden group-data-[show-origins=true]/overlay:inline"
        style={{ color }}
      >
        {ORIGINS[origin].short}
      </span>
      {children}
    </div>
  );
}
