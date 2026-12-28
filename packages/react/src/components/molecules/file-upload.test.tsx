import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { Field, FieldLabel } from "../ui/field"
import { FileUpload } from "./file-upload"

const MB = 1024 ** 2
const file = (name: string, type = "application/pdf", size = 1000) => Object.defineProperty(new File(["x"], name, { type }), "size", { value: size })
const input = () => document.querySelector<HTMLInputElement>('input[type="file"]')!
const pick = (...files: File[]) => fireEvent.change(input(), { target: { files } })
/** Lo que trae el ratón al arrastrar archivos desde fuera. */
const carrying = (...files: File[]) => ({ dataTransfer: { files, types: ["Files"], dropEffect: "copy" } })
const zone = () => document.querySelector<HTMLElement>('[data-slot="file-upload"]')!

describe("FileUpload", () => {
  it("da los archivos, se elijan o se suelten encima", () => {
    const onFiles = vi.fn()
    render(<FileUpload multiple onFiles={onFiles} />)
    pick(file("a.pdf"), file("b.pdf"))
    expect(onFiles.mock.lastCall![0].map((f: File) => f.name)).toEqual(["a.pdf", "b.pdf"])
    fireEvent.drop(zone(), carrying(file("c.pdf")))
    expect(onFiles.mock.lastCall![0].map((f: File) => f.name)).toEqual(["c.pdf"])
  })

  it("sin `multiple`, solo el primero", () => {
    const onFiles = vi.fn()
    render(<FileUpload onFiles={onFiles} />)
    fireEvent.drop(zone(), carrying(file("a.pdf"), file("b.pdf")))
    expect(onFiles.mock.lastCall![0].map((f: File) => f.name)).toEqual(["a.pdf"])
  })

  it("lo que no vale por su tipo o por lo que pesa no pasa, y dice por qué", () => {
    const [onFiles, onReject] = [vi.fn(), vi.fn()]
    render(<FileUpload multiple accept=".pdf, image/*, text/csv" maxSize={10 * MB} onFiles={onFiles} onReject={onReject} />)
    fireEvent.drop(
      zone(),
      carrying(file("Bueno.PDF"), file("foto.heic", "image/heic"), file("datos.csv", "text/csv"), file("video.mov", "video/quicktime"), file("largo.pdf", "application/pdf", 12 * MB)),
    )
    expect(onFiles.mock.lastCall![0].map((f: File) => f.name)).toEqual(["Bueno.PDF", "foto.heic", "datos.csv"])
    expect(onReject.mock.lastCall![0].map((r: { file: File; reason: string }) => [r.file.name, r.reason])).toEqual([
      ["video.mov", "Este tipo de archivo no vale"],
      ["largo.pdf", "Pesa más de 10 MB"],
    ])
    expect(screen.getAllByRole("alert").map((a) => a.textContent)).toEqual(["Este tipo de archivo no vale", "Pesa más de 10 MB"])

    fireEvent.click(screen.getByRole("button", { name: "Quitar video.mov" }))
    expect(screen.queryByText("video.mov")).toBeNull()
    // Al volver a probar, lo que falló antes se va.
    pick(file("otro.pdf"))
    expect(screen.queryByText("largo.pdf")).toBeNull()
  })

  it("la app sabe qué rechazados siguen a la vista, también al quitar uno: con alguno, no guarda como si estuviera", () => {
    const onRejectedChange = vi.fn()
    const left = () => onRejectedChange.mock.lastCall![0].map((r: { file: File; reason: string }) => r.file.name)
    render(<FileUpload multiple accept=".pdf" onFiles={() => {}} onRejectedChange={onRejectedChange} />)
    pick(file("bueno.pdf"))
    expect(onRejectedChange).not.toHaveBeenCalled()
    pick(file("a.txt", "text/plain"), file("b.txt", "text/plain"))
    expect(left()).toEqual(["a.txt", "b.txt"])
    fireEvent.click(screen.getByRole("button", { name: "Quitar a.txt" }))
    expect(left()).toEqual(["b.txt"])
    pick(file("otro.pdf"))
    expect(left()).toEqual([])
  })

  it("si nada vale, no se llama a `onFiles`", () => {
    const onFiles = vi.fn()
    render(<FileUpload accept=".pdf" onFiles={onFiles} />)
    pick(file("a.txt", "text/plain"))
    expect(onFiles).not.toHaveBeenCalled()
  })

  it("en un `Field`, la etiqueta le da nombre y la ayuda se lee con él", () => {
    render(
      <Field>
        <FieldLabel htmlFor="cv">Currículum</FieldLabel>
        <FileUpload id="cv" size="sm" accept=".pdf" hint="PDF, hasta 10 MB" aria-describedby="error" aria-invalid onFiles={() => {}} />
      </Field>,
    )
    const field = screen.getByLabelText<HTMLInputElement>(/Currículum/)
    expect(field.type).toBe("file")
    expect(field.accept).toBe(".pdf")
    expect(field.getAttribute("aria-invalid")).toBe("true")
    const [hint, error] = field.getAttribute("aria-describedby")!.split(" ")
    expect(document.getElementById(hint)!.textContent).toBe("PDF, hasta 10 MB")
    expect(error).toBe("error")
  })

  it("con uno solo, el archivo ocupa el sitio de la zona, y se cambia o se quita", () => {
    const onRemove = vi.fn()
    const cv = file("cv-ana.pdf", "application/pdf", 2.4 * MB)
    const open = vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => {})
    render(<FileUpload files={[cv]} onFiles={() => {}} onRemove={onRemove} />)
    expect(screen.queryByText("Arrastra aquí el archivo")).toBeNull()
    expect(screen.getByText("cv-ana.pdf")).toBeTruthy()
    expect(screen.getByText("2,4 MB")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: "Cambiar cv-ana.pdf" }))
    expect(open).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole("button", { name: "Quitar cv-ana.pdf" }))
    expect(onRemove).toHaveBeenCalledWith(cv)
    // El botón se va con el archivo: el teclado sigue en el campo.
    expect(document.activeElement).toBe(input())
    open.mockRestore()
  })

  it("mientras sube dice por dónde va, y si falla, por qué, y deja volver a intentarlo", () => {
    const onRetry = vi.fn()
    const files = [
      { id: 1, name: "tarifas.xlsx", state: "uploading" as const, progress: 64 },
      { id: 2, name: "horario.docx", state: "processing" as const },
      { id: 3, name: "plano.pdf", state: "error" as const, error: "Se ha cortado la conexión" },
      { id: 4, name: "foto.png", state: "error" as const },
      { id: 5, name: "listo.pdf", size: 81920 },
    ]
    render(<FileUpload multiple files={files} onFiles={() => {}} onRetry={onRetry} onRemove={() => {}} />)
    const says = (name: string) => screen.getByText(name).closest('[data-slot="attachment"]')!.querySelector('[data-slot="attachment-description"]')!.textContent!.replace(/\u00a0/g, " ")
    expect(says("tarifas.xlsx")).toBe("Subiendo, 64 %")
    expect(says("horario.docx")).toBe("Procesando…")
    expect(says("plano.pdf")).toBe("Se ha cortado la conexión")
    expect(says("foto.png")).toBe("No se ha podido subir")
    expect(says("listo.pdf")).toBe("80 KB")

    fireEvent.click(screen.getByRole("button", { name: "Reintentar plano.pdf" }))
    expect(onRetry).toHaveBeenCalledWith(files[2])
    expect(screen.getByRole("button", { name: "Cancelar tarifas.xlsx" })).toBeTruthy()
    // Con varios, la zona sigue ahí para añadir más.
    expect(screen.getByText("Arrastra aquí tus archivos")).toBeTruthy()
  })

  it("se nota al llevar un archivo encima, y no con un texto ni apagado", () => {
    const { rerender } = render(<FileUpload onFiles={() => {}} />)
    const dragging = () => zone().hasAttribute("data-dragging")
    fireEvent.dragOver(zone(), { dataTransfer: { files: [], types: ["text/plain"] } })
    expect(dragging()).toBe(false)
    fireEvent.dragOver(zone(), carrying())
    expect(dragging()).toBe(true)
    expect(screen.getByText("Suelta aquí")).toBeTruthy()
    fireEvent.dragLeave(zone())
    expect(dragging()).toBe(false)

    const onFiles = vi.fn()
    rerender(<FileUpload disabled onFiles={onFiles} />)
    fireEvent.dragOver(zone(), carrying())
    fireEvent.drop(zone(), carrying(file("a.pdf")))
    expect(dragging()).toBe(false)
    expect(onFiles).not.toHaveBeenCalled()
    expect(input().disabled).toBe(true)
  })

  it("con algo dentro no pinta su zona: se suelta encima, y cualquier botón abre el selector", () => {
    const onFiles = vi.fn()
    const open = vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => {})
    render(
      <FileUpload multiple onFiles={onFiles}>
        {(choose) => <button onClick={choose}>Subir archivos</button>}
      </FileUpload>,
    )
    expect(screen.queryByText("Arrastra aquí tus archivos")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Subir archivos" }))
    expect(open).toHaveBeenCalledTimes(1)
    fireEvent.dragOver(zone(), carrying())
    expect(screen.getByText("Suelta aquí")).toBeTruthy()
    fireEvent.drop(zone(), carrying(file("a.pdf")))
    expect(onFiles).toHaveBeenCalledTimes(1)
    expect(screen.queryByText("Suelta aquí")).toBeNull()
    open.mockRestore()
  })

  it("soltarlo fuera por error no saca de la página", () => {
    render(<FileUpload onFiles={() => {}} />)
    // `fireEvent` devuelve false cuando alguien ha parado lo que haría el navegador: abrir el archivo.
    expect(fireEvent.drop(document.body, carrying(file("a.pdf")))).toBe(false)
    expect(fireEvent.drop(document.body, { dataTransfer: { files: [], types: ["text/plain"] } })).toBe(true)
  })

  it("los textos se cambian con `labels`", () => {
    render(<FileUpload labels={{ dropOne: "Drop your file here", chooseOne: "Choose file" }} onFiles={() => {}} />)
    expect(screen.getByText("Drop your file here")).toBeTruthy()
    expect(screen.getAllByText("Choose file").length).toBeGreaterThan(0)
  })
})
