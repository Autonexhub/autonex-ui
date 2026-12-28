import { useRef, type FocusEvent, type FocusEventHandler } from "react"

interface Props<T> {
  onFocus?: FocusEventHandler<T>
  onBlur?: FocusEventHandler<T>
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
export function useReturnFocus<T extends HTMLElement>({ onFocus, onBlur, onCloseAutoFocus }: Props<T>) {
  /** De dónde ha venido el foco y adónde se ha ido, fuera de aquí. Lo último, al final. */
  const outside = useRef<HTMLElement[]>([])
  const remember = (event: FocusEvent<T>) => {
    const other = event.relatedTarget
    if (!(other instanceof HTMLElement) || event.currentTarget.contains(other) || "radixFocusGuard" in other.dataset) return
    // Un botón puede apagarse o desaparecer con lo que se ha hecho aquí: entonces, a la ventana en la que estaba.
    const behind = other.closest<HTMLElement>('[role="dialog"]')
    const last = behind ? [behind, other] : [other]
    outside.current = [...outside.current.filter((element) => element.isConnected && !last.includes(element)), ...last]
    return other
  }
  return {
    onFocus: (event: FocusEvent<T>) => {
      onFocus?.(event)
      remember(event)
    },
    onBlur: (event: FocusEvent<T>) => {
      onBlur?.(event)
      const { currentTarget: content, target } = event
      // Un menú devuelve el foco a su botón al irse, y se lo quitaba a la ventana que acababa de abrir si su campo lleva
      // `autoFocus`. Lo de detrás de una ventana está escondido: ahí no puede ir mientras esté abierta.
      const hidden = remember(event)?.closest('[aria-hidden="true"]')
      if (hidden && content.dataset.state === "open" && content.contains(target)) target.focus({ preventScroll: true })
    },
    onCloseAutoFocus: (event: Event) => {
      const back = outside.current.reverse()
      outside.current = []
      onCloseAutoFocus?.(event)
      if (event.defaultPrevented) return
      const focused = () => document.activeElement !== document.body && document.activeElement !== null
      // Si ya lo tiene otra cosa, es que se ha pulsado: se queda ahí.
      if (!focused()) back.some((element) => canFocus(element) && (element.focus({ preventScroll: true }), focused()))
      if (focused()) event.preventDefault()
    },
  }
}
