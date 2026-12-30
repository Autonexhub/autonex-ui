import { parseColor } from "./color"

/** Las letras que hay para elegir. `family` es el nombre que pone cada paquete, y la app carga solo el de la suya. */
export const FONTS = {
  inter: { name: "Inter", family: "Inter Variable", package: "@fontsource-variable/inter" },
  figtree: { name: "Figtree", family: "Figtree Variable", package: "@fontsource-variable/figtree" },
  manrope: { name: "Manrope", family: "Manrope Variable", package: "@fontsource-variable/manrope" },
  "dm-sans": { name: "DM Sans", family: "DM Sans Variable", package: "@fontsource-variable/dm-sans" },
  "nunito-sans": { name: "Nunito Sans", family: "Nunito Sans Variable", package: "@fontsource-variable/nunito-sans" },
  montserrat: { name: "Montserrat", family: "Montserrat Variable", package: "@fontsource-variable/montserrat" },
} as const
export type FontId = keyof typeof FONTS

export const RADII = { sharp: "0.15rem", soft: "0.45rem", round: "0.7rem" } as const

/** Los colores que son de la marca. Los demás (bien, aviso, error, la IA y las gráficas) dicen algo y no cambian nunca. */
export const BRAND_TOKENS = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground",
  "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground",
  "brand", "brand-soft", "brand-foreground", "brand-text", "border", "input", "ring",
  "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground", "sidebar-accent", "sidebar-accent-foreground",
  "sidebar-border", "sidebar-ring",
] as const
export type BrandToken = (typeof BRAND_TOKENS)[number]
export type BrandColors = Record<BrandToken, string>

/** El tema de una marca. Solo hacen falta el nombre y el color principal: lo demás se calcula. */
export interface BrandTheme {
  version: 1
  name: string
  /** El del botón principal y el aro del foco, en hexadecimal. */
  primary: string
  /** El de «En curso» y las burbujas del agente. Si no se dice, el principal. */
  secondary?: string
  /** Los grises: neutros, tirando a marrón o tirando a azul. */
  gray?: "neutral" | "warm" | "cool"
  font?: FontId
  radius?: keyof typeof RADII
  /** El fondo de las barras: gris, o con un poco del color principal. */
  sidebar?: "light" | "tinted"
  /** `light`: sin tema oscuro. */
  modes?: "both" | "light"
  /** Colores puestos a mano, que ganan a los calculados. */
  light?: Partial<BrandColors>
  dark?: Partial<BrandColors>
}

export type ParsedTheme = { ok: true; theme: BrandTheme } | { ok: false; problems: string[] }

const OPTIONS: Record<string, readonly string[]> = {
  gray: ["neutral", "warm", "cool"],
  font: Object.keys(FONTS),
  radius: Object.keys(RADII),
  sidebar: ["light", "tinted"],
  modes: ["both", "light"],
}
const KEYS = ["version", "name", "primary", "secondary", ...Object.keys(OPTIONS), "light", "dark"]
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)

/**
 * Lee un tema pegado o guardado. Lo que no conoce lo rechaza en lugar de saltárselo: el resultado acaba dentro de un
 * `<style>`, y ahí solo pueden llegar colores y opciones de la lista.
 */
export function parseTheme(input: unknown): ParsedTheme {
  let value = input
  if (typeof input === "string") {
    try {
      value = JSON.parse(input)
    } catch {
      return { ok: false, problems: ["No se entiende: no es un tema copiado de aquí."] }
    }
  }
  if (!isRecord(value)) return { ok: false, problems: ["No se entiende: no es un tema copiado de aquí."] }

  const problems: string[] = []
  const theme = value
  for (const key of Object.keys(theme)) if (!KEYS.includes(key)) problems.push(`«${key}» no existe en un tema.`)
  if (theme.version !== 1) problems.push("«version» tiene que ser 1.")
  if (typeof theme.name !== "string" || !theme.name.trim() || theme.name.length > 60) problems.push("Falta el nombre, de 60 letras como mucho.")
  if (typeof theme.primary !== "string" || !HEX.test(theme.primary)) problems.push("Falta el color principal, como «#2F6F62».")
  if (theme.secondary !== undefined && (typeof theme.secondary !== "string" || !HEX.test(theme.secondary)))
    problems.push("«secondary» tiene que ser un color, como «#2F6F62».")
  for (const [key, options] of Object.entries(OPTIONS))
    if (theme[key] !== undefined && !options.includes(theme[key] as string)) problems.push(`«${key}» tiene que ser uno de estos: ${options.join(", ")}.`)
  for (const mode of ["light", "dark"]) {
    const colors = theme[mode]
    if (colors === undefined) continue
    if (!isRecord(colors)) {
      problems.push(`«${mode}» tiene que ser una lista de colores.`)
      continue
    }
    for (const [token, color] of Object.entries(colors)) {
      if (!(BRAND_TOKENS as readonly string[]).includes(token)) problems.push(`«${mode}.${token}» no es un color de la marca.`)
      else if (typeof color !== "string" || !parseColor(color)) problems.push(`«${mode}.${token}» no es un color.`)
    }
  }
  return problems.length ? { ok: false, problems } : { ok: true, theme: theme as unknown as BrandTheme }
}
