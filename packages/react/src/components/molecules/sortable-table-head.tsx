import { ReactNode } from 'react';
import { TableHead } from "../ui/table";
import { ArrowDown, ArrowUp, CaretUpDown as ChevronsUpDown } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";

export interface SortState<K extends string = string> {
  key: K;
  dir: 'asc' | 'desc';
}

/**
 * Cabecera de tabla ordenable — UN solo componente para todo el CRM.
 * Origen: extraído de los 5 `SortHead` idénticos que vivían duplicados en
 * Contactos, ListaDetalle, Tareas, Negocios y Servicios (revisión Ola 2,
 * diff 25). El affordance de orden es la flecha; la cabecera NO se re-estila
 * (regla Table Headers).
 */
export function SortableTableHead<K extends string>({
  k,
  sort,
  onToggle,
  className,
  style,
  children,
}: {
  k: K;
  sort: SortState<K> | null;
  onToggle: (k: K) => void;
  className?: string;
  /** Ancho de columna, para que la tabla no se dimensione solo por contenido. */
  style?: React.CSSProperties;
  children: ReactNode;
}) {
  return (
    <TableHead
      className={cn(className)}
      style={style}
      aria-sort={sort?.key === k ? (sort.dir === 'desc' ? 'descending' : 'ascending') : undefined}
    >
      <SortButton k={k} sort={sort} onToggle={onToggle}>
        {children}
      </SortButton>
    </TableHead>
  );
}

/**
 * El botón con la flecha de `SortableTableHead`, sin la celda: para cabeceras de listas que no son `<table>`
 * (uso interno del paquete). Fuera de un `<th>` no hay `aria-sort`: con `standalone` el botón anuncia su estado
 * con `aria-pressed` y «(ascendente)» / «(descendente)» solo para lectores de pantalla.
 */
export function SortButton<K extends string>({
  k,
  sort,
  onToggle,
  className,
  standalone = false,
  dirLabels = { asc: 'ascendente', desc: 'descendente' },
  children,
}: {
  k: K;
  sort: SortState<K> | null;
  onToggle: (k: K) => void;
  className?: string;
  /** Botón fuera de una cabecera de tabla: expone el orden con `aria-pressed` y texto sr-only. */
  standalone?: boolean;
  dirLabels?: { asc: string; desc: string };
  children: ReactNode;
}) {
  const active = sort?.key === k;
  return (
    <button
      type="button"
      onClick={() => onToggle(k)}
      data-sort={active ? sort.dir : undefined}
      aria-pressed={standalone ? active : undefined}
      className={cn('inline-flex items-center gap-1 transition-colors hover:text-foreground', active && 'text-foreground', className)}
    >
      {children}
      {standalone && active && <span className="sr-only"> ({sort.dir === 'desc' ? dirLabels.desc : dirLabels.asc})</span>}
      {active
        ? (sort.dir === 'desc' ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />)
        : <ChevronsUpDown className="h-3 w-3 opacity-40" />}
    </button>
  );
}
