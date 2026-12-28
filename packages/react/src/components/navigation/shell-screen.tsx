import { Component, createRef, type ReactNode } from "react"
import { cn } from "../../lib/utils"

interface ShellScreenProps {
  children: ReactNode
  /** La dirección de la pantalla que se ve. */
  path?: string
  /** La de su página en el menú: una pantalla con otra dirección está dentro de ella. */
  page?: string
}

/** Entrar en una pantalla de dentro (`in`) o volver de ella (`out`). */
type Move = "in" | "out"
interface ShellScreenState {
  move?: Move
  /** Una copia de la pantalla que se deja, mientras dura el movimiento. */
  left?: Copy
}

const clean = (href = "") => href.replace(/[?#].*$/, "").replace(/\/+$/, "")

function moveOf(before: ShellScreenProps, now: ShellScreenProps): Move | undefined {
  const page = clean(now.page)
  const from = clean(before.path)
  const to = clean(now.path)
  if (!page || from === to || clean(before.page) !== page) return undefined
  if (from === page || to.startsWith(`${from}/`)) return "in"
  if (to === page || from.startsWith(`${to}/`)) return "out"
  return undefined
}

/** Donde nada se anima (pruebas, menos movimiento) no hay copia: se quedaría puesta. */
const animates = (el: HTMLElement) =>
  typeof el.getAnimations === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches

interface Copy {
  screen: HTMLElement
  /** Lo que se había desplazado: solo se puede poner con la copia ya en la página. */
  scrolled: Array<[el: Element, left: number, top: number]>
}

/**
 * La pantalla tal como estaba. React desmonta la de verdad al cambiar, así que la que se ve irse es una copia: ni pide
 * datos ni responde. Lo que pinta un `canvas` no va en la copia de un nodo y se pasa aparte.
 */
function copyOf(box: HTMLElement): Copy {
  const screen = box.cloneNode(true) as HTMLElement
  const scrolled: Copy["scrolled"] = [[screen, box.scrollLeft, box.scrollTop]]
  const originals = box.querySelectorAll("*")
  screen.querySelectorAll("*").forEach((el, i) => {
    const original = originals[i]
    if (original.scrollLeft || original.scrollTop) scrolled.push([el, original.scrollLeft, original.scrollTop])
    if (original instanceof HTMLCanvasElement && original.width && original.height)
      (el as HTMLCanvasElement).getContext("2d")?.drawImage(original, 0, 0)
    // Con su nombre, una opción marcada en la copia desmarcaría la de la pantalla nueva. Con su `src`, un vídeo sonaría.
    el.removeAttribute("name")
    if (el.matches("audio, video, iframe")) ["src", "srcdoc", "autoplay"].forEach((name) => el.removeAttribute(name))
  })
  return { screen, scrolled }
}

/**
 * Lo que se desplaza en `AppShell`. Al cambiar de pantalla vuelve arriba. Si la nueva está dentro de la que había, sube
 * sobre ella; al volver, la que se deja baja y se va. Con el mismo elemento en la raíz, la página es la misma con algo
 * abierto al lado y no se mueve.
 */
export class ShellScreen extends Component<ShellScreenProps, ShellScreenState> {
  state: ShellScreenState = {}
  private box = createRef<HTMLDivElement>()

  // Es el único sitio de React que se ejecuta con la pantalla anterior todavía en la página.
  getSnapshotBeforeUpdate(before: ShellScreenProps) {
    const box = this.box.current
    if (!box || clean(before.path) === clean(this.props.path)) return null
    const move = moveOf(before, this.props)
    return { root: box.firstElementChild, move, left: move && animates(box) ? copyOf(box) : undefined }
  }

  componentDidUpdate(
    _props: ShellScreenProps,
    _state: ShellScreenState,
    was: ReturnType<ShellScreen["getSnapshotBeforeUpdate"]>,
  ) {
    const box = this.box.current
    if (!was || !box || was.root === box.firstElementChild) return
    box.scrollTop = 0
    if (was.left) this.setState({ move: was.move, left: was.left })
    else if (this.state.left) this.done()
  }

  private done = () => this.setState({ move: undefined, left: undefined })

  private place = (layer: HTMLDivElement | null) => {
    const { left } = this.state
    if (!layer || !left) return
    layer.replaceChildren(left.screen)
    for (const [el, x, y] of left.scrolled) el.scrollTo(x, y)
  }

  render() {
    const { move, left } = this.state
    const onAnimationEnd = (e: React.AnimationEvent) => e.target === e.currentTarget && this.done()
    return (
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={this.box}
          data-slot="app-shell-screen"
          onAnimationEnd={onAnimationEnd}
          className={cn(
            // `isolate`, en las dos: lo que una ponga por encima de lo suyo no se cuela en la otra.
            "relative isolate min-h-0 flex-1 overflow-y-auto",
            // El fondo, solo para tapar la de debajo mientras sube: fijo, Chrome deja en negro las esquinas de abajo.
            // Quieta, le basta el del marco.
            move === "in" && "z-1 bg-background animate-in duration-160 ease-enter fade-in slide-in-from-bottom-4",
          )}
        >
          {this.props.children}
        </div>
        {left && (
          <div
            ref={this.place}
            data-slot="app-shell-left-screen"
            inert
            aria-hidden
            onAnimationEnd={onAnimationEnd}
            className={cn(
              "absolute inset-0 isolate flex flex-col bg-background **:animate-none!",
              move === "out" && "z-1 animate-out duration-120 ease-in fill-mode-forwards fade-out slide-out-to-bottom-4",
            )}
          />
        )}
      </div>
    )
  }
}
