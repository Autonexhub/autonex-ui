import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { EditorView } from "@codemirror/view"
import { afterEach, describe, expect, it, vi } from "vitest"
import { CodeEditor, type CodeEditorProps } from "./code-editor"

afterEach(cleanup)

const editor = async (name = "Código") => {
  const content = await screen.findByRole("textbox", { name })
  return { content, view: EditorView.findFromDOM(content)! }
}
const type = (view: EditorView, insert: string) => act(() => view.dispatch({ changes: { from: view.state.doc.length, insert }, selection: { anchor: view.state.doc.length + insert.length } }))
const Editor = (props: Partial<CodeEditorProps>) => <CodeEditor aria-label="Código" value="a = 1" {...props} />

describe("CodeEditor", () => {
  it("mientras llega el editor, el código ya se lee", async () => {
    const { container } = render(<Editor value={"a = 1\nb = 2"} onChange={() => {}} />)
    expect(container.querySelector("[data-slot=code-block-content]")?.textContent).toBe("a = 1b = 2")
    await editor()
    expect(container.querySelector("[data-slot=code-block-content]")).toBeNull()
  })

  it("lo que se escribe sale por `onChange`, y lo que entra por `value` no vuelve a salir", async () => {
    const onChange = vi.fn()
    const { rerender } = render(<Editor onChange={onChange} />)
    const { view } = await editor()
    type(view, "0")
    expect(onChange).toHaveBeenLastCalledWith("a = 10")
    rerender(<Editor onChange={onChange} value="a = 100" />)
    expect(view.state.doc.toString()).toBe("a = 100")
    // El cursor se queda donde estaba: solo entra lo que cambia.
    expect(view.state.selection.main.head).toBe(6)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("al cambiar de lenguaje sigue lo escrito", async () => {
    const onChange = vi.fn()
    const { rerender } = render(<Editor onChange={onChange} language="python" />)
    type((await editor()).view, " # uno")
    rerender(<Editor onChange={onChange} value="a = 1 # uno" language="java" />)
    await vi.waitFor(() => expect(screen.getByRole("textbox").getAttribute("data-language")).toBe("java"))
    expect((await editor()).view.state.doc.toString()).toBe("a = 1 # uno")
  })

  it("sin `onChange` solo se lee", async () => {
    render(<Editor />)
    const { content, view } = await editor()
    expect(content.getAttribute("aria-readonly")).toBe("true")
    expect(view.state.readOnly).toBe(true)
  })

  it("el tabulador pasa al campo siguiente, o sangra si se pide", async () => {
    const { rerender } = render(<Editor onChange={() => {}} />)
    // `false`: alguien se ha quedado con la tecla.
    expect(fireEvent.keyDown((await editor()).content, { key: "Tab", keyCode: 9 })).toBe(true)
    rerender(<Editor key="sangra" onChange={() => {}} indentWithTab />)
    expect(fireEvent.keyDown((await editor()).content, { key: "Tab", keyCode: 9 })).toBe(false)
  })

  it("lo que la app añade de CodeMirror", async () => {
    const seen = vi.fn()
    const extensions = EditorView.updateListener.of((u) => u.docChanged && seen())
    render(<Editor onChange={() => {}} extensions={extensions} />)
    type((await editor()).view, "0")
    expect(seen).toHaveBeenCalledTimes(1)
  })
})
