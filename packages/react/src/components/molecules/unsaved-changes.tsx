import { useState, type ReactNode } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog"

export interface UnsavedChangesLabels {
  title: string
  description: string
  stay: string
  leave: string
}

export const DEFAULT_UNSAVED_CHANGES_LABELS: UnsavedChangesLabels = {
  title: "¿Salir sin guardar?",
  description: "Perderás lo que has escrito.",
  stay: "Seguir aquí",
  leave: "Salir sin guardar",
}

/** Al cerrar una ventana o un panel con algo escrito, pregunta antes de perderlo. */
export function useUnsavedChanges(
  /** Hay algo escrito sin guardar. */
  dirty: boolean,
  close: () => void,
  labels?: Partial<UnsavedChangesLabels>,
): {
  asking: boolean
  /** En lugar de `close`: en la equis, Esc, Cancelar y el clic fuera. */
  tryClose: () => void
  /** La pregunta, al lado de la ventana o del panel y no dentro. */
  question: ReactNode
} {
  const [asking, setAsking] = useState(false)
  const { title, description, stay, leave } = { ...DEFAULT_UNSAVED_CHANGES_LABELS, ...labels }
  return {
    asking,
    tryClose: () => (dirty ? setAsking(true) : close()),
    question: (
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{stay}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={close}>
              {leave}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
  }
}
