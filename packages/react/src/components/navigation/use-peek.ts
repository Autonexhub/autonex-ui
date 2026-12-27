import { useEffect, useRef, useState, type RefObject } from "react"

// Un respiro al entrar y otro al salir: rozar el menú no saca nada, y del menú a la lista se puede ir en diagonal.
const OPEN_DELAY = 100
const CLOSE_DELAY = 250

/**
 * La sección que enseña su lista sin haberla abierto: la que tiene el ratón encima o aquella a la que se llega con el
 * teclado. Salir de las dos barras la quita. Lo que se abre desde ellas (Marcadores, el menú del usuario) cuenta como
 * dentro aunque se pinte fuera: por eso va con los eventos de React y no con los del documento.
 */
export function usePeek(root: RefObject<HTMLElement | null>) {
  const [peek, setPeek] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const inside = useRef({ mouse: false, focus: false, press: false })

  const cancel = () => clearTimeout(timer.current)
  const later = (delay: number, run: () => void) => {
    cancel()
    timer.current = setTimeout(run, delay)
  }

  useEffect(() => {
    const onPress = () => {
      if (!inside.current.press) setPeek(null)
      inside.current.press = false
    }
    document.addEventListener("mousedown", onPress)
    return () => {
      document.removeEventListener("mousedown", onPress)
      clearTimeout(timer.current)
    }
  }, [])

  return {
    peek,
    setPeek,
    /** Las dos barras. */
    barsProps: {
      onMouseEnter: () => {
        inside.current.mouse = true
        cancel()
      },
      onMouseLeave: () => {
        inside.current.mouse = false
        // Quien está escribiendo en la lista no la pierde por apartar el ratón.
        later(CLOSE_DELAY, () => {
          if (!root.current?.querySelector(":focus-visible")) setPeek(null)
        })
      },
      onMouseDown: () => void (inside.current.press = true),
      onFocus: () => void (inside.current.focus = true),
      onBlur: () => {
        inside.current.focus = false
        // Aún no se sabe adónde va el foco: se mira cuando ha llegado.
        setTimeout(() => {
          if (!inside.current.focus && !inside.current.mouse) setPeek(null)
        })
      },
    },
    /** Una sección del menú, con el id de su lista, o `null` si no tiene. */
    sectionProps: (list: string | null) => ({
      onMouseEnter: () => later(OPEN_DELAY, () => setPeek(list)),
      onKeyUp: (e: { key: string }) => {
        if (e.key === "Tab") setPeek(list)
      },
    }),
    /** La lista: al llegar a ella ya no cambia por haber rozado otra sección. */
    listProps: { onMouseEnter: cancel },
  }
}
