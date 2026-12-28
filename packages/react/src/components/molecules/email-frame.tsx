import { useEffect, useRef, type ComponentProps, type SyntheticEvent } from "react"
import { cn } from "../../lib/utils"

export interface EmailFrameProps extends Omit<ComponentProps<"iframe">, "srcDoc" | "src" | "sandbox" | "title" | "height"> {
  /** El correo, tal como se mandó. */
  html: string
  /** Qué es, para un lector de pantalla: «Contenido del correo». */
  title: string
  /** Cómo lo ve quien lo recibe. Cada correo trae su diseño: por defecto en claro, también con la app en oscuro. */
  theme?: "light" | "dark"
  /** Un alto fijo en px, y el correo se desplaza por dentro. Por defecto, el del correo. */
  height?: number
}

/** Un correo entero dentro de la app. Lo que traiga no se ejecuta, sus enlaces se abren en otra pestaña y, si es más ancho que su sitio, se reduce hasta caber. */
export function EmailFrame({ html, title, theme = "light", height, onLoad, className, style, ...props }: EmailFrameProps) {
  const observer = useRef<ResizeObserver>(null)
  useEffect(() => () => observer.current?.disconnect(), [])

  const load = (e: SyntheticEvent<HTMLIFrameElement>) => {
    const frame = e.currentTarget
    const doc = frame.contentDocument
    if (doc?.body) {
      const { documentElement: root, body } = doc
      doc.head.append(Object.assign(doc.createElement("base"), { target: "_blank" }))
      // Hay correos con el alto al 100 % de la ventana, que aquí es el que se busca.
      for (const { style } of [root, body]) style.setProperty("height", "auto", "important")
      const fit = () => {
        body.style.zoom = "1"
        body.style.zoom = String(Math.min(1, root.clientWidth / root.scrollWidth))
        if (height === undefined) frame.style.height = `${root.offsetHeight + frame.offsetHeight - frame.clientHeight}px`
      }
      fit()
      // Sus imágenes llegan después, y su sitio puede cambiar de ancho.
      doc.addEventListener("load", fit, true)
      observer.current?.disconnect()
      observer.current = new ResizeObserver(fit)
      observer.current.observe(frame)
    }
    onLoad?.(e)
  }

  return (
    <iframe
      srcDoc={html}
      title={title}
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      onLoad={load}
      className={cn("block w-full rounded-2xl border", className)}
      style={{ colorScheme: theme, background: "Canvas", height, ...style }}
      {...props}
    />
  )
}
