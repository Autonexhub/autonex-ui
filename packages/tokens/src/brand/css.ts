import { buildTheme, type ThemeColors } from "./build"
import type { BrandTheme } from "./schema"

const lines = (colors: ThemeColors) => Object.entries(colors).map(([token, color]) => `  --${token}: ${color};`)

/**
 * El CSS de una marca, para un `<style>`. Se pone con `<html data-brand="id">`, y claro u oscuro sigue siendo la clase `dark`.
 * El atributo va repetido para ganar siempre a `index.css`, esté este `<style>` antes o después.
 */
export function themeCss(theme: BrandTheme, id: string): string {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new Error(`El identificador de una marca lleva minúsculas, números y guiones: «${id}»`)
  const { light, dark, font, radius } = buildTheme(theme)
  const brand = `[data-brand][data-brand="${id}"]`
  return [
    `${brand} {`,
    `  --brand-font-sans: "${font}";`,
    `  --radius: ${radius};`,
    ...lines(light),
    "}",
    `${brand}.dark,\n${brand} .dark,\n.dark ${brand} {`,
    ...lines(dark),
    "}",
    "",
  ].join("\n")
}
