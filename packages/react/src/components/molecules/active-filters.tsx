import { Button } from "../ui/button";
import { TagChip } from "./tag-chip";

export interface ActiveFilter {
  id: string;
  label: string;
}

export interface ActiveFiltersProps {
  filters: ActiveFilter[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  /** Texto del botón de limpiar. Por defecto, "Limpiar todo". */
  clearAllLabel?: string;
  /** Prefijo del aria-label de cada aspa. Por defecto, "Quitar". */
  removeLabel?: string;
  /**
   * Pulsar el texto de una píldora abre ese filtro para cambiarlo (como Linear); el aspa sigue quitándolo.
   * Sin `onSelect` las píldoras no se pueden pulsar.
   */
  onSelect?: (id: string) => void;
  /** Qué píldoras se pueden pulsar para editar (por defecto, todas si hay `onSelect`). */
  isSelectable?: (id: string) => boolean;
  /** Prefijo del aria-label del texto editable. Por defecto, "Cambiar". */
  editLabel?: string;
}

/**
 * Lo que hay filtrado ahora mismo, en píldoras con su aspa. Acompañante de
 * `FilterBar`: el popover cerrado solo enseña un número y con eso no se
 * sabe POR QUÉ falta media lista; aquí se lee de un vistazo y se quita de
 * uno en uno. Los textos llegan por props (el paquete no depende de i18n).
 */
export function ActiveFilters({
  filters,
  onRemove,
  onClearAll,
  clearAllLabel = "Limpiar todo",
  removeLabel = "Quitar",
  onSelect,
  isSelectable,
  editLabel = "Cambiar",
}: ActiveFiltersProps) {
  if (filters.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => {
        const editable = !!onSelect && (isSelectable ? isSelectable(filter.id) : true);
        return (
          <TagChip
            key={filter.id}
            label={filter.label}
            onRemove={() => onRemove(filter.id)}
            removeLabel={removeLabel}
            onClick={editable ? () => onSelect?.(filter.id) : undefined}
            aria-label={editable ? `${editLabel} ${filter.label}` : undefined}
          />
        );
      })}
      <Button variant="ghost" size="sm" onClick={onClearAll}>
        {clearAllLabel}
      </Button>
    </div>
  );
}
