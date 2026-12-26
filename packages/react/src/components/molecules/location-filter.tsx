import { MapPin } from "@phosphor-icons/react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { FilterList, FilterTrigger, type FilterOption } from "./filter-popover";

/**
 * 'all' = todo lo permitido · si no, lista separada por comas de ids de centro
 * y/o 'none' (sin centro): '3', '3,7', '3,none'. Es tal cual lo que va en
 * `?location_id=`.
 */
export type LocationFilterValue = string;

export interface LocationFilterLabels {
  button: string;
  none: string;
  restrictedHint: string;
  clear: string;
  clearMine: string;
  /** "Serrano, Santander y 2 más" */
  summaryMore: (names: string, count: number) => string;
}

export const DEFAULT_LOCATION_FILTER_LABELS: LocationFilterLabels = {
  button: "Centro",
  none: "Sin centro",
  restrictedHint: "Sin marcar nada ves tus centros y lo que no tiene centro.",
  clear: "Ver todos",
  clearMine: "Ver todos los míos",
  summaryMore: (names, count) => `${names} y ${count} más`,
};

export interface LocationFilterOption {
  id: number;
  name: string;
}

export const LOCATION_FILTER_ALL = "all";
export const LOCATION_FILTER_NONE = "none";

/** Lo elegido como lista ('3', '7', 'none'); vacía = todo lo permitido. */
export function parseLocationFilter(value: LocationFilterValue | null | undefined): string[] {
  if (!value || value === LOCATION_FILTER_ALL) return [];
  return Array.from(new Set(value.split(",").map((v) => v.trim()).filter(Boolean)));
}

/**
 * Se queda solo con lo que el usuario puede pedir (sus centros visibles y
 * "sin centro") y lo devuelve en el orden de la lista. Nada válido = 'all'.
 */
export function sanitizeLocationFilter(value: LocationFilterValue, locations: LocationFilterOption[]): LocationFilterValue {
  const elegidos = new Set(parseLocationFilter(value));
  const validos = [
    ...locations.map((loc) => String(loc.id)).filter((id) => elegidos.has(id)),
    ...(elegidos.has(LOCATION_FILTER_NONE) ? [LOCATION_FILTER_NONE] : []),
  ];
  return validos.length > 0 ? validos.join(",") : LOCATION_FILTER_ALL;
}

export interface LocationFilterProps {
  locations: LocationFilterOption[];
  value: LocationFilterValue;
  onChange: (value: LocationFilterValue) => void;
  /** Cómo llama la organización a sus centros (`location_label`): Centros, Sedes, Clubs… */
  label?: string;
  /** Usuario restringido a sus centros: sin nada marcado ve los suyos más lo que no tiene centro. */
  restricted?: boolean;
  align?: "start" | "center" | "end";
  className?: string;
  labels?: Partial<LocationFilterLabels>;
}

/** Número de centros (y "Sin centro") marcados en un valor de filtro. */
export function countLocationFilter(value: LocationFilterValue | null | undefined): number {
  return parseLocationFilter(value).length;
}

type SectionProps = Pick<LocationFilterProps, "locations" | "value" | "onChange" | "label" | "restricted" | "labels">;

const optionsOf = (locations: LocationFilterOption[], none: string): FilterOption[] => [
  ...locations.map((l) => ({ id: String(l.id), label: l.name })),
  { id: LOCATION_FILTER_NONE, label: none, empty: true },
];

/** Solo la lista, sin botón: para meterla en otro popover. Sin centros activos no se pinta. */
export function LocationFilterSection({ locations, value, onChange, label, restricted = false, labels }: SectionProps) {
  const l = { ...DEFAULT_LOCATION_FILTER_LABELS, ...labels };
  if (locations.length === 0) return null;

  return (
    <FilterList
      options={optionsOf(locations, l.none)}
      selected={parseLocationFilter(value)}
      onChange={(ids) => onChange(sanitizeLocationFilter(ids.join(","), locations))}
      heading={label?.trim() || l.button}
      hint={restricted ? l.restrictedHint : undefined}
      clearLabel={restricted ? l.clearMine : l.clear}
    />
  );
}

/**
 * Filtro por centro: el botón y la lista de los demás filtros, con "Sin centro" y el resumen de lo elegido en el botón
 * ("Centro: Serrano, Santander"). Sin centros activos no se pinta.
 */
export function LocationFilter({ align = "start", className, ...section }: LocationFilterProps) {
  const { locations, value, label, labels } = section;
  const l = { ...DEFAULT_LOCATION_FILTER_LABELS, ...labels };
  if (locations.length === 0) return null;

  const name = label?.trim() || l.button;
  const chosen = new Set(parseLocationFilter(value));
  const names = optionsOf(locations, l.none).filter((o) => chosen.has(o.id)).map((o) => o.label);
  const summary = names.length > 2 ? l.summaryMore(names.slice(0, 2).join(", "), names.length - 2) : names.join(", ");

  return (
    <Popover>
      <PopoverTrigger asChild>
        <FilterTrigger
          icon={<MapPin />}
          label={name}
          value={summary || undefined}
          aria-label={summary ? `${name}: ${summary}` : name}
          className={className}
        />
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align={align}>
        <LocationFilterSection {...section} />
      </PopoverContent>
    </Popover>
  );
}
