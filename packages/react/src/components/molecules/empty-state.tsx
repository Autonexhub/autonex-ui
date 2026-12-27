import type { ReactNode } from "react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty";

export interface EmptyStateProps {
  icon?: ReactNode;
  /** Qué falta: «Aún no hay conversaciones». */
  title: ReactNode;
  /** Qué hacer, en una frase. */
  description?: ReactNode;
  /** Un solo botón: el que pone lo que falta o, si no hay nada por un filtro, «Quitar filtros». */
  action?: ReactNode;
  className?: string;
}

/** Cuando no hay nada: las partes de `Empty`, cada una en su sitio. Para una gráfica, `ChartEmpty`. */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}
