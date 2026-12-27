import { FunnelIcon, MagnifyingGlassIcon, PlusIcon } from "@phosphor-icons/react";
import { Button } from "../ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia } from "../ui/item";
import { Skeleton } from "../ui/skeleton";

interface KBBlocksSkeletonProps {
  /** Cuántos bloques se dibujan. */
  count?: number;
}

/** Los bloques de la base de conocimientos mientras cargan. La barra de arriba ya es la de verdad, sin poder usarse aún. */
export function KBBlocksSkeleton({ count = 5 }: KBBlocksSkeletonProps) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex items-center gap-3">
        <InputGroup className="flex-1">
          <InputGroupAddon>
            <MagnifyingGlassIcon />
          </InputGroupAddon>
          <InputGroupInput placeholder="Buscar bloques…" disabled aria-label="Buscar bloques" />
        </InputGroup>
        <Button variant="outline" disabled>
          <FunnelIcon data-icon="inline-start" />
          Estado
        </Button>
        <Button disabled>
          <PlusIcon data-icon="inline-start" />
          Añadir bloque
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <Skeleton className="h-4 w-48" />
        <ItemGroup className="gap-3">
          {Array.from({ length: count }, (_, i) => (
            <Item key={i} variant="outline" role="listitem">
              <ItemMedia>
                <Skeleton className="size-5" />
                <Skeleton className="size-4" />
              </ItemMedia>
              <ItemContent className="flex-row items-center gap-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-16" />
              </ItemContent>
              <Skeleton className="h-5 w-16" />
              <div className="hidden flex-col gap-1 md:flex">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 w-20" />
              </div>
              <ItemActions>
                <Skeleton className="size-8" />
                <Skeleton className="size-8" />
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </div>
    </div>
  );
}
