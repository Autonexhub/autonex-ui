import { useId, type ComponentProps } from "react"
import { PlugsIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"
import { SERVICE_LOGOS } from "./service-logos"

export type ServiceName = keyof typeof SERVICE_LOGOS

export interface ServiceIconProps extends ComponentProps<"span"> {
  /** El servicio, si tiene aquí su logotipo. Si no lo tiene, su icono va dentro. */
  service?: ServiceName
  /** 40 px junto a un nombre y su descripción. `sm`, 20 px, dentro de un botón o de una línea de texto. */
  size?: "default" | "sm"
}

/**
 * El icono de un servicio externo: un cuadrado blanco, también en oscuro, con su logotipo en el centro. Va siempre al
 * lado de su nombre, así que el lector de pantalla no lo lee.
 */
export function ServiceIcon({ service, size = "default", className, children, ...props }: ServiceIconProps) {
  const id = useId()
  const logo = service && SERVICE_LOGOS[service]
  return (
    <span
      data-slot="service-icon"
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center border border-black/10 bg-white text-black",
        size === "sm" ? "size-5 rounded-md [&_svg]:size-3/4" : "size-10 rounded-xl [&_svg]:size-3/5",
        className,
      )}
      {...props}
    >
      {logo ? (
        <svg viewBox={logo.viewBox} className={size === "sm" ? "size-3/4" : "size-3/5"}>
          {logo.shapes(id)}
        </svg>
      ) : (
        (children ?? <PlugsIcon />)
      )}
    </span>
  )
}
