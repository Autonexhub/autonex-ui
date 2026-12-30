import type { Token } from "./base"
import { buildTheme, type Mode, type ThemeColors } from "./build"
import { contrast, distance, nearest, over, worst } from "./color"
import { BRAND_TOKENS, type BrandTheme } from "./schema"

export interface ThemeProblem {
  /** `error`: no se lee o no se ve. `warning`: se puede dejar así. */
  level: "error" | "warning"
  mode: Mode
  /** El color que hay que cambiar. */
  token: Token
  /** Con cuáles no se lleva bien. */
  against: Token[]
  /** El peor contraste que tiene y el que hace falta. En un aviso no hay. */
  ratio?: number
  needed?: number
  /** El más parecido que sí vale. */
  suggestion: string | null
  message: string
}

const PAGE: Token[] = ["background", "card", "muted"]
/** Qué va encima de qué, y con cuánto contraste: 4,5 una letra, y 3 un aro o un icono. El principal es botón y también enlace. */
const PAIRS: [needed: number, top: Token, under: Token[]][] = [
  [4.5, "foreground", [...PAGE, "input", "sidebar", "brand-soft", "warning-soft"]],
  [4.5, "card-foreground", ["card"]],
  [4.5, "popover-foreground", ["popover"]],
  [4.5, "secondary-foreground", ["secondary"]],
  [4.5, "accent-foreground", ["accent"]],
  [4.5, "muted-foreground", [...PAGE, "input", "popover", "sidebar"]],
  [4.5, "primary-foreground", ["primary"]],
  [4.5, "sidebar-foreground", ["sidebar"]],
  [4.5, "sidebar-accent-foreground", ["sidebar-accent"]],
  [4.5, "brand-text", [...PAGE, "brand-soft"]],
  [4.5, "success-text", PAGE],
  [4.5, "warning-text", PAGE],
  [4.5, "destructive-text", PAGE],
  [4.5, "ai", PAGE],
  [4.5, "primary", ["background", "card"]],
  [3, "ring", ["background", "card"]],
  [3, "sidebar-ring", ["sidebar"]],
  [3, "brand", ["background", "card"]],
  [3, "brand-foreground", ["brand"]],
  [3, "sidebar-primary-foreground", ["sidebar-primary"]],
]
/** Cómo se llama cada color al decir qué le pasa. */
const NAMES: Partial<Record<Token, string>> = {
  background: "el fondo de la página",
  foreground: "el texto",
  card: "las tarjetas",
  "card-foreground": "el texto de las tarjetas",
  popover: "los menús",
  "popover-foreground": "el texto de los menús",
  primary: "el color principal",
  "primary-foreground": "el texto del botón principal",
  secondary: "el botón secundario",
  "secondary-foreground": "el texto del botón secundario",
  muted: "la fila elegida",
  "muted-foreground": "el texto gris",
  accent: "la opción señalada",
  "accent-foreground": "el texto de la opción señalada",
  input: "los campos",
  ring: "el aro del foco",
  brand: "el segundo color",
  "brand-soft": "las burbujas del agente",
  "brand-text": "el texto de «En curso»",
  "brand-foreground": "el texto sobre el segundo color",
  sidebar: "las barras",
  "sidebar-foreground": "el texto de las barras",
  "sidebar-accent": "la sección elegida",
  "sidebar-accent-foreground": "el texto de la sección elegida",
  "sidebar-primary": "el botón de las barras",
  "sidebar-primary-foreground": "el texto del botón de las barras",
  "sidebar-ring": "el aro del foco en las barras",
  "warning-soft": "las notas",
  "success-text": "el texto de «bien»",
  "warning-text": "el texto de aviso",
  "destructive-text": "el texto de error",
  ai: "el color de la IA",
}
const nameOf = (token: Token) => NAMES[token] ?? token
const list = new Intl.ListFormat("es", { type: "conjunction" })
const MODE = { light: "claro", dark: "oscuro" }
const isBrand = (token: Token) => (BRAND_TOKENS as readonly string[]).includes(token)

/** Cómo se ve cada fondo: el que es medio transparente se apoya en el peor de los de la página. */
const painted = (colors: ThemeColors, under: Token) =>
  // Un campo se pinta con el color de su borde a la mitad, sobre la página o una tarjeta.
  under === "input"
    ? [over(colors.input, colors.background, 0.5), over(colors.input, colors.card, 0.5)]
    : PAGE.map((page) => over(colors[under], over(colors[page], "#ffffff")))

function unreadable(colors: ThemeColors, mode: Mode): ThemeProblem[] {
  return PAIRS.flatMap(([needed, top, unders]): ThemeProblem[] => {
    const ratio = (under: Token) => worst(colors[top], painted(colors, under))
    const bad = unders.filter((under) => ratio(under) < needed)
    const says = (on: Token[]) => `En ${MODE[mode]}, ${nameOf(top)} ${needed === 3 ? "casi no se ve" : "no se lee bien"} sobre ${list.format(on.map(nameOf))}.`
    if (!bad.length) return []
    if (isBrand(top)) {
      const suggestion = nearest(colors[top], (c) => worst(c, unders.flatMap((under) => painted(colors, under))) >= needed)
      return [{ level: "error", mode, token: top, against: bad, ratio: Math.min(...bad.map(ratio)), needed, suggestion, message: says(bad) }]
    }
    // Los que no son de la marca no se tocan: entonces lo que se cambia es cada fondo.
    return bad.map((under) => {
      const suggestion = nearest(over(colors[under], colors.background), (c) => contrast(colors[top], c) >= needed)
      return { level: "error", mode, token: under, against: [top], ratio: ratio(under), needed, suggestion, message: says([under]) }
    })
  })
}

const MEANING: [Token, string][] = [["destructive", "error"], ["success", "«bien»"], ["warning", "aviso"]]

/** Lo que no se lee o no se ve en un tema, y lo que se puede confundir. Vacío si está bien. */
export function checkTheme(theme: BrandTheme): ThemeProblem[] {
  const { light, dark } = buildTheme(theme)
  const alike = MEANING.flatMap(([against, meaning]): ThemeProblem[] =>
    distance(light.primary, light[against]) < 0.06
      ? [{ level: "warning", mode: "light", token: "primary", against: [against], suggestion: null, message: `El color principal se parece al de ${meaning}: un botón se puede confundir con un estado.` }]
      : [],
  )
  return [...unreadable(light, "light"), ...(theme.modes === "light" ? [] : unreadable(dark, "dark")), ...alike]
}
