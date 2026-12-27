import { cn } from "../../lib/utils";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "../ui/combobox";
import type { LocationFilterOption } from "../../lib/location-filter";

export interface LocationMultiSelectLabels {
  /** Cómo se llama el campo para el lector de pantalla si no lleva `id` con su etiqueta. */
  name: string;
  placeholder: string;
  empty: string;
  noResults: string;
}

const DEFAULT_LABELS: LocationMultiSelectLabels = {
  name: "Centros",
  placeholder: "Sin centros",
  empty: "Esta organización no tiene centros activos",
  noResults: "Sin resultados",
};

export interface LocationMultiSelectProps {
  /** Para unirlo a su `FieldLabel`. */
  id?: string;
  locations: LocationFilterOption[];
  value: number[];
  onChange: (ids: number[]) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  labels?: Partial<LocationMultiSelectLabels>;
}

/** Varios centros en etiquetas (los de un contacto o los de un usuario): `Combobox` múltiple. */
export function LocationMultiSelect({ id, locations, value, onChange, disabled = false, placeholder, className, labels }: LocationMultiSelectProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const anchor = useComboboxAnchor();

  return (
    <Combobox
      multiple
      items={locations}
      value={locations.filter((l) => value.includes(l.id))}
      onValueChange={(chosen) => onChange(chosen.map((l) => l.id).sort((a, b) => a - b))}
      itemToStringLabel={(l: LocationFilterOption) => l.name}
      isItemEqualToValue={(a: LocationFilterOption, b: LocationFilterOption) => a.id === b.id}
      autoHighlight
      disabled={disabled}
    >
      <ComboboxChips ref={anchor} className={cn("w-full", disabled && "opacity-50", className)}>
        <ComboboxValue>
          {(chosen: LocationFilterOption[]) => (
            <>
              {chosen.map((l) => (
                <ComboboxChip key={l.id} aria-label={l.name} showRemove={!disabled}>
                  {l.name}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput
                id={id}
                aria-label={id ? undefined : text.name}
                disabled={disabled}
                placeholder={chosen.length === 0 ? (placeholder ?? text.placeholder) : undefined}
              />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>{locations.length === 0 ? text.empty : text.noResults}</ComboboxEmpty>
        <ComboboxList>
          {(l: LocationFilterOption) => (
            <ComboboxItem key={l.id} value={l}>
              {l.name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
