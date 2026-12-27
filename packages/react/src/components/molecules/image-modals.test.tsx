import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ImageCropModal } from "./image-crop-modal"
import { ImageViewerModal } from "./image-viewer-modal"

describe("ImageViewerModal", () => {
  const props = { isOpen: true, onClose: () => {}, imageUrl: "https://ejemplo.com/fotos/playa.jpg", imageAlt: "La playa" }

  it("se titula como la imagen y se cierra con un solo botón", () => {
    const onClose = vi.fn()
    render(<ImageViewerModal {...props} onClose={onClose} />)
    expect(screen.getByRole("dialog", { name: "La playa" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }))
    expect(onClose).toHaveBeenCalledOnce()
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Descargar imagen", "Cerrar"])
  })

  it("si no se puede cargar lo dice, y con otra imagen lo vuelve a intentar", () => {
    const { rerender } = render(<ImageViewerModal {...props} />)
    fireEvent.error(screen.getByAltText("La playa"))
    expect(screen.getByText("No se ha podido cargar la imagen")).toBeTruthy()
    expect(screen.queryByAltText("La playa")).toBeNull()
    rerender(<ImageViewerModal {...props} imageUrl="https://ejemplo.com/fotos/otra.jpg" />)
    expect(screen.getByAltText("La playa")).toBeTruthy()
  })
})

describe("ImageCropModal", () => {
  it("explica qué hay que hacer en la descripción del diálogo", () => {
    render(<ImageCropModal isOpen onClose={() => {}} imageSrc="data:image/png;base64,AAAA" onCropComplete={() => {}} />)
    const dialog = screen.getByRole("dialog", { name: "Recortar imagen" })
    expect(document.getElementById(dialog.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
      "Mueve el recuadro hasta la parte que quieres que se vea.",
    )
  })
})
