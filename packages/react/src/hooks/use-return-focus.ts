import { useRef, type FocusEvent, type FocusEventHandler } from "react"

interface Props<T> {
  onFocus?: FocusEventHandler<T>
  onCloseAutoFocus?: (event: Event) => void
}

/** Se le puede dar el foco: sigue en la página, y no en una ventana que se está cerrando. */
export function canFocus(element: HTMLElement | null): element is HTMLElement {
  return !!element?.isConnected && !element.closest('[role="dialog"][data-state="closed"], [role="alertdialog"][data-state="closed"]')
}

/**
 * Al cerrar una ventana o un panel, el foco vuelve a donde estaba. Radix solo lo devuelve a su `Trigger`: lo que se abre
 * desde el código no lo tiene, y con el teclado había que empezar otra vez desde arriba.
 */
export function useReturnFocus<T extends HTMLElement>({ onFocus, onCloseAutoFocus }: Props<T>) {
  /** De dónde ha venido el foco cada vez que ha entrado. El último, al final. */
  const from = useRef<HTMLElement[]>([])
  return {
    onFocus: (event: FocusEvent<T>) => {
      onFocus?.(event)
      const before = event.relatedTarget
      if (!(before instanceof HTMLElement) || event.currentTarget.contains(before)) return
      if ("radixFocusGuard" in before.dataset) return
      // Un botón puede apagarse o desaparecer con lo que se ha hecho aquí: entonces, a la ventana en la que estaba.
      const behind = before.closest<HTMLElement>('[role="dialog"]')
      const last = behind ? [behind, before] : [before]
      from.current = [...from.current.filter((element) => element.isConnected && !last.includes(element)), ...last]
    },
    onCloseAutoFocus: (event: Event) => {
      const back = from.current.reverse()
      from.current = []
      onCloseAutoFocus?.(event)
      if (event.defaultPrevented) return
      const focused = () => document.activeElement !== document.body && document.activeElement !== null
      // Si ya lo tiene otra cosa, es que se ha pulsado: se queda ahí.
      if (!focused()) back.some((element) => canFocus(element) && (element.focus({ preventScroll: true }), focused()))
      if (focused()) event.preventDefault()
    },
  }
}
