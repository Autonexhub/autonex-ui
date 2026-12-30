/** Cuentas con colores. Sin React ni navegador: lo usan Storybook, el servidor y los correos, y a todos les sale lo mismo. */

/** Rojo, verde y azul de 0 a 1, y cuánto tapa. */
export interface Rgb {
  rgb: [number, number, number]
  alpha: number
}
/** Claridad (0 a 1), viveza y tono en grados: en OKLCH, dos colores con la misma claridad se ven igual de claros. */
export interface Lch {
  l: number
  c: number
  h: number
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const fromLinear = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)
const clamp = (v: number, max = 1) => Math.min(max, Math.max(0, v))

function lchToLinear({ l, c, h }: Lch): [number, number, number] {
  const [a, b] = [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)]
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ]
}

const number = "[+-]?(?:\\d+\\.?\\d*|\\.\\d+)"
const RGB = new RegExp(`^rgba?\\(\\s*(${number})\\s*,\\s*(${number})\\s*,\\s*(${number})\\s*(?:,\\s*(${number}%?)\\s*)?\\)$`, "i")
const OKLCH = new RegExp(`^oklch\\(\\s*(${number})\\s+(${number})\\s+(${number})\\s*(?:/\\s*(${number}%?)\\s*)?\\)$`, "i")
const toAlpha = (text?: string) => (text === undefined ? 1 : clamp(parseFloat(text) / (text.endsWith("%") ? 100 : 1)))

/** «#2F75FF», «#ABC», «rgba(179, 57, 46, 0.21)» u «oklch(0.205 0 0 / 10%)». Lo que no sea uno de estos no es un color. */
export function parseColor(text: string): Rgb | null {
  const value = text.trim()
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value)?.[1]
  if (hex) {
    const full = hex.length === 3 ? hex.replace(/./g, "$&$&") : hex
    return { rgb: [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as Rgb["rgb"], alpha: 1 }
  }
  const rgb = RGB.exec(value)
  if (rgb) return { rgb: rgb.slice(1, 4).map((v) => clamp(Number(v) / 255)) as Rgb["rgb"], alpha: toAlpha(rgb[4]) }
  const lch = OKLCH.exec(value)
  if (!lch) return null
  const [l, c, h] = lch.slice(1, 4).map(Number)
  return { rgb: lchToLinear({ l, c, h }).map((v) => fromLinear(clamp(v))) as Rgb["rgb"], alpha: toAlpha(lch[4]) }
}

/** El de un valor que ya se sabe que es un color. */
export function colorOf(text: string): Rgb {
  const color = parseColor(text)
  if (!color) throw new Error(`No es un color: ${text}`)
  return color
}

export function toLch(color: string): Lch {
  const [r, g, b] = colorOf(color).rgb.map(toLinear)
  const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S
  const b2 = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S
  return { l: 0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S, c: Math.hypot(a, b2), h: ((Math.atan2(b2, a) * 180) / Math.PI + 360) % 360 }
}

export const rgbToHex = (rgb: readonly number[]) =>
  `#${rgb.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, "0")).join("")}`

/** En hexadecimal. Si la pantalla no llega a un color tan vivo, le quita viveza y deja igual la claridad y el tono. */
export function toHex({ l, c, h }: Lch): string {
  const light = clamp(l)
  const fits = (chroma: number) => lchToLinear({ l: light, c: chroma, h }).every((v) => v >= -0.0005 && v <= 1.0005)
  let [low, high] = [0, c]
  if (fits(c)) low = c
  else for (let i = 0; i < 20; i++) fits((low + high) / 2) ? (low = (low + high) / 2) : (high = (low + high) / 2)
  return rgbToHex(lchToLinear({ l: light, c: low, h }).map((v) => fromLinear(clamp(v))))
}

/** Lo que se ve al pintar un color, quizá medio transparente, encima de otro. */
export function over(top: string, under: string, strength = 1): string {
  const [a, b] = [colorOf(top), colorOf(under)]
  const alpha = a.alpha * strength
  return rgbToHex(a.rgb.map((v, i) => v * alpha + b.rgb[i] * (1 - alpha)))
}

const luminance = (color: string) => {
  const [r, g, b] = colorOf(color).rgb.map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Contraste entre dos colores que tapan del todo, de 1 a 21. */
export function contrast(one: string, other: string): number {
  const [hi, lo] = [luminance(one), luminance(other)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** El peor contraste de un color con varios fondos. */
export const worst = (color: string, backgrounds: string[]) => Math.min(...backgrounds.map((b) => contrast(color, b)))

/** Cuánto se parecen a la vista: 0 es el mismo, y a partir de 0,1 ya no se confunden. */
export function distance(one: string, other: string): number {
  const [a, b] = [toLch(one), toLch(other)]
  const angle = ((a.h - b.h) * Math.PI) / 180
  return Math.sqrt((a.l - b.l) ** 2 + a.c ** 2 + b.c ** 2 - 2 * a.c * b.c * Math.cos(angle))
}

/**
 * El mismo color, más oscuro o más claro lo justo para que `works`. El que ya vale se devuelve tal cual. Nada si no hay
 * ninguno: ni el negro ni el blanco.
 */
export function nearest(color: string, works: (candidate: string) => boolean): string | null {
  if (works(color)) return color
  const lch = toLch(color)
  for (let step = 0.005; step <= 1; step += 0.005) {
    for (const l of [lch.l - step, lch.l + step]) {
      if (l < 0 || l > 1) continue
      const candidate = toHex({ ...lch, l })
      if (works(candidate)) return candidate
    }
  }
  return null
}
