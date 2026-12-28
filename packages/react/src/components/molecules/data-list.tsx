import type { ReactNode } from "react"
import { cn } from "../../lib/utils"

export interface DataListProps {
  children: ReactNode
  /** Solo para colocarla. */
  className?: string
}

/** Los datos de algo, uno por línea. Llega a los bordes de donde se ponga: el margen lo da el panel o la tarjeta. */
export function DataList({ children, className }: DataListProps) {
  return <dl className={cn("flex flex-col text-sm tabular-nums", className)}>{children}</dl>
}

export interface DataRowProps {
  label: ReactNode
  /** El valor: un texto, una etiqueta, un `PropSelect` para cambiarlo. Sin valor, una raya. */
  children?: ReactNode
}

/** Un dato: su nombre en gris y el valor a la derecha. Si no cabe a su lado, el valor baja y se lee entero. */
export function DataRow({ label, children }: DataRowProps) {
  const empty = children === undefined || children === null || children === false || children === ""
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 py-1">
      <dt className="py-1.5 text-muted-foreground">{label}</dt>
      {/* Un botón de solo icono acaba donde acaban los textos. */}
      <dd className="flex min-h-8 min-w-0 flex-wrap items-center gap-x-2 gap-y-1 wrap-anywhere [&>[data-size=icon-sm]]:-mr-2">
        {empty ? <span className="text-muted-foreground">—</span> : children}
      </dd>
    </div>
  )
}
