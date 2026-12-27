import type { ReactNode } from "react"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"

export interface ChartCardProps {
  title: ReactNode
  description?: ReactNode
  /** Un botón o un selector, en la esquina. */
  action?: ReactNode
  /** La gráfica. Mientras carga, `ChartSkeleton`; sin datos, `ChartEmpty`. */
  children: ReactNode
}

/** Una gráfica en su tarjeta: las gráficas no llevan título, se lo pone ella. */
export function ChartCard({ title, description, action, children }: ChartCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
