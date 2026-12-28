import type { ComponentProps } from "react"
import { Slot } from "radix-ui"
import { cn } from "../../lib/utils"

export interface DataLinkProps extends ComponentProps<"a"> {
  /** El enlace del router, o un `<button>` que abre algo al lado sin salir de la página. */
  asChild?: boolean
}

/**
 * Un dato que lleva a otro sitio: el teléfono, el correo, el contacto de una incidencia. Se lee como los demás y se subraya
 * al pasar por encima.
 */
export function DataLink({ asChild = false, className, ...props }: DataLinkProps) {
  const Comp = asChild ? Slot.Root : "a"
  return <Comp data-slot="data-link" className={cn("min-w-0 text-left underline-offset-4 hover:underline", className)} {...props} />
}
