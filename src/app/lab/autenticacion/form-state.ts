/** Estado compartido por los formularios del laboratorio (fuera del archivo "use server"). */
export interface FormState {
  ok?: boolean;
  error?: string;
  /** Valor a restaurar si hubo error. */
  username?: string;
}

export const initialFormState: FormState = {};
