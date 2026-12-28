import { useEffect, useRef, useState } from "react"
import type { Extension } from "@codemirror/state"
import type { EditorView } from "@codemirror/view"
import { loadCodeMirror, type CodeEditorLanguage } from "../../lib/code-mirror"
import { cn } from "../../lib/utils"
import { CodeBlockContent } from "../ui/code-block"

export type { CodeEditorLanguage }

export interface CodeEditorProps {
  value: string
  /** Sin él, solo se lee. */
  onChange?: (value: string) => void
  language?: CodeEditorLanguage
  /** Qué código es, para un lector de pantalla. */
  "aria-label": string
  placeholder?: string
  /** El tabulador sangra en lugar de pasar al campo siguiente. Solo donde no hay más que código; con Escape antes, sale. */
  indentWithTab?: boolean
  /** Deshacer. Se apaga cuando lo traen las `extensions`, como en un editor compartido. */
  undo?: boolean
  /** Lo que la app necesite de CodeMirror: escribir entre varios, contar lo que se pega… Siempre el mismo objeto. */
  extensions?: Extension
  /** Solo para colocarlo. */
  className?: string
}

/** Escribir código, con números de línea y los colores de su lenguaje. Va dentro de un `CodeBlock`, que le da el alto. */
export function CodeEditor({
  value,
  onChange,
  language = "text",
  "aria-label": label,
  placeholder,
  indentWithTab = false,
  undo = true,
  extensions,
  className,
}: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const [ready, setReady] = useState(false)
  /** Lo último que se ha visto a cada lado: así no se devuelve a la app lo que ha mandado ella. */
  const text = useRef(value)
  const change = useRef(onChange)
  useEffect(() => {
    change.current = onChange
  })
  const readOnly = !onChange

  useEffect(() => {
    let gone = false
    void loadCodeMirror(language).then((cm) => {
      if (gone || !host.current) return
      const editor = new cm.EditorView({
        parent: host.current,
        state: cm.EditorState.create({
          doc: text.current,
          extensions: [
            cm.base,
            cm.syntax,
            cm.EditorView.contentAttributes.of({ "aria-label": label, spellcheck: "false", autocorrect: "off", autocapitalize: "off" }),
            placeholder ? cm.placeholder(placeholder) : [],
            readOnly ? cm.EditorState.readOnly.of(true) : [cm.highlightActiveLine(), cm.highlightActiveLineGutter()],
            // Lo de la app va delante: sus teclas mandan.
            extensions ?? [],
            undo && !readOnly ? [cm.history(), cm.keymap.of(cm.historyKeymap)] : [],
            cm.keymap.of(indentWithTab ? [...cm.defaultKeymap, cm.indentWithTab] : cm.defaultKeymap),
            cm.EditorView.updateListener.of((update) => {
              if (!update.docChanged) return
              const next = update.state.doc.toString()
              if (next === text.current) return
              text.current = next
              change.current?.(next)
            }),
          ],
        }),
      })
      view.current = editor
      setReady(true)
    }, () => {})
    return () => {
      gone = true
      view.current?.destroy()
      view.current = null
      setReady(false)
    }
  }, [language, label, placeholder, readOnly, indentWithTab, undo, extensions])

  useEffect(() => {
    const old = text.current
    text.current = value
    if (!view.current || old === value) return
    // Solo lo que cambia: el cursor y lo que se está mirando se quedan donde estaban.
    let start = 0
    while (start < old.length && start < value.length && old[start] === value[start]) start++
    let end = 0
    while (end < old.length - start && end < value.length - start && old[old.length - 1 - end] === value[value.length - 1 - end]) end++
    view.current.dispatch({ changes: { from: start, to: old.length - end, insert: value.slice(start, value.length - end) } })
  }, [value])

  return (
    <>
      {!ready && (
        <CodeBlockContent wrap lineNumbers className={cn("flex-1", className)}>
          {value}
        </CodeBlockContent>
      )}
      <div
        ref={host}
        data-slot="code-editor"
        hidden={!ready}
        className={cn(
          "min-h-0 flex-1 overflow-hidden rounded-[inherit] font-mono leading-relaxed [--code-bottom:20px] [--code-top:20px] [--code-x:20px]",
          "group-has-data-[slot=code-block-footer]/code-block:[--code-bottom:8px] group-has-data-[slot=code-block-header]/code-block:[--code-top:8px] group-data-[size=sm]/code-block:[--code-x:12px]",
          // El anillo de un campo, alrededor de todo el `CodeBlock`.
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-ring/30 after:ring-inset has-focus-visible:after:ring-3",
          className,
        )}
      />
    </>
  )
}
