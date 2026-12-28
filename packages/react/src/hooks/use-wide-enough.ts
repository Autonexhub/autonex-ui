import { useLayoutEffect, useState } from "react"

/**
 * Si un trozo de la pantalla mide al menos esos rem de ancho: `const [body, wide] = useWideEnough(46)`. Se mira otra vez cuando
 * cambia de tamaño. Es para lo que cambia de sitio según lo que quepa, como los datos al lado de una conversación. Lo que solo
 * cambia de forma va en el CSS, con `@container`.
 */
export function useWideEnough(rem: number) {
  const [box, ref] = useState<HTMLElement | null>(null)
  const [wide, setWide] = useState(false)
  useLayoutEffect(() => {
    if (!box) return
    const measure = () => setWide(box.offsetWidth >= rem * parseFloat(getComputedStyle(document.documentElement).fontSize))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [box, rem])
  return [ref, wide] as const
}
