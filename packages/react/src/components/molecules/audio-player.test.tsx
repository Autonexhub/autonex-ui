import { act, fireEvent, render, screen } from "@testing-library/react"
import { createRef } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { TooltipProvider } from "../ui/tooltip"
import { AudioPlayer, type AudioPlayerHandle, type AudioPlayerProps } from "./audio-player"

/** Lo que el reproductor usa de wavesurfer, sin sonido. */
class Wave {
  static last: Wave
  static create = vi.fn((options: Record<string, unknown>) => (Wave.last = new Wave(options)))
  time = 0
  playing = false
  duration = 0
  private listeners: Record<string, ((value?: number) => void)[]> = {}
  constructor(public options: Record<string, unknown>) {}
  on = (event: string, listener: (value?: number) => void) => void (this.listeners[event] ??= []).push(listener)
  emit = (event: string, value?: number) => act(() => this.listeners[event]?.forEach((listener) => listener(value)))
  getDuration = () => this.duration
  isPlaying = () => this.playing
  setTime = vi.fn((time: number) => (this.time = time))
  setPlaybackRate = vi.fn()
  setOptions = vi.fn()
  play = vi.fn(async () => void (this.playing = true))
  playPause = vi.fn(async () => void (this.playing = !this.playing))
  destroy = vi.fn()
  ready = (seconds: number) => {
    this.duration = seconds
    this.emit("ready", seconds)
  }
}
vi.mock("wavesurfer.js", () => ({ default: { create: (options: Record<string, unknown>) => Wave.create(options) } }))

beforeEach(() => void Wave.create.mockClear())

const Player = (props: Partial<AudioPlayerProps>) => (
  <TooltipProvider>
    <AudioPlayer url="/llamada.mp3" {...props} />
  </TooltipProvider>
)
const start = async (props: Partial<AudioPlayerProps> = {}) => {
  const view = render(<Player {...props} />)
  await vi.waitFor(() => expect(Wave.create).toHaveBeenCalled())
  return view
}
const button = (name: string) => screen.getByRole("button", { name })

describe("AudioPlayer", () => {
  it("mientras carga, su silueta; después, lo que dura", async () => {
    const { container } = await start()
    expect(container.querySelector("[data-slot=skeleton]")).toBeTruthy()
    Wave.last.ready(74)
    expect(container.querySelector("[data-slot=skeleton]")).toBeNull()
    expect(screen.getByRole("group", { name: "Audio de la llamada" }).textContent).toContain("1:14")
  })

  it("se pone en marcha y se para", async () => {
    await start()
    Wave.last.ready(74)
    fireEvent.click(button("Reproducir"))
    expect(Wave.last.playPause).toHaveBeenCalled()
    Wave.last.emit("play")
    expect(button("Pausar")).toBeTruthy()
    Wave.last.emit("finish")
    expect(button("Reproducir")).toBeTruthy()
  })

  it("retrocede 5 segundos y avanza 10, sin pasarse", async () => {
    const onTime = vi.fn()
    await start({ onTime })
    Wave.last.ready(74)
    Wave.last.emit("timeupdate", 3)
    expect(onTime).toHaveBeenLastCalledWith(3)
    fireEvent.click(button("Retroceder 5 segundos"))
    expect(Wave.last.setTime).toHaveBeenLastCalledWith(0)
    fireEvent.click(button("Avanzar 10 segundos"))
    expect(Wave.last.setTime).toHaveBeenLastCalledWith(13)
    Wave.last.emit("timeupdate", 70)
    fireEvent.click(button("Avanzar 10 segundos"))
    expect(Wave.last.setTime).toHaveBeenLastCalledWith(74)
  })

  it("la velocidad empieza en 1,2 y cambia al pulsarla", async () => {
    await start()
    Wave.last.ready(74)
    expect(Wave.last.setPlaybackRate).toHaveBeenLastCalledWith(1.2, true)
    fireEvent.click(button("Velocidad: 1,2x"))
    expect(Wave.last.setPlaybackRate).toHaveBeenLastCalledWith(1.5, true)
    expect(button("Velocidad: 1,5x")).toBeTruthy()
  })

  it("`playFrom` lleva a un segundo, y si aún no ha cargado lo hace en cuanto puede", async () => {
    const ref = createRef<AudioPlayerHandle>()
    await start({ ref })
    act(() => ref.current!.playFrom(41.5))
    expect(Wave.last.play).not.toHaveBeenCalled()
    Wave.last.ready(74)
    expect(Wave.last.setTime).toHaveBeenLastCalledWith(41.5)
    expect(Wave.last.play).toHaveBeenCalledTimes(1)
  })

  it("si no carga, lo dice y se puede reintentar", async () => {
    await start()
    Wave.last.emit("error")
    expect(screen.getByText("No se ha podido cargar el audio")).toBeTruthy()
    fireEvent.click(button("Reintentar"))
    await vi.waitFor(() => expect(Wave.create).toHaveBeenCalledTimes(2))
  })

  it("se descarga solo si tiene nombre de archivo, y los textos se cambian", async () => {
    const { rerender } = await start()
    Wave.last.ready(74)
    expect(screen.queryByRole("link")).toBeNull()
    rerender(<Player filename="conversacion-12.mp3" labels={{ download: "Descarrega l'àudio" }} />)
    expect(screen.getByRole("link", { name: "Descarrega l'àudio" }).getAttribute("download")).toBe("conversacion-12.mp3")
  })

  it("al cambiar de claro a oscuro, la onda cambia de color", async () => {
    await start()
    Wave.last.ready(74)
    document.documentElement.classList.toggle("dark")
    await vi.waitFor(() => expect(Wave.last.setOptions).toHaveBeenCalledWith(expect.objectContaining({ progressColor: expect.any(String) })))
    document.documentElement.classList.toggle("dark")
  })
})
