import type { Metadata } from "next";
import { LabFrame, C } from "@/components/lab/lab-frame";
import { listSignatures } from "@/lib/lab/guestbook-store";
import { LibroDeVisitas } from "./libro-de-visitas";
import { signGuestbook } from "./actions";

export const metadata: Metadata = { title: "Lab · Server Actions" };

export default async function ServerActionsLab() {
  // Lectura cacheada (use cache + cacheTag): entra al static shell.
  const signatures = await listSignatures();

  return (
    <LabFrame
      slug="acciones"
      intro={
        <p>
          Un libro de visitas con todo lo que una mutación de producción necesita: validación en el servidor, errores
          devueltos como estado, UI optimista y <C>updateTag</C> para que veas tu firma sin recargar.
        </p>
      }
      observe={[
        <>Al firmar, tu entrada aparece al instante con borde discontinuo (optimista). Tras ~1,2 s se sustituye por la real.</>,
        <>Envía un nombre de una letra: el error llega desde el servidor y lo escrito no se pierde.</>,
        <>
          La lista es una lectura cacheada: sin <C>updateTag</C>, seguirías viendo la versión anterior.
        </>,
      ]}
      verify={[
        <>
          DevTools → Network: el envío es un POST a <C>/lab/acciones</C> con la cabecera <C>Next-Action</C>. La respuesta trae el
          estado y el RSC actualizado en un solo viaje.
        </>,
        <>Desactiva JavaScript y firma: el formulario sigue funcionando como un POST HTML clásico (mejora progresiva).</>,
        <>
          Reinicia el servidor: las firmas desaparecen. El almacén está en memoria a propósito, ver{" "}
          <C>src/lib/lab/guestbook-store.ts</C>.
        </>,
      ]}
    >
      <LibroDeVisitas signatures={signatures} signAction={signGuestbook} />
    </LabFrame>
  );
}
