import { ChartBar } from "@phosphor-icons/react"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty"

/** Gráfica sin datos. Pieza interna: fuera de las gráficas se compone directamente con `Empty`. */
export function ChartEmpty({
  title,
  description = "No hay actividad en el rango seleccionado.",
  height = 256,
}: {
  title: string
  description?: string
  height?: number
}) {
  return (
    <Empty className="h-full p-6" style={{ minHeight: height }}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ChartBar />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
