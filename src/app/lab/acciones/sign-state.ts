/** Estado que la Server Action devuelve y useActionState conserva. */
export interface SignState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors: { author?: string; message?: string };
  /** Valores enviados, para no perder lo escrito si hay error. */
  fields?: { author: string; message: string };
}

export const initialSignState: SignState = { status: "idle", fieldErrors: {} };
