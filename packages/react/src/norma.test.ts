import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

// Norma de la librería: lo que no puede volver a entrar, ni en los componentes ni en Storybook. Si una línea cae aquí,
// se cambia la línea; las excepciones son las que se nombran abajo y nada más.

const repo = join(process.cwd(), "../..")
const filesIn = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((f) => f.isFile() && /\.(tsx?|mdx)$/.test(f.name))
    .map((f) => join(f.parentPath, f.name))

const all = [...filesIn(join(repo, "packages/react/src")), ...filesIn(join(repo, "apps/storybook/stories"))]
  .filter((file) => !file.endsWith("norma.test.ts"))
  .map((file) => ({ name: relative(repo, file), lines: readFileSync(file, "utf8").split("\n") }))
/** Los originales de shadcn/ui se dejan como vienen. */
const own = all.filter((f) => !f.name.startsWith("packages/react/src/components/ui/"))

const find = (files: typeof all, breaks: (line: string) => boolean): string[] =>
  files.flatMap((f) => f.lines.flatMap((line, i) => (breaks(line) ? [`${f.name}:${i + 1}: ${line.trim().slice(0, 140)}`] : [])))

describe("textos", () => {
  it("sin punto medio: coma dentro de una frase, espacio entre datos sueltos u otra línea", () => {
    expect(find(all, (l) => l.includes("\u00b7"))).toEqual([])
  })
  it("sin mayúsculas sostenidas", () => {
    expect(find(own, (l) => /(?<!first-letter:)\buppercase\b/.test(l))).toEqual([])
  })
})

describe("letra", () => {
  // Imitan otra app (WhatsApp) o no caben a 12 px (rejilla de horas).
  const small = /(whats-app-preview|time-grid)\.tsx$/i
  it("tamaños de la escala, y 12 px como poco", () => {
    expect(find(own.filter((f) => !small.test(f.name)), (l) => /\btext-\[[\d.]+(px|rem|em)\]/.test(l))).toEqual([])
  })
  it("tres pesos: 600 solo en cifras grandes y títulos de página, 500 en títulos y nombres, 400 en el resto", () => {
    const bigOrWritten = /\btext-(lg|xl|[2-9]xl)\b|\bprose-/
    expect(find(own, (l) => /\bfont-(semibold|bold|extrabold|black)\b/.test(l) && !bigOrWritten.test(l))).toEqual([])
    expect(find(own, (l) => /\bfont-(\[\d+\]|light|thin|extralight)/.test(l))).toEqual([])
  })
})

describe("montaje", () => {
  it("cada opción de una lista o de un menú, dentro de su grupo: suelta sale pegada al borde", () => {
    const list = "Select|DropdownMenu|ContextMenu|Menubar|Command"
    const group = new RegExp(`<((?:${list})(?:Radio)?Group)\\b(?:(?!<\\1\\b)[^])*?</\\1>`, "g")
    const item = new RegExp(`<(?:${list})(?:Checkbox|Radio)?Item\\b`, "g")
    const loose = (code: string): string[] => {
      const rest = code.replace(group, "")
      return rest === code ? (code.match(item) ?? []) : loose(rest)
    }
    expect(own.flatMap((f) => loose(f.lines.join("\n")).map((tag) => `${f.name}: ${tag}`))).toEqual([])
  })
})

describe("contraste del tema claro", () => {
  const css = readFileSync(join(repo, "packages/tokens/src/index.css"), "utf8")
  const light = css.slice(css.indexOf(":root"), css.indexOf(".dark"))
  const token = (name: string) => new RegExp(`--${name}: (#[0-9A-Fa-f]{6});`).exec(light)?.[1] ?? `falta --${name}`
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(token(a)), luminance(token(b))].sort((x, y) => y - x)
    return Math.round(((hi + 0.05) / (lo + 0.05)) * 10) / 10
  }
  it.each([
    ["foreground", "background"],
    ["foreground", "muted"],
    ["muted-foreground", "background"],
    ["muted-foreground", "muted"],
    ["brand-text", "background"],
    ["brand-text", "brand-soft"],
    ["warning-text", "background"],
    ["warning-text", "warning-soft"],
    ["foreground", "warning-soft"],
    ["destructive", "destructive-soft"],
    ["success", "success-soft"],
    ["ai", "ai-soft"],
  ])("%s sobre %s se lee (4,5 o más)", (text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5)
  })
})
