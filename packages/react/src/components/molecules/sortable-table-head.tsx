import type { ComponentProps } from "react";
import { ArrowDown, ArrowUp, CaretUpDown } from "@phosphor-icons/react";
import { Button } from "../ui/button";
import { TableHead } from "../ui/table";
import { ariaSortOf } from "./sort-rows";

export interface SortState<K extends string = string> {
  key: K;
  dir: 'asc' | 'desc';
}

/** Cabecera de tabla que ordena: el botón de las tablas de shadcn, con la flecha del sentido. La única del sistema. */
export function SortableTableHead<K extends string>({
  k,
  sort,
  onToggle,
  children,
  ...props
}: Omit<ComponentProps<typeof TableHead>, "onToggle"> & {
  k: K;
  sort: SortState<K> | null;
  onToggle: (k: K) => void;
}) {
  const active = sort?.key === k;
  const Icon = !active ? CaretUpDown : sort.dir === "desc" ? ArrowDown : ArrowUp;
  return (
    <TableHead aria-sort={ariaSortOf(sort, k)} {...props}>
      <Button type="button" variant="ghost" size="sm" className="-mr-2 -ml-3" data-sort={active ? sort.dir : undefined} onClick={() => onToggle(k)}>
        {children}
        <Icon data-icon="inline-end" className={active ? undefined : "text-muted-foreground"} />
      </Button>
    </TableHead>
  );
}
