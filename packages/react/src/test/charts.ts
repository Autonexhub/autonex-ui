import { waitFor } from "@testing-library/react"
import { beforeAll, beforeEach, vi } from "vitest"
import { loadECharts } from "../components/charts/echarts"

/** happy-dom no da medidas y una gráfica espera a tenerlas. */
export function sizeCharts(width = 640, height = 288) {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(width)
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(height)
}

/** Al principio de un archivo que pinte gráficas: ECharts ya bajado y todo con medidas. */
export function useCharts() {
  beforeAll(async () => {
    // Tampoco trae canvas, con el que ECharts mide los textos: sin él, los calcula.
    Object.assign(HTMLElement.prototype, { getContext: () => null })
    // Con el resultado a la vista en la promesa, `use()` no espera ni un instante.
    const loading = loadECharts()
    Object.assign(loading, { status: "fulfilled", value: await loading })
  })
  beforeEach(() => {
    vi.restoreAllMocks()
    sizeCharts()
    // Sin animación, para no esperarla.
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: query.includes("reduced-motion") }) as MediaQueryList)
    // Ni calcula `color-mix()`: todos los colores salen grises.
    const computed = window.getComputedStyle.bind(window)
    vi.spyOn(window, "getComputedStyle").mockImplementation((el) =>
      el.nodeName === "SPAN" && (el as HTMLElement).hidden ? ({ color: "color(srgb 0.5 0.5 0.5)" } as CSSStyleDeclaration) : computed(el),
    )
  })
}

/** Lo que se lee en el dibujo, una vez pintado. */
export async function drawnText(container: HTMLElement): Promise<string[]> {
  return waitFor(() => {
    const texts = [...container.querySelectorAll("svg text")].map((t) => t.textContent ?? "")
    if (texts.length === 0) throw new Error("La gráfica aún no está pintada")
    return texts
  })
}

/** Dónde empieza (o acaba, según `anchor`) un texto del dibujo, en píxeles. */
export function textAt(container: HTMLElement, text: string) {
  const el = [...container.querySelectorAll("svg text")].find((t) => t.textContent?.replace(/\u00a0/g, " ") === text)
  const at = /matrix\(1,0,0,1,([\d.-]+),([\d.-]+)\)|translate\(([\d.-]+)[ ,]([\d.-]+)\)/.exec(el?.getAttribute("transform") ?? "")?.filter((v) => v !== undefined) ?? []
  return { x: Number(at[1]), y: Number(at[2]), anchor: el?.getAttribute("text-anchor") ?? "start" }
}
