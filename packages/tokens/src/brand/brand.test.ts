import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { DARK, LIGHT } from "./base"
import { contrast, parseColor, toHex, toLch } from "./color"
import { BRAND_TOKENS, buildTheme, checkTheme, parseTheme, themeCss, THEMES, type BrandTheme } from "./index"

const theme = (more: Partial<BrandTheme> = {}): BrandTheme => ({ version: 1, name: "Prueba", primary: "#3E6B7A", ...more })
const errors = (t: BrandTheme) => checkTheme(t).filter((p) => p.level === "error")

/** Los colores de `index.css`, sin sus comentarios. */
const css = readFileSync(join(process.cwd(), "src/index.css"), "utf8").replace(/\/\*[^]*?\*\//g, "")
const inCss = (rules: string) => Object.fromEntries([...rules.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]))
const [light, dark] = css.split(".dark {").map(inCss)

describe("Autonex", () => {
  it("da exactamente los valores de `index.css`, en claro y en oscuro", () => {
    const { radius, ...colors } = light
    const built = buildTheme(THEMES.autonex)
    expect(built.light).toEqual(colors)
    expect(built.dark).toEqual(dark)
    expect(built.radius).toBe(radius)
    expect(built.font).toBe("Inter Variable")
  })
})

describe("colores", () => {
  it("ida y vuelta por OKLCH, el mismo color", () => {
    for (const hex of ["#2f75ff", "#000000", "#ffffff", "#b3392e", "#fff200", "#00ff00"]) expect(toHex(toLch(hex))).toBe(hex)
  })
  it("el contraste es el de siempre", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5)
    expect(contrast("#767676", "#ffffff")).toBeCloseTo(4.54, 2)
  })
  it("lee solo colores", () => {
    expect(parseColor("oklch(1 0 0 / 10%)")).toEqual({ rgb: [expect.closeTo(1, 4), expect.closeTo(1, 4), expect.closeTo(1, 4)], alpha: 0.1 })
    for (const no of ["red", "", "#12", "url(x)", "var(--x)", "#fff;}", "rgba(1,2)", "oklch(1 0 0);color:red"]) expect(parseColor(no)).toBeNull()
  })
})

describe("temas incluidos", () => {
  it.each(Object.entries(THEMES))("%s se lee en claro y en oscuro", (_, t) => expect(checkTheme(t)).toEqual([]))
  it.each(Object.entries(THEMES))("%s se copia y se pega igual", (_, t) => expect(parseTheme(JSON.stringify(t))).toEqual({ ok: true, theme: t }))
})

describe("cualquier color", () => {
  // Siempre los mismos 200, para que un fallo se pueda repetir.
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const colors = Array.from({ length: 200 }, () => `#${Math.floor(random() * 0x1000000).toString(16).padStart(6, "0")}`)
  const looks: Partial<BrandTheme>[] = [{}, { gray: "warm", sidebar: "tinted" }, { gray: "cool", sidebar: "tinted" }]

  it.each(looks)("se lee, o se dice que no se ve y se propone uno parecido que sí: %o", (look) => {
    let refused = 0
    for (const primary of colors) {
      const problems = errors(theme({ ...look, primary }))
      if (!problems.length) continue
      refused++
      expect(new Set(problems.map((p) => p.token)), primary).toEqual(new Set(["primary"]))
      expect(errors(theme({ ...look, primary: problems[0].suggestion! })), primary).toEqual([])
    }
    expect(refused).toBeGreaterThan(10)
    expect(refused).toBeLessThan(150)
  })
  it("el segundo color nunca estropea nada: se ajusta solo", () => {
    for (const secondary of colors) expect(errors(theme({ secondary })), secondary).toEqual([])
  })
})

describe("lo que se calcula", () => {
  it("el principal va tal cual en claro, y en oscuro se aclara si hace falta", () => {
    const built = buildTheme(theme({ primary: "#0A2A8C" }))
    expect(built.light.primary).toBe("#0A2A8C")
    expect(contrast(built.dark.primary, toHex(toLch(built.dark.card)))).toBeGreaterThanOrEqual(4.5)
  })
  it("los colores que dicen algo son los mismos en todas las marcas", () => {
    const fixed = (Object.keys(LIGHT) as (keyof typeof LIGHT)[]).filter((t) => !(BRAND_TOKENS as readonly string[]).includes(t))
    expect(fixed).toContain("destructive")
    const built = buildTheme(THEMES.calido)
    for (const token of fixed) expect([built.light[token], built.dark[token]]).toEqual([LIGHT[token], DARK[token]])
  })
  it("lo puesto a mano gana, y lo demás se calcula con ello", () => {
    const built = buildTheme(theme({ light: { primary: "#ffe08a" } }))
    expect(built.light.primary).toBe("#ffe08a")
    expect(built.light["primary-foreground"]).toBe("#161617")
  })
  it("sin tema oscuro, la clase `dark` no cambia nada", () => {
    const built = buildTheme(theme({ modes: "light" }))
    expect(built.dark).toEqual(built.light)
  })
  it("dice una sola vez lo que le pasa a un color, con su nombre", () => {
    expect(checkTheme(theme({ primary: "#F2C94C" }))).toMatchObject([
      { token: "primary", against: ["background", "card"], message: "En claro, el color principal no se lee bien sobre el fondo de la página y las tarjetas." },
    ])
  })
  it("avisa de un principal que parece un error, pero lo deja", () => {
    expect(checkTheme(theme({ primary: "#B03A30" }))).toMatchObject([{ level: "warning", against: ["destructive"] }])
  })
  it("si un fondo puesto a mano tapa un color que no se toca, propone otro fondo", () => {
    const problem = errors(theme({ light: { muted: "#C98A84" } })).find((p) => p.against.includes("destructive-text"))
    expect(problem).toMatchObject({ token: "muted" })
    expect(contrast(LIGHT["destructive-text"], problem!.suggestion!)).toBeGreaterThanOrEqual(4.5)
  })
})

describe("los campos", () => {
  it("cuenta que se pintan con el color de su borde, a la mitad", () => {
    expect(errors(theme({ dark: { input: "#A1A1AA" } })).some((p) => p.against.includes("input"))).toBe(true)
  })
})

describe("leer un tema", () => {
  const refused = (input: unknown) => {
    const read = parseTheme(input)
    return read.ok ? [] : read.problems
  }
  it.each([
    ["un color que cierra el estilo", { primary: "#fff</style><script>" }],
    ["una dirección", { light: { primary: "url(https://ejemplo.es/x.png)" } }],
    ["un color con más cosas detrás", { dark: { ring: "#ffffff; } body { display: none" } }],
    ["una letra que no está", { font: "comic-sans" }],
    ["algo que no se conoce", { css: "body{}" }],
    ["un color que no es de la marca", { light: { destructive: "#00ff00" } }],
    ["una opción inventada", { gray: "constructor" }],
    ["otra versión", { version: 2 }],
    ["sin nombre", { name: " " }],
  ])("rechaza %s", (_, more) => expect(refused({ ...theme(), ...more })).toHaveLength(1))
  it.each(["", "hola", "[]", "null", "3"])("rechaza «%s»", (text) => expect(refused(text)).toHaveLength(1))
  it("dice todo lo que está mal a la vez", () => expect(refused({ version: 1, font: "x" })).toHaveLength(3))
})

describe("el CSS", () => {
  it("lleva todos los colores, la letra y las esquinas, en claro y en oscuro", () => {
    const text = themeCss(THEMES.spa, "spa")
    const [first, second] = text.split("}\n")
    for (const token of Object.keys(LIGHT)) {
      expect(first).toContain(`  --${token}: `)
      expect(second).toContain(`  --${token}: `)
    }
    expect(first).toContain('--brand-font-sans: "Figtree Variable";')
    expect(second).toContain('[data-brand][data-brand="spa"].dark,')
  })
  it("no admite un identificador que se salga del selector", () => {
    for (const id of ["", "Spa", 'a"]{}', "a b"]) expect(() => themeCss(THEMES.spa, id)).toThrow()
  })
})
