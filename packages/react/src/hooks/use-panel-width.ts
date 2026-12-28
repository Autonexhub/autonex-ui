import { useState, type KeyboardEvent, type PointerEvent } from "react"

/** El ancho al que llega un panel ampliado, en px: 960, o 400 más si ya parte de mucho. Nunca pasa de lo que mide la página. */
const maxOf = (min: number) => Math.max(960, min + 400)
const STEP = 40

/**
 * El ancho de un panel que se puede ampliar: arrastrando su borde, con las flechas o con un botón. Parte de `min` y
 * recuerda el último en este navegador, con la clave `name`.
 */
export function usePanelWidth(name: string, min: number, side: string) {
  const key = `autonex-panel-${name}`
  const max = maxOf(min)
  const [width, setWidth] = useState(() => {
    try {
      return clamp(Number(localStorage.getItem(key)), min)
    } catch {
      return min
    }
  })

  const change = (next: number) => {
    const value = clamp(next, min)
    setWidth(value)
    try {
      localStorage.setItem(key, String(value))
    } catch {
      // Sin permiso para guardar, vale hasta que se cierre.
    }
  }
  // Lo que mide de verdad: en una página estrecha es menos de lo guardado.
  const current = (handle: HTMLElement) => handle.parentElement!.getBoundingClientRect().width || width
  const outwards = side === "left" ? 1 : -1

  return {
    width,
    expanded: width > min,
    toggle: () => change(width > min ? min : max),
    handleProps: {
      role: "separator",
      tabIndex: 0,
      "aria-orientation": "vertical",
      "aria-valuenow": width,
      "aria-valuemin": min,
      "aria-valuemax": max,
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button !== 0) return
        e.preventDefault()
        const handle = e.currentTarget
        const startX = e.clientX
        const startWidth = current(handle)
        const move = (event: globalThis.PointerEvent) => change(startWidth + (event.clientX - startX) * outwards)
        const stop = () => {
          handle.removeEventListener("pointermove", move)
          handle.removeEventListener("lostpointercapture", stop)
        }
        handle.setPointerCapture(e.pointerId)
        handle.addEventListener("pointermove", move)
        handle.addEventListener("lostpointercapture", stop)
      },
      onDoubleClick: () => change(min),
      onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
        const from = current(e.currentTarget)
        const next = {
          ArrowLeft: from - STEP * outwards,
          ArrowRight: from + STEP * outwards,
          Home: min,
          End: max,
        }[e.key]
        if (next === undefined) return
        e.preventDefault()
        change(next)
      },
    } as const,
  }
}

const clamp = (width: number, min: number) => Math.round(Math.min(maxOf(min), Math.max(min, width || min)))
