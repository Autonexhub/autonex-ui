import type { Extension } from "@codemirror/state"

const languages = {
  cpp: () => import("@codemirror/lang-cpp").then(({ cpp }) => cpp()),
  java: () => import("@codemirror/lang-java").then(({ java }) => java()),
  javascript: () => import("@codemirror/lang-javascript").then(({ javascript }) => javascript()),
  php: () => import("@codemirror/lang-php").then(({ php }) => php({ plain: true })),
  python: () => import("@codemirror/lang-python").then(({ python }) => python()),
  typescript: () => import("@codemirror/lang-javascript").then(({ javascript }) => javascript({ typescript: true })),
  text: async (): Promise<Extension> => [],
}

export type CodeEditorLanguage = keyof typeof languages

/** Los colores de `CodeBlock`, que son `github-light` y `github-dark` de shiki: primero en claro y después en oscuro. */
const COLORS = {
  keyword: ["#d73a49", "#f97583"],
  string: ["#032f62", "#9ecbff"],
  constant: ["#005cc5", "#79b8ff"],
  name: ["#6f42c1", "#b392f0"],
  comment: ["#6a737d", "#6a737d"],
} as const
const vars = (theme: 0 | 1) => Object.fromEntries(Object.entries(COLORS).map(([name, pair]) => [`--code-${name}`, pair[theme]]))

async function loadCore() {
  const [commands, language, state, view, { tags }] = await Promise.all([
    import("@codemirror/commands"),
    import("@codemirror/language"),
    import("@codemirror/state"),
    import("@codemirror/view"),
    import("@lezer/highlight"),
  ])
  const { EditorView } = view

  const colors = language.HighlightStyle.define([
    { tag: [tags.keyword, tags.operator], color: "var(--code-keyword)" },
    { tag: tags.derefOperator, color: "inherit" },
    { tag: tags.string, color: "var(--code-string)" },
    { tag: [tags.number, tags.bool, tags.null, tags.self], color: "var(--code-constant)" },
    { tag: [tags.function(tags.definition(tags.variableName)), tags.className, tags.typeName, tags.meta], color: "var(--code-name)" },
    { tag: tags.comment, color: "var(--code-comment)" },
  ])
  // La letra, los números y los márgenes de `CodeBlockContent`. Las medidas las pone `CodeEditor`, según su `CodeBlock`.
  const theme = EditorView.theme({
    "&": { height: "100%", ...vars(0) },
    ".dark &": vars(1),
    "&.cm-focused": { outline: "none" },
    ".cm-scroller": { fontFamily: "inherit", lineHeight: "inherit" },
    ".cm-content": { caretColor: "var(--foreground)", padding: "var(--code-top) 0 var(--code-bottom)" },
    ".cm-line": { padding: "0 var(--code-x) 0 0" },
    ".cm-cursor": { borderLeftColor: "var(--foreground)" },
    ".cm-placeholder": { color: "var(--muted-foreground)" },
    ".cm-gutters": { backgroundColor: "transparent", color: "var(--muted-foreground)", border: "none" },
    ".cm-lineNumbers .cm-gutterElement": { minWidth: "calc(var(--code-x) + 36px)", padding: "0 12px 0 var(--code-x)" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "transparent", color: "inherit" },
    "&.cm-focused .cm-activeLine, &.cm-focused .cm-activeLineGutter": { backgroundColor: "color-mix(in oklab, var(--foreground) 3%, transparent)" },
    // Lo que trae de serie solo se ve en claro.
    ".cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
      backgroundColor: "color-mix(in oklab, var(--brand) 30%, transparent)",
    },
    "&.cm-focused .cm-matchingBracket": { backgroundColor: "color-mix(in oklab, var(--brand) 25%, transparent)" },
  })

  const base = [
    view.lineNumbers(),
    view.drawSelection(),
    language.bracketMatching(),
    language.indentOnInput(),
    language.indentUnit.of("    "),
    EditorView.lineWrapping,
    language.syntaxHighlighting(colors),
    theme,
  ]
  return { ...commands, ...state, ...view, base }
}

let core: ReturnType<typeof loadCore> | undefined

/** CodeMirror se baja con el primer editor, y cada lenguaje la primera vez que sale. */
export async function loadCodeMirror(language: CodeEditorLanguage) {
  core ??= loadCore()
  // Sin red a la primera, el siguiente editor lo vuelve a intentar.
  core.catch(() => (core = undefined))
  const [loaded, syntax] = await Promise.all([core, languages[language]()])
  return { ...loaded, syntax }
}
