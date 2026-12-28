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

const find = (files: typeof all, breaks: (line: string, file: string) => boolean): string[] =>
  files.flatMap((f) => f.lines.flatMap((line, i) => (breaks(line, f.name) ? [`${f.name}:${i + 1}: ${line.trim().slice(0, 140)}`] : [])))

describe("textos", () => {
  it("sin punto medio: coma dentro de una frase, espacio entre datos sueltos u otra línea", () => {
    // En catalán «l·l» es una letra: «cancel·lar».
    expect(find(all, (l) => /(?<!l)\u00b7|\u00b7(?!l)/.test(l))).toEqual([])
  })
  it("«Eliminar», nunca «Borrar»: lo mismo no se llama de dos maneras", () => {
    const deletes = /\bborr(ar|a|an|ad[oa]s?|ará|e|en)(l[aeo]s?)?\b/i
    const [stories, library] = [all.filter((f) => f.name.startsWith("apps/")), all.filter((f) => f.name.startsWith("packages/"))]
    expect(find(stories, (l) => deletes.test(l))).toEqual([])
    // En un comentario puede ser otra cosa: vaciar un campo.
    expect(find(library, (l) => deletes.test(l) && !/^\s*(\/?\*|\/\/)/.test(l))).toEqual([])
  })
  it("sin mayúsculas sostenidas", () => {
    expect(find(own, (l) => /(?<!first-letter:)\buppercase\b/.test(l))).toEqual([])
  })
})

describe("letra", () => {
  // Imitan otra app (WhatsApp) o no caben a 12 px (rejilla de horas).
  const small = /whats-app-preview\.tsx$/i
  it("tamaños de la escala, y 12 px como poco", () => {
    expect(find(own.filter((f) => !small.test(f.name)), (l) => /\btext-\[[\d.]+(px|rem|em)\]/.test(l))).toEqual([])
  })
  it("tres pesos: 600 solo en cifras grandes y títulos de página, 500 en títulos y nombres, 400 en el resto", () => {
    const bigOrWritten = /\btext-(lg|xl|[2-9]xl)\b|\bprose-/
    // En la barra principal, el nombre de donde se está: el fondo va solo detrás del icono, y sin él no se vería.
    const here = (line: string, file: string) => file.endsWith("/app-sidebar.tsx") && line.includes("data-active:font-semibold")
    expect(find(own, (l, f) => /\bfont-(semibold|bold|extrabold|black)\b/.test(l) && !bigOrWritten.test(l) && !here(l, f))).toEqual([])
    expect(find(own, (l) => /\bfont-(\[\d+\]|light|thin|extralight)/.test(l))).toEqual([])
  })
})

describe("tema", () => {
  it("la letra va suavizada: sin `antialiased`, un Mac la pinta más gruesa", () => {
    const theme = readFileSync(join(repo, "packages/tokens/src/theme.css"), "utf8")
    expect(theme).toMatch(/body \{[^}]*@apply[^;]*\bantialiased\b/)
  })
})

describe("esquinas", () => {
  // Por debajo de 13 px (`rounded-2xl`) a un recuadro le quedan rectas al lado de los nuestros. Solo lo pequeño que se
  // nombra aquí, y con la clase que se dice.
  const small: Record<string, string> = {
    "whats-app-preview.tsx": "rounded rounded-lg", // imita la burbuja de WhatsApp
    "priority.tsx": "rounded-[5px] rounded-lg", // la casilla de `Checkbox`, y el botón a 2 px de ella
    "skeletons.tsx": "rounded-[5px]", // la casilla de `Checkbox`
    "responsive-list.tsx": "rounded-[5px]", // la casilla de `Checkbox`
    "profile-skeleton.tsx": "rounded-[5px]", // la casilla de `Checkbox`
    "prose.ts": "rounded-md rounded-xl", // código dentro de un texto
    "service-icon.tsx": "rounded-md rounded-xl", // el icono de un servicio, como la imagen de `Item`, y el de dentro de un botón
    "integrations.tsx": "rounded-xl", // el hueco de ese icono mientras carga
    "meeting-recording.tsx": "rounded-sm rounded-md rounded-xl", // la palabra buscada, dentro de una frase, y el hueco del icono
    "panel-blocks.tsx": "rounded-xl", // el cuadro de 36 px de un icono
    "app-sidebar.tsx": "rounded-lg", // el fondo de 32 px detrás de un icono de la barra principal
    "time-grid.tsx": "rounded-md rounded-xl", // la hora, y las citas: la más corta mide 22 px de alto
    "tooltip.ts": "rounded-[2px]", // la muestra de color, como en `ChartTooltip`
    "theme.ts": "rounded-xl", // el globo de una gráfica, como `Tooltip`
    "ImageCropModal.stories.tsx": "rounded-lg", // una imagen pequeña
    "tokens.tsx": "rounded-lg rounded-md", // la propia escala
    "code-editor.tsx": "rounded-[inherit]", // la del `CodeBlock` en el que va
    "Espacio.mdx": "rounded-md rounded-lg rounded-xl",
  }
  const corner = /(?<![\w-])rounded(?:-(?!(?:[trbl]{1,2}-)?(?:2xl|3xl|4xl|full|none)\b)[\w[\]().%-]+|(?![\w-]))/g
  it("ninguna por debajo de `rounded-2xl`, salvo en lo pequeño", () => {
    const found = own.flatMap((f) =>
      f.lines.flatMap((line, i) =>
        /^\s*(\/?\*|\/\/)/.test(line)
          ? []
          : (line.match(corner) ?? [])
              .filter((c) => !small[f.name.split("/").pop()!]?.split(" ").includes(c))
              .map((c) => `${f.name}:${i + 1}: ${c}`),
      ),
    )
    expect(found).toEqual([])
  })
})

describe("montaje", () => {
  it("lo que se desplaza lleva `relative`: sin él, el campo escondido de una casilla o de un selector alarga lo de detrás", () => {
    const scrolls = /(?<![\w-])overflow(-y)?-auto\b/
    expect(find(own, (l) => scrolls.test(l) && !/\b(relative|absolute|fixed|sticky)\b/.test(l))).toEqual([])
  })
  it("cada opción de una lista o de un menú, dentro de su grupo: suelta sale pegada al borde", () => {
    const list = "Select|DropdownMenu|ContextMenu|Command"
    const group = new RegExp(`<((?:${list})(?:Radio)?Group)\\b(?:(?!<\\1\\b)[^])*?</\\1>`, "g")
    const item = new RegExp(`<(?:${list})(?:Checkbox|Radio)?Item\\b`, "g")
    const loose = (code: string): string[] => {
      const rest = code.replace(group, "")
      return rest === code ? (code.match(item) ?? []) : loose(rest)
    }
    expect(own.flatMap((f) => loose(f.lines.join("\n")).map((tag) => `${f.name}: ${tag}`))).toEqual([])
  })
})

describe.each(["claro", "oscuro"])("contraste del tema %s", (theme) => {
  const [light, dark] = readFileSync(join(repo, "packages/tokens/src/index.css"), "utf8").split("\n.dark {")
  const rules = theme === "claro" ? light : dark
  const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const fromLinear = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)

  /** Un color del tema, de 0 a 1: «#B3392E», «rgba(179, 57, 46, 0.21)» o un gris, «oklch(0.205 0 0)». */
  const color = (name: string): { rgb: number[]; alpha: number } => {
    const value = new RegExp(`--${name}: ([^;]+);`).exec(rules)?.[1] ?? "no está"
    const hex = /^#(..)(..)(..)$/.exec(value)
    if (hex) return { rgb: hex.slice(1).map((v) => parseInt(v, 16) / 255), alpha: 1 }
    const grey = /^oklch\((\S+) 0 0\)$/.exec(value)
    if (grey) return { rgb: Array<number>(3).fill(fromLinear(Number(grey[1]) ** 3)), alpha: 1 }
    const soft = /^rgba\((\d+), (\d+), (\d+), (\S+)\)$/.exec(value)
    if (soft) return { rgb: soft.slice(1, 4).map((v) => Number(v) / 255), alpha: Number(soft[4]) }
    throw new Error(`--${name}: ${value}`)
  }
  /** Lo que se ve al pintar `background` encima de `surface`. «success/20» es ese color al 20 %. */
  const painted = (background: string, surface: string): number[] => {
    const [name, percent] = background.split("/")
    const [top, under] = [color(name), color(surface)]
    const alpha = percent ? Number(percent) / 100 : top.alpha
    return top.rgb.map((v, i) => v * alpha + under.rgb[i] * (1 - alpha))
  }
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map(toLinear)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }

  // Una etiqueta también sale en la fila elegida, que es gris.
  const surfaces = ["background", "card", "muted"]
  const tint = theme === "claro" ? 10 : 20
  const contrast = (text: string, background: string, on = surfaces) => {
    return Math.min(
      ...on.map((surface) => {
        const [hi, lo] = [luminance(color(text).rgb), luminance(painted(background, surface))].sort((x, y) => y - x)
        return (hi + 0.05) / (lo + 0.05)
      }),
    )
  }
  it.each(
    [
      ["foreground", ...surfaces, "brand-soft", "warning-soft"],
      ["muted-foreground", ...surfaces],
      ["destructive-text", ...surfaces, "destructive-soft", `destructive/${tint}`],
      ["success-text", ...surfaces, "success-soft", `success/${tint}`],
      ["brand-text", ...surfaces, "brand-soft", `brand/${tint}`],
      ["warning-text", ...surfaces, "warning-soft"],
      ["ai", ...surfaces, "ai-soft"],
      ["destructive-foreground", "destructive"],
    ].flatMap(([text, ...backgrounds]) => backgrounds.map((background) => [text, background])),
  )("%s sobre %s se lee (4,5 o más)", (text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5)
  })

  // La caja de una nota va en la página, en una tarjeta o en un panel, nunca en una fila elegida.
  it("lo gris de la caja de una nota se lee (4,5 o más)", () => {
    expect(contrast("muted-foreground", "warning-soft", ["background", "card"])).toBeGreaterThanOrEqual(4.5)
  })
})
