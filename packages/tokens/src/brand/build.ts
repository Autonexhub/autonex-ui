import { DARK, LIGHT, type Token } from "./base"
import { colorOf, contrast, nearest, over, toHex, toLch, worst } from "./color"
import { FONTS, RADII, type BrandColors, type BrandTheme, type BrandToken } from "./schema"

export type Mode = "light" | "dark"
export type ThemeColors = Record<Token, string>
export interface BuiltTheme {
  light: ThemeColors
  /** El mismo que `light` si la marca no tiene tema oscuro. */
  dark: ThemeColors
  /** El nombre de la letra, para `font-family`. */
  font: string
  radius: string
}

export const BASE: Record<Mode, ThemeColors> = { light: LIGHT, dark: DARK }
/** Con menos viveza que esto, un color es un gris. */
const GRAY = 0.03

/** La letra que se lee encima de un color: blanca siempre que se pueda. */
const textOn = (color: string) => ["#ffffff", "#161617"].find((text) => contrast(text, color) >= 4.5) ?? "#000000"

const GRAYS: BrandToken[] = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "secondary", "secondary-foreground",
  "muted", "muted-foreground", "accent", "accent-foreground", "border", "input",
  "sidebar", "sidebar-foreground", "sidebar-accent", "sidebar-accent-foreground", "sidebar-border",
]
const TINT = { warm: { c: 0.006, h: 70 }, cool: { c: 0.01, h: 255 } }

/** Los grises con otro tono y la misma claridad: se leen igual. El blanco y las líneas medio transparentes se quedan. */
function grays(mode: Mode, gray: BrandTheme["gray"]): Partial<BrandColors> {
  if (!gray || gray === "neutral") return {}
  const tinted = GRAYS.map((token) => {
    const { l } = toLch(BASE[mode][token])
    const keep = l > 0.999 || colorOf(BASE[mode][token]).alpha < 1
    return [token, keep ? BASE[mode][token] : toHex({ l, ...TINT[gray] })]
  })
  return Object.fromEntries(tinted)
}

/** Las barras con un poco del color principal, siempre claras en claro: encima llevan el texto normal de la página. */
function tintedSidebar(mode: Mode, primary: string): Partial<BrandColors> {
  const { c, h } = toLch(primary)
  // Siempre menos vivo que el propio color: el de una marca apagada también lo es.
  const tint = (l: number, most: number) => toHex({ l, c: Math.min(c / 5, most), h })
  return mode === "light"
    ? { sidebar: tint(0.965, 0.016), "sidebar-accent": tint(0.925, 0.03), "sidebar-border": tint(0.905, 0.025) }
    : { sidebar: tint(0.215, 0.02), "sidebar-accent": tint(0.285, 0.03) }
}

function colorsOf(theme: BrandTheme, mode: Mode): ThemeColors {
  const hand = theme[mode] ?? {}
  const surfaces = {
    ...BASE[mode],
    ...grays(mode, theme.gray),
    ...(theme.sidebar === "tinted" ? tintedSidebar(mode, theme.primary) : {}),
    ...hand,
  }
  const backgrounds = [surfaces.background, surfaces.card, surfaces.muted]

  /** El color de la marca donde tiene que verse: igual si ya se ve, y si no, más claro o más oscuro lo justo. */
  const visible = (color: string, ratio: number, on = backgrounds) => nearest(color, (c) => worst(c, on) >= ratio) ?? surfaces.foreground
  /** En oscuro, un negro o un gris de marca pasa a ser casi blanco, como el botón de Autonex. */
  const forDark = (color: string, ratio: number) => {
    const lch = toLch(color)
    return lch.c < GRAY ? toHex({ ...lch, l: 0.922 }) : visible(color, ratio)
  }

  // El principal también es letra, la de los enlaces: pide 4,5. En claro va tal cual lo ha elegido la marca, y si no llega lo
  // dice `checkTheme`.
  const primary = hand.primary ?? (mode === "light" ? theme.primary : forDark(theme.primary, 4.5))
  const chosen = theme.secondary ?? theme.primary
  const brand = hand.brand ?? (mode === "light" ? visible(chosen, 3) : forDark(chosen, 3))
  const { l, c, h } = toLch(brand)
  const soft =
    hand["brand-soft"] ??
    (mode === "light"
      ? toHex({ l: 0.95, c: Math.min(c / 4, 0.035), h })
      : `rgba(${colorOf(toHex({ l, c, h })).rgb.map((v) => Math.round(v * 255)).join(", ")}, 0.18)`)
  // Una etiqueta pinta el color al 10 % en claro y al 20 % en oscuro, y puede salir en una fila elegida, que es gris.
  const badge = backgrounds.flatMap((under) => [under, over(soft, under), over(brand, under, mode === "light" ? 0.1 : 0.2)])
  const ring = visible(primary, 3)

  return {
    ...surfaces,
    primary,
    "primary-foreground": textOn(primary),
    brand,
    "brand-soft": soft,
    "brand-foreground": textOn(brand),
    "brand-text": visible(brand, 4.5, badge),
    ring,
    "sidebar-primary": primary,
    "sidebar-primary-foreground": textOn(primary),
    "sidebar-ring": visible(primary, 3, [surfaces.sidebar]),
    ...hand,
  }
}

/** Todos los valores de una marca, en claro y en oscuro. */
export function buildTheme(theme: BrandTheme): BuiltTheme {
  const light = colorsOf(theme, "light")
  return {
    light,
    dark: theme.modes === "light" ? light : colorsOf(theme, "dark"),
    font: FONTS[theme.font ?? "inter"].family,
    radius: RADII[theme.radius ?? "soft"],
  }
}
