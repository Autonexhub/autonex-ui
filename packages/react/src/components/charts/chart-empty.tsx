import { ChartBar } from "@phosphor-icons/react"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty"

/** Una gráfica sin datos, con el mismo alto que tendría. */
export function ChartEmpty({ title, height = 288 }: { title: string; height?: number }) {
  return (
    <Empty className="p-4" style={{ minHeight: height }}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ChartBar />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
      </EmptyHeader>
    </Empty>
  )
}
