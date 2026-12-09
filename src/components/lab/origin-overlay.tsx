"use client";

import { useState } from "react";

/**
 * Isla cliente que envuelve contenido del servidor (children) y permite
 * resaltar el origen de cada región. Ejemplo del patrón "Server dentro de
 * Client vía children": las regiones siguen renderizándose en el servidor.
 */
export function OriginOverlay({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);

  return (
    <div data-show-origins={visible ? "true" : "false"} className="group/overlay">
      <label className="mb-4 inline-flex cursor-pointer items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="accent-ink" />
        Resaltar el origen de cada región
      </label>
      {children}
    </div>
  );
}
