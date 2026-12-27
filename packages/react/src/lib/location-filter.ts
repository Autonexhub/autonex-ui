/**
 * El filtro de centro es un `FilterPopover` con los centros y «Sin centro». Esto pasa de lo elegido en él a lo que va
 * en `?location_id=`, y al revés: 'all' = todo lo permitido; si no, ids separados por comas y 'none' (sin centro):
 * '3', '3,7', '3,none'.
 */
export type LocationFilterValue = string

export interface LocationFilterOption {
  id: number
  name: string
}

export const LOCATION_FILTER_ALL = "all"
export const LOCATION_FILTER_NONE = "none"

/** Lo elegido como lista ('3', '7', 'none'); vacía = todo lo permitido. */
export function parseLocationFilter(value: LocationFilterValue | null | undefined): string[] {
  if (!value || value === LOCATION_FILTER_ALL) return []
  return Array.from(new Set(value.split(",").map((v) => v.trim()).filter(Boolean)))
}

/**
 * Se queda solo con lo que el usuario puede pedir (sus centros visibles y «sin centro») y lo devuelve en el orden de la
 * lista. Nada válido = 'all'.
 */
export function sanitizeLocationFilter(value: LocationFilterValue, locations: LocationFilterOption[]): LocationFilterValue {
  const chosen = new Set(parseLocationFilter(value))
  const valid = [
    ...locations.map((loc) => String(loc.id)).filter((id) => chosen.has(id)),
    ...(chosen.has(LOCATION_FILTER_NONE) ? [LOCATION_FILTER_NONE] : []),
  ]
  return valid.length > 0 ? valid.join(",") : LOCATION_FILTER_ALL
}

/** Cuántos centros (y «sin centro») hay marcados. */
export function countLocationFilter(value: LocationFilterValue | null | undefined): number {
  return parseLocationFilter(value).length
}
