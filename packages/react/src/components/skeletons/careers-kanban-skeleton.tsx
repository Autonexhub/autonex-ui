import { KanbanBoard, KanbanCard, KanbanCardSection, KanbanColumn } from "../molecules/kanban";
import { Item, ItemContent, ItemMedia } from "../ui/item";
import { Skeleton } from "../ui/skeleton";

interface CareersKanbanSkeletonProps {
  cardsPerColumn?: number[];
}

/** El tablero de candidaturas mientras carga: las columnas y tarjetas de verdad, sin datos. */
export function CareersKanbanSkeleton({ cardsPerColumn = [3, 2, 2, 1, 1, 0, 1] }: CareersKanbanSkeletonProps) {
  return (
    <KanbanBoard>
      {cardsPerColumn.map((count, column) => (
        <KanbanColumn key={column} aria-busy="true" title={<Skeleton className="h-5 w-24 bg-background" />}>
          {Array.from({ length: count }, (_, i) => (
            <KanbanCard key={i}>
              <KanbanCardSection>
                <Item className="flex-nowrap gap-2.5 p-0">
                  <ItemMedia>
                    <Skeleton className="size-8 rounded-full" />
                  </ItemMedia>
                  <ItemContent>
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-36" />
                  </ItemContent>
                </Item>
              </KanbanCardSection>
              <KanbanCardSection className="flex items-center gap-2">
                <Skeleton className="h-5 w-12" />
                <Skeleton className="h-4 w-16" />
              </KanbanCardSection>
            </KanbanCard>
          ))}
        </KanbanColumn>
      ))}
    </KanbanBoard>
  );
}
