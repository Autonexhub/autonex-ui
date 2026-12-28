import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { canFocus } from "../../hooks/use-return-focus"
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

const PANEL = '[data-slot="sheet-content"]'
/** Un campo en el que se escribe, dentro de su ventana o de su panel. */
const FIELD = "input, textarea, [contenteditable=true]"
/** Lo que se puede usar sin perder lo escrito: el panel, lo que se mira mientras se rellena y los avisos. */
const ABOVE = `${PANEL}, [data-preview], [data-sonner-toaster]`
/** Lo que ya actúa al apretar, sin esperar al clic: una pestaña y lo que abre un menú. */
const ON_PRESS = "[role=tab], [aria-haspopup]"
/** Un enlace que se lleva la página, y con ella lo escrito. */
const AWAY = 'a[href]:not([target="_blank"], [download], [href^="tel:"], [href^="mailto:"])'

/** Con un panel abierto al lado y algo escrito, lo que se pulsa en la página no actúa: solo pregunta. */
function useHoldPage(holding: boolean, inPage: RefObject<HTMLElement | null>, ask: (follow?: () => void) => void) {
  const latest = useRef(ask)
  useEffect(() => {
    latest.current = ask
  })
  useEffect(() => {
    if (!holding) return
    let following = false
    const hold = (event: MouseEvent) => {
      const target = event.target as Element
      if (following || !document.querySelector(`${PANEL}[data-inline][data-state="open"]`)) return
      const above = target.closest(ABOVE)
      const link = above && target.closest<HTMLAnchorElement>(AWAY)
      const elsewhere = event.metaKey || event.ctrlKey || event.shiftKey
      const page = [...document.body.children].find((element) => element.contains(inPage.current))
      if (above ? !link || elsewhere : !page?.contains(target)) return
      if (event.type !== "click" && (link || !target.closest(ON_PRESS))) return
      event.preventDefault()
      event.stopPropagation()
      if (event.type !== "click") return
      const follow = () => {
        following = true
        link?.click()
        following = false
      }
      latest.current(link ? follow : undefined)
    }
    const events = ["pointerdown", "mousedown", "click"] as const
    events.forEach((name) => document.addEventListener(name, hold, true))
    return () => events.forEach((name) => document.removeEventListener(name, hold, true))
  }, [holding, inPage])
}

/** El último campo en el que se ha escrito, para volver a él. */
function useLastField(dirty: boolean) {
  const field = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (!dirty) return
    const remember = () => {
      const at = document.activeElement
      if (at?.matches(FIELD) && at.closest(`${PANEL}, [data-slot="dialog-content"]`)) field.current = at as HTMLElement
    }
    remember()
    document.addEventListener("focusin", remember)
    return () => document.removeEventListener("focusin", remember)
  }, [dirty])
  return field
}

/**
 * Con algo escrito, pregunta antes de perderlo: al cerrar la ventana o el panel y, si el panel va al lado de la página,
 * al pulsar otra cosa en ella, que hasta entonces no actúa.
 */
export function useUnsavedChanges(
  /** Hay algo escrito sin guardar. Si al cerrarse sigue montado, `open && dirty`: cerrado ya no hay nada que perder. */
  dirty: boolean,
  close: () => void,
  labels?: Partial<UnsavedChangesLabels>,
  {
    holdPage = true,
  }: {
    /** `false` deja que la página de al lado se siga usando, porque no se lleva lo escrito. */
    holdPage?: boolean
  } = {},
): {
  asking: boolean
  /** En lugar de `close`: en la equis, Esc, Cancelar y el clic fuera. */
  tryClose: () => void
  /** Antes de otra cosa que se lleva lo escrito sin cerrar, como pasar al siguiente. */
  leave: (then: () => void) => void
  /** La pregunta, al lado de la ventana o del panel y no dentro. */
  question: ReactNode
} {
  const [asking, setAsking] = useState(false)
  const next = useRef<(() => void) | null>(null)
  const leaving = useRef(false)
  const page = useRef<HTMLSpanElement>(null)
  const field = useLastField(dirty)
  const { title, description, stay, leave: go } = { ...DEFAULT_UNSAVED_CHANGES_LABELS, ...labels }

  const ask = (then?: () => void) => {
    if (!dirty) return (then ?? close)()
    next.current = then ?? null
    leaving.current = false
    setAsking(true)
  }
  useHoldPage(dirty && holdPage, page, ask)

  return {
    asking,
    tryClose: () => ask(),
    leave: ask,
    question: (
      <>
        <span ref={page} hidden />
        <AlertDialog open={asking} onOpenChange={setAsking}>
          <AlertDialogContent
            onCloseAutoFocus={(event) => {
              if (leaving.current || !canFocus(field.current)) return
              event.preventDefault()
              field.current.focus({ preventScroll: true })
            }}
          >
            <AlertDialogHeader>
              <AlertDialogTitle>{title}</AlertDialogTitle>
              <AlertDialogDescription>{description}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{stay}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => {
                  leaving.current = true
                  const then = next.current ?? close
                  then()
                }}
              >
                {go}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    ),
  }
}
