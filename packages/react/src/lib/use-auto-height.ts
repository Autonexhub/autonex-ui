import { useLayoutEffect, type RefObject } from "react"

/**
 * Una caja de escribir que crece con el texto. `field-sizing: content`, el de shadcn, no llega a todos los navegadores: el
 * alto se pone a mano, y el tope, en el CSS (`max-h-36`).
 */
export function useAutoHeight(ref: RefObject<HTMLTextAreaElement | null>, value: string) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight}px`
  }, [ref, value])
}
