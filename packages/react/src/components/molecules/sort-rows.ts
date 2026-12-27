import { useCallback, useState } from "react";
import type { SortState } from "./sortable-table-head";

/** Valor por el que se ordena una columna; null/undefined/NaN = vacío (siempre al final). */
export type SortValue = string | number | null | undefined;
export type SortGetters<T> = Record<string, (row: T) => SortValue>;

const collator = new Intl.Collator("es", { sensitivity: "base", numeric: true });

function compare(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return collator.compare(String(a), String(b));
}

/**
 * Ordena filas por la columna elegida (mismo criterio que las tablas del panel de Marta): textos sin distinguir
 * tildes ni mayúsculas y con números naturales (F-2 antes que F-10), números como números, vacíos al final en
 * ambos sentidos y orden estable. No muta la entrada; sin orden (o clave sin getter) devuelve la misma lista.
 */
export function sortRows<T>(rows: T[], sort: SortState | null, getters: SortGetters<T>): T[] {
  if (!sort) return rows;
  const get = getters[sort.key];
  if (!get) return rows;
  const dir = sort.dir === "asc" ? 1 : -1;
  const keyed = rows.map((row, index) => {
    const v = get(row);
    return { row, index, v: v === undefined || v === null || (typeof v === "number" && Number.isNaN(v)) ? null : v };
  });
  keyed.sort((x, y) => {
    if (x.v === null || y.v === null) return x.v === y.v ? x.index - y.index : x.v === null ? 1 : -1;
    return compare(x.v, y.v) * dir || x.index - y.index;
  });
  return keyed.map((k) => k.row);
}

/** Siguiente orden al pulsar una cabecera: asc → desc → sin orden; otra columna empieza en asc. */
export function nextSort<K extends string>(prev: SortState<K> | null, key: K): SortState<K> | null {
  if (prev?.key !== key) return { key, dir: "asc" };
  return prev.dir === "asc" ? { key, dir: "desc" } : null;
}

/** Estado interno de orden de una tabla: `{ sort, onToggle }` para `SortableTableHead`. */
export function useSort<K extends string = string>(initial: SortState<NoInfer<K>> | null = null) {
  const [sort, setSort] = useState<SortState<K> | null>(initial);
  const onToggle = useCallback((key: K) => setSort((prev) => nextSort(prev, key)), []);
  return { sort, onToggle, setSort };
}

/** `aria-sort` de una cabecera: ascending / descending en la columna ordenada, nada en las demás. */
export function ariaSortOf(sort: SortState | null, key: string): "ascending" | "descending" | undefined {
  return sort?.key === key ? (sort.dir === "asc" ? "ascending" : "descending") : undefined;
}
