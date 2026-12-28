import { ChartBar } from "@phosphor-icons/react"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty"

export interface ChartEmptyProps {
  title: string
  /** Qué hacer para verla: «Amplía las fechas para ver la gráfica.» */
  description?: string
  height?: number
}

/** Una gráfica sin datos, con el mismo alto que tendría. */
export function ChartEmpty({ title, description, height = 288 }: ChartEmptyProps) {
  return (
    <Empty className="p-4" style={{ minHeight: height }}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ChartBar />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
    </Empty>
  )
}
