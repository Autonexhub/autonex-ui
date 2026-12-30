import { DARK, LIGHT } from "../base"
import { BRAND_TOKENS, type BrandColors, type BrandTheme } from "../schema"

const own = (colors: typeof LIGHT) => Object.fromEntries(BRAND_TOKENS.map((token) => [token, colors[token]])) as BrandColors

/** La marca de siempre, con todo puesto a mano. No hace falta ponerla: es la de `index.css`. */
export const autonex: BrandTheme = { version: 1, name: "Autonex", primary: "#161617", secondary: "#2F75FF", light: own(LIGHT), dark: own(DARK) }

// Ejemplos inventados, para ver los componentes con otra cara. Este repositorio es público: aquí no va el tema de ningún cliente.
export const spa: BrandTheme = { version: 1, name: "Spa", primary: "#3E6B7A", gray: "cool", font: "figtree", radius: "round", sidebar: "tinted" }
export const calido: BrandTheme = { version: 1, name: "Cálido", primary: "#8A4B6B", secondary: "#B0603A", gray: "warm", font: "nunito-sans", sidebar: "tinted" }
export const altoContraste: BrandTheme = {
  version: 1,
  name: "Alto contraste",
  primary: "#0A2A8C",
  radius: "sharp",
  light: { foreground: "#000000", "card-foreground": "#000000", "popover-foreground": "#000000", "muted-foreground": "#3D3D40", border: "#8A8A8E" },
  dark: { "muted-foreground": "#D4D4D8", border: "#8A8A8E" },
}

/** Por su identificador, el que va en `data-brand`. */
export const THEMES = { autonex, spa, calido, "alto-contraste": altoContraste } as const satisfies Record<string, BrandTheme>
