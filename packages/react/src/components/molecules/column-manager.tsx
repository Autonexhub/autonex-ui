import { useEffect, useMemo, useState } from 'react';
import { ColumnsIcon } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Checkbox } from "../ui/checkbox";
import { Label } from "../ui/label";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTrigger,
} from "../ui/popover";
import { Separator } from "../ui/separator";
import { FILTER_MENU, FilterTrigger } from "./filter-popover";
import { SortableList, SortableRow, type SortableLabels } from "./sortable";

export interface ColumnDefinition {
  id: string;
  label: string;
  width?: string;
  required?: boolean; // Cannot be hidden
  /** Oculta la columna la primera vez. El usuario puede activarla desde Columnas.
   *  Para columnas que casi siempre vienen vacías y solo roban ancho. */
  hiddenByDefault?: boolean;
}

interface ColumnManagerProps {
  columns: ColumnDefinition[];
  visibleColumns: string[];
  columnOrder: string[];
  onVisibilityChange: (columnId: string, visible: boolean) => void;
  onOrderChange: (newOrder: string[]) => void;
  /** Etiqueta del botón (default: "Columnas"). Ej. "Tarjetas" en tableros. */
  label?: string;
  /** Descripción del popover (default: "Arrastra para reordenar"). */
  description?: string;
  /** Acción secundaria opcional, ej. "Gestionar parámetros…". */
  footer?: React.ReactNode;
  /** Lo que se oye al mover una con el teclado. */
  sortLabels?: Partial<SortableLabels>;
}

/** El botón «Columnas» de una tabla: qué columnas se ven y en qué orden. */
export function ColumnManager({
  columns,
  visibleColumns,
  columnOrder,
  onVisibilityChange,
  onOrderChange,
  label = 'Columnas',
  description = 'Arrastra para reordenar',
  footer,
  sortLabels,
}: ColumnManagerProps) {
  const [open, setOpen] = useState(false);
  const place = (id: string) => {
    const i = columnOrder.indexOf(id);
    return i === -1 ? columnOrder.length : i;
  };
  const ordered = [...columns].sort((a, b) => place(a.id) - place(b.id));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FilterTrigger icon={<ColumnsIcon />} label={label} />
      </PopoverTrigger>
      <PopoverContent {...FILTER_MENU} className="w-56 gap-2 p-2" align="end">
        <PopoverHeader className="px-2 pt-1">
          <PopoverDescription>{description}</PopoverDescription>
        </PopoverHeader>
        <SortableList ids={ordered.map((c) => c.id)} onReorder={onOrderChange} labels={sortLabels}>
          {ordered.map((c) => (
            <SortableRow key={c.id} id={c.id} handleLabel={`${description}: ${c.label}`} className="flex-nowrap gap-2 p-1 hover:bg-muted">
              <Checkbox
                id={`col-${c.id}`}
                checked={visibleColumns.includes(c.id)}
                onCheckedChange={(checked) => onVisibilityChange(c.id, !!checked)}
                disabled={c.required}
              />
              <Label htmlFor={`col-${c.id}`} className={cn('flex-1 cursor-pointer font-normal', c.required && 'text-muted-foreground')}>
                {c.label}
              </Label>
            </SortableRow>
          ))}
        </SortableList>
        {footer && (
          <>
            <Separator />
            <div className="px-2 pb-1">{footer}</div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Mezcla un orden guardado con el orden por defecto: las columnas NUEVAS
 * (no presentes en lo guardado) se insertan en su posición por defecto
 * (tras la columna que las precede en defaultOrder), no al final.
 */
export function mergeColumnOrder(stored: string[], defaultOrder: string[]): string[] {
  const merged = stored.filter((id) => defaultOrder.includes(id));
  defaultOrder.forEach((id, idx) => {
    if (merged.includes(id)) return;
    const prevId = defaultOrder[idx - 1];
    const pos = prevId && merged.includes(prevId) ? merged.indexOf(prevId) + 1 : idx === 0 ? 0 : merged.length;
    merged.splice(pos, 0, id);
  });
  return merged;
}

/**
 * Orden de columnas persistido para tablas cuyo catálogo de columnas es
 * DINÁMICO (parámetros custom que llegan async): guarda el último orden
 * explícito y lo mezcla con el orden por defecto vigente, de modo que las
 * columnas nuevas aparecen en su posición por defecto.
 */
export function useColumnOrder(storageKey: string, defaultOrder: string[]) {
  const [raw, setRaw] = useState<string[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
      return Array.isArray(stored) ? stored : [];
    } catch { return []; }
  });
  const defaultKey = defaultOrder.join('\u0000');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const order = useMemo(() => mergeColumnOrder(raw, defaultOrder), [raw, defaultKey]);
  const setOrder = (next: string[]) => {
    setRaw(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* no persistido */ }
  };
  return { order, setOrder };
}

// Hook for managing column state with localStorage persistence
export function useColumnManager(
  storageKey: string,
  defaultColumns: ColumnDefinition[]
) {
  const defaultVisibleIds = defaultColumns.filter(c => !c.hiddenByDefault).map(c => c.id);
  const defaultOrder = defaultColumns.map(c => c.id);

  const [visibleColumns, setVisibleColumns] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(`${storageKey}-visible`);
      if (stored) {
        const parsed = JSON.parse(stored) as string[];
        // Add any NEW columns that weren't in storage (so new columns show up)
        const newColumns = defaultVisibleIds.filter(id => !parsed.includes(id) && !localStorage.getItem(`${storageKey}-hidden-${id}`));
        return [...parsed, ...newColumns];
      }
      return defaultVisibleIds;
    } catch {
      return defaultVisibleIds;
    }
  });

  const [columnOrder, setColumnOrder] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(`${storageKey}-order`);
      if (stored) {
        const parsed = JSON.parse(stored) as string[];
        // Insert any NEW columns at their DEFAULT position (after the column
        // that precedes them in defaultOrder), not dumped at the end — a user
        // with stored config would otherwise get e.g. "Canal" behind Acciones.
        return mergeColumnOrder(parsed, defaultOrder);
      }
      return defaultOrder;
    } catch {
      return defaultOrder;
    }
  });

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(`${storageKey}-visible`, JSON.stringify(visibleColumns));
  }, [storageKey, visibleColumns]);

  useEffect(() => {
    localStorage.setItem(`${storageKey}-order`, JSON.stringify(columnOrder));
  }, [storageKey, columnOrder]);

  const handleVisibilityChange = (columnId: string, visible: boolean) => {
    setVisibleColumns(prev =>
      visible
        ? [...prev, columnId]
        : prev.filter(id => id !== columnId)
    );
  };

  const handleOrderChange = (newOrder: string[]) => {
    setColumnOrder(newOrder);
  };

  // Get ordered and visible columns
  const getVisibleOrderedColumns = () => {
    return columnOrder
      .filter(id => visibleColumns.includes(id))
      .map(id => defaultColumns.find(c => c.id === id)!)
      .filter(Boolean);
  };

  return {
    visibleColumns,
    columnOrder,
    handleVisibilityChange,
    handleOrderChange,
    getVisibleOrderedColumns,
  };
}
