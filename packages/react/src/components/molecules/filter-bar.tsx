import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowsDownUp,
  CalendarBlank,
  CaretDown,
  CaretLeft,
  CaretRight,
  Columns,
  Funnel,
  MagnifyingGlass,
  Rows,
} from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Command, CommandGroup, CommandItem, CommandList } from "../ui/command";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { ActiveFilters, type ActiveFilter } from "./active-filters";
import { DateRangePanel, dateRangePopoverClass, defaultDateOperatorLabels, type DateOperatorLabels } from "./date-range-panel";
import { FilterList, FilterPopover, FilterTrigger, type FilterListProps, type FilterOption } from "./filter-popover";

/* ─────────────────────────────── Tipos ─────────────────────────────── */

export type FilterValue = string | number;

/** Valor especial de un campo: "sin valor" (null, vacío). Lo entiende `applyLocalFilters`. */
export const FILTER_NULL = "__null__";

export interface FilterBarOption<V extends FilterValue = FilterValue> {
  value: V;
  label: string;
  icon?: ReactNode;
  color?: string;
}

export interface FilterField<V extends FilterValue = FilterValue> {
  /** Clave del campo. Sin ":" (se usa en el id de las píldoras). */
  key: string;
  label: string;
  icon?: ReactNode;
  options: FilterBarOption<V>[];
  /** Varias a la vez (casillas) o una sola (check). Por defecto, varias. */
  multi?: boolean;
  /** false = el campo siempre tiene valor o "nada elegido" ya es "todos": sin la opción "Sin …". */
  nullable?: boolean;
  /**
   * Valor que se aplica mientras no se haya elegido nada. El botón lo muestra siempre ("Tarifa: Abonado"),
   * siempre en línea (nunca en "Más filtros"), sin píldora y NO cuenta como filtro activo. Pensado para un campo
   * de un solo valor que cambia qué se enseña pero no qué filas hay.
   */
  defaultValue?: V;
}

export interface SortOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

export interface GroupByOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

export type FilterDatePreset =
  | "all"
  | "today"
  | "yesterday"
  | "this_week"
  | "last_week"
  | "this_month"
  | "last_month"
  | "custom";

/** Rango de fechas del filtro. `from`/`to` en "YYYY-MM-DD" (solo con `preset: 'custom'`). */
export interface FilterDateRange {
  preset?: FilterDatePreset;
  from?: string;
  to?: string;
}

export interface FilterBarState {
  query?: string;
  /** Valores elegidos por campo (`FILTER_NULL` = "Sin …"). */
  values: Record<string, FilterValue[]>;
  sort?: string;
  groupBy?: string;
  dateField?: string;
  dateRange?: FilterDateRange;
  visibleColumns?: string[];
}

/**
 * Píldora propia de la app para un filtro que no es un campo (p. ej. un interruptor "Recurrentes" puesto en
 * `leadingSlot`). `clear` devuelve el estado sin ese filtro; se usa al pulsar su aspa y en "Limpiar todo".
 */
export interface FilterBarExtraChip<S extends FilterBarState = FilterBarState> {
  id: string;
  label: string;
  clear: (state: S) => S;
}

export interface FilterBarLabels {
  search: string;
  searchChip: (query: string) => string;
  withoutField: (field: string) => string;
  searchField: (field: string) => string;
  noResults: string;
  clearSelection: string;
  clearFilter: string;
  moreFilters: string;
  back: string;
  group: string;
  sort: string;
  columns: string;
  date: string;
  field: string;
  clearAll: string;
  remove: string;
  edit: string;
  datePresets: Record<FilterDatePreset, string>;
  /** Rango a medida: «Está entre», «Es», «Antes de» y «Después de». */
  dateOperators: DateOperatorLabels;
}

export const defaultFilterBarLabels: FilterBarLabels = {
  search: "Buscar…",
  searchChip: (q) => `Búsqueda: «${q}»`,
  withoutField: (f) => `Sin ${f.toLowerCase()}`,
  searchField: (f) => `Buscar ${f.toLowerCase()}…`,
  noResults: "Sin resultados.",
  clearSelection: "Limpiar selección",
  clearFilter: "Limpiar filtro",
  moreFilters: "Más filtros",
  back: "Volver",
  group: "Agrupar",
  sort: "Orden",
  columns: "Columnas",
  date: "Fecha",
  field: "Campo",
  clearAll: "Limpiar todo",
  remove: "Quitar",
  edit: "Cambiar",
  datePresets: {
    all: "Todo el tiempo",
    today: "Hoy",
    yesterday: "Ayer",
    this_week: "Esta semana",
    last_week: "Semana pasada",
    this_month: "Este mes",
    last_month: "Mes pasado",
    custom: "Personalizado",
  },
  dateOperators: defaultDateOperatorLabels,
};

export interface FilterBarProps<S extends FilterBarState = FilterBarState> {
  fields: FilterField[];
  sorts?: SortOption[];
  groupBys?: GroupByOption[];
  dateFields?: Array<{ value: string; label: string }>;
  columns?: Array<{ key: string; label: string }>;
  value: S;
  onChange: (value: S) => void;
  /** Controles pegados al buscador, antes de los filtros de datos. */
  leadingSlot?: ReactNode;
  /** Al final de la fila, tras los controles de vista. */
  rightSlot?: ReactNode;
  /** Píldoras de filtros propios de la app (ver `FilterBarExtraChip`). */
  extraChips?: FilterBarExtraChip<S>[];
  /** Campos visibles en la fila antes de pasar a "Más filtros". Por defecto 3. */
  inlineLimit?: number;
  /** Buscador en los menús solo con MÁS de este número de opciones. Por defecto 7. */
  searchThreshold?: number;
  /** Ocultar el buscador de texto. */
  hideSearch?: boolean;
  disabled?: boolean;
  /** Textos (por defecto, español). Se mezclan con los de por defecto. */
  labels?: Partial<FilterBarLabels>;
  className?: string;
}

const DATE_PRESETS: FilterDatePreset[] = ["all", "today", "yesterday", "this_week", "last_week", "this_month", "last_month", "custom"];
const DATE_KEY = "__date__";
const QUERY_CHIP = "query";
const DATE_CHIP = "date";
const EXTRA_PREFIX = "x:";

/* ─────────────────────────────── FilterBar ─────────────────────────────── */

/**
 * Barra de filtros de una lista: buscador, filtros por campo, fecha, Agrupar, Orden, Columnas y "Más filtros".
 *
 * - Lo filtrado sale debajo como píldoras (`ActiveFilters`) con su aspa y "Limpiar todo".
 * - Pulsar una píldora reabre ese filtro para cambiarlo (como Linear), aunque viva en "Más filtros".
 * - Los botones NO se mueven al marcar: el texto no cambia, solo aparece un número en un hueco reservado; el orden
 *   de los campos es fijo.
 * - Todos los menús son la lista de `FilterPopover`; el buscador sale solo con más de 7 opciones.
 *
 * Controlado: `value` + `onChange`. Los textos llegan por `labels` (el paquete no depende de i18n).
 */
export function FilterBar<S extends FilterBarState = FilterBarState>({
  fields,
  sorts,
  groupBys,
  dateFields,
  columns,
  value,
  onChange,
  leadingSlot,
  rightSlot,
  extraChips,
  inlineLimit = 3,
  searchThreshold = 7,
  hideSearch,
  disabled,
  labels: labelsProp,
  className,
}: FilterBarProps<S>) {
  const labels: FilterBarLabels = {
    ...defaultFilterBarLabels,
    ...labelsProp,
    datePresets: { ...defaultFilterBarLabels.datePresets, ...labelsProp?.datePresets },
  };
  // Píldora pulsada → se abre el desplegable de ese campo (en la barra o dentro de "Más filtros").
  const [openKey, setOpenKey] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const setField = (key: string, next: FilterValue[]) => onChange({ ...value, values: { ...value.values, [key]: next } });

  const clearAll = () => {
    let next: S = { ...value, values: {}, query: undefined, dateRange: { preset: "all" } };
    for (const c of extraChips ?? []) next = c.clear(next);
    onChange(next);
  };

  const chips: ActiveFilter[] = [];
  const query = (value.query ?? "").trim();
  if (query && !hideSearch) chips.push({ id: QUERY_CHIP, label: labels.searchChip(query) });
  for (const f of fields) {
    if (f.defaultValue !== undefined) continue; // fijo: no es un filtro que se quite
    for (const v of value.values[f.key] ?? []) {
      const label = v === FILTER_NULL
        ? labels.withoutField(f.label)
        : `${f.label}: ${f.options.find((o) => o.value === v)?.label ?? String(v)}`;
      chips.push({ id: `${f.key}:${String(v)}`, label });
    }
  }
  const datePreset = value.dateRange?.preset;
  if (datePreset && datePreset !== "all") {
    const field = dateFields?.find((d) => d.value === value.dateField)?.label;
    const presetLabel = dateChipLabel(value.dateRange!, labels);
    chips.push({ id: DATE_CHIP, label: field ? `${field}: ${presetLabel}` : presetLabel });
  }
  for (const c of extraChips ?? []) chips.push({ id: EXTRA_PREFIX + c.id, label: c.label });

  const removeChip = (id: string) => {
    if (id === QUERY_CHIP) return onChange({ ...value, query: undefined });
    if (id === DATE_CHIP) return onChange({ ...value, dateRange: { preset: "all" } });
    if (id.startsWith(EXTRA_PREFIX)) {
      const c = extraChips?.find((x) => x.id === id.slice(EXTRA_PREFIX.length));
      if (c) onChange(c.clear(value));
      return;
    }
    const i = id.indexOf(":");
    const key = id.slice(0, i);
    const raw = id.slice(i + 1);
    onChange({ ...value, values: { ...value.values, [key]: (value.values[key] ?? []).filter((v) => String(v) !== raw) } });
  };

  const selectChip = (id: string) => {
    if (id === QUERY_CHIP) { searchRef.current?.focus(); return; }
    if (id === DATE_CHIP) { setOpenKey(DATE_KEY); return; }
    setOpenKey(id.slice(0, id.indexOf(":")));
  };

  // Orden FIJO: un filtro con algo elegido no se adelanta ni sale de "Más filtros" (si no, la barra salta a cada
  // clic). Los fijos (`defaultValue`) van siempre en línea.
  const pinnedFields = fields.filter((f) => f.defaultValue !== undefined);
  const looseFields = fields.filter((f) => f.defaultValue === undefined);
  const inlineFields = [...looseFields.slice(0, inlineLimit), ...pinnedFields];
  const overflowFields = looseFields.slice(inlineLimit);

  /** Lo que cada campo le da a la lista: sus opciones, "Sin …" y los textos. */
  const listProps = (f: FilterField) => ({
    options: [
      ...(f.defaultValue === undefined && f.nullable !== false ? [{ id: FILTER_NULL, label: labels.withoutField(f.label), empty: true }] : []),
      ...f.options.map((o) => ({ id: o.value, label: o.label, icon: o.icon, color: o.color })),
    ] as FilterOption<FilterValue>[],
    multi: f.multi ?? true,
    // Un campo fijo siempre tiene valor: volver a pulsar el elegido no lo quita.
    required: f.defaultValue !== undefined,
    clearLabel: labels.clearSelection,
    searchPlaceholder: labels.searchField(f.label),
    noResultsLabel: labels.noResults,
    searchThreshold,
  });

  return (
    <div className={cn("mb-6", className)}>
      {/* UNA fila: buscador que crece → leadingSlot → filtros de datos → (ml-auto) vista. Si no cabe, flex-wrap la
          parte en dos filas coherentes; nunca scroll horizontal. */}
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {!hideSearch && (
          <InputGroup className="min-w-[180px] flex-1">
            <InputGroupAddon>
              <MagnifyingGlass />
            </InputGroupAddon>
            <InputGroupInput
              ref={searchRef}
              placeholder={labels.search}
              aria-label={labels.search}
              value={value.query ?? ""}
              disabled={disabled}
              onChange={(e) => onChange({ ...value, query: e.target.value || undefined })}
            />
          </InputGroup>
        )}

        {leadingSlot}

        {inlineFields.map((f) => {
          const chosen = value.values[f.key] ?? [];
          const pinned = f.defaultValue !== undefined;
          return (
            <FilterPopover
              key={f.key}
              {...listProps(f)}
              icon={f.icon}
              label={f.label}
              selected={pinned && chosen.length === 0 ? [f.defaultValue as FilterValue] : chosen}
              onChange={(next) => setField(f.key, next)}
              open={openKey === f.key}
              onOpenChange={(o) => setOpenKey(o ? f.key : null)}
              disabled={disabled}
            />
          );
        })}

        {dateFields && dateFields.length > 0 && (
          <DateFilter
            dateFields={dateFields}
            field={value.dateField ?? dateFields[0].value}
            range={value.dateRange ?? { preset: "all" }}
            onChange={(dateField, dateRange) => onChange({ ...value, dateField, dateRange })}
            open={openKey === DATE_KEY}
            onOpenChange={(o) => setOpenKey(o ? DATE_KEY : null)}
            labels={labels}
            disabled={disabled}
          />
        )}

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {groupBys && groupBys.length > 0 && (
            <FilterPopover
              icon={<Rows />}
              label={labels.group}
              options={groupBys.map(toOption)}
              selected={value.groupBy ? [value.groupBy] : []}
              onChange={([groupBy]) => onChange({ ...value, groupBy })}
              multi={false}
              showValue
              align="end"
              disabled={disabled}
            />
          )}

          {sorts && sorts.length > 0 && (
            <FilterPopover
              icon={<ArrowsDownUp />}
              label={labels.sort}
              options={sorts.map(toOption)}
              selected={value.sort ? [value.sort] : []}
              onChange={([sort]) => onChange({ ...value, sort })}
              multi={false}
              required
              align="end"
              disabled={disabled}
            />
          )}

          {columns && columns.length > 0 && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="font-normal" disabled={disabled}>
                  <Columns /> {labels.columns}
                  <CaretDown className="text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-0" align="end">
                <FilterList
                  options={columns.map((c) => ({ id: c.key, label: c.label }))}
                  selected={value.visibleColumns ?? columns.map((c) => c.key)}
                  onChange={(visibleColumns) => onChange({ ...value, visibleColumns })}
                  required
                  searchThreshold={searchThreshold}
                />
              </PopoverContent>
            </Popover>
          )}

          {overflowFields.length > 0 && (
            <OverflowFilters
              fields={overflowFields}
              values={value.values}
              onChange={setField}
              listProps={listProps}
              focusKey={openKey && overflowFields.some((f) => f.key === openKey) ? openKey : null}
              onFocusConsumed={() => setOpenKey(null)}
              labels={labels}
              disabled={disabled}
            />
          )}
          {rightSlot}
        </div>
      </div>
      {chips.length > 0 && (
        <div className={cn("mt-3", disabled && "pointer-events-none opacity-60")}>
          <ActiveFilters
            filters={chips}
            onRemove={removeChip}
            onClearAll={clearAll}
            clearAllLabel={labels.clearAll}
            removeLabel={labels.remove}
            editLabel={labels.edit}
            isSelectable={(id) => !id.startsWith(EXTRA_PREFIX)}
            onSelect={selectChip}
          />
        </div>
      )}
    </div>
  );
}

function dateChipLabel(range: FilterDateRange, labels: FilterBarLabels) {
  if (range.preset === "custom" && (range.from || range.to)) {
    const fmt = (iso?: string) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString() : "…");
    return `${fmt(range.from)} – ${fmt(range.to)}`;
  }
  return labels.datePresets[range.preset ?? "all"];
}

const toOption = (o: SortOption | GroupByOption): FilterOption => ({ id: o.value, label: o.label, icon: o.icon });

/* ─────────────────────────────── Piezas ─────────────────────────────── */

function OverflowFilters({ fields, values, onChange, listProps, focusKey, onFocusConsumed, labels, disabled }: {
  fields: FilterField[];
  values: Record<string, FilterValue[]>;
  onChange: (key: string, next: FilterValue[]) => void;
  listProps: (f: FilterField) => Omit<FilterListProps<FilterValue>, "selected" | "onChange">;
  /** Campo a abrir directamente (píldora pulsada). */
  focusKey: string | null;
  onFocusConsumed: () => void;
  labels: FilterBarLabels;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [innerField, setInnerField] = useState<string | null>(null);
  // Píldora pulsada de un campo de aquí dentro: se abre directamente en ese campo y el aviso se consume.
  useEffect(() => {
    if (!focusKey) return;
    setOpen(true);
    setInnerField(focusKey);
    onFocusConsumed();
  }, [focusKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const active = fields.filter((f) => (values[f.key]?.length ?? 0) > 0).length;
  const current = innerField ? fields.find((f) => f.key === innerField) : null;
  return (
    <Popover open={open} onOpenChange={(v) => { setOpen(v); if (!v) setInnerField(null); }}>
      <PopoverTrigger asChild>
        <FilterTrigger icon={<Funnel />} label={labels.moreFilters} aria-label={labels.moreFilters} count={active} disabled={disabled} />
      </PopoverTrigger>
      <PopoverContent className="w-64 gap-0 p-0" align="end">
        {!current ? (
          <Command>
            <CommandList>
              <CommandGroup heading={labels.moreFilters}>
                {fields.map((f) => {
                  const n = values[f.key]?.length ?? 0;
                  return (
                    <CommandItem key={f.key} value={`${f.label} ${f.key}`} className="[&>svg:last-child]:hidden" onSelect={() => setInnerField(f.key)}>
                      {f.icon}
                      <span className="flex-1">{f.label}</span>
                      {n > 0 && <Badge variant="secondary" className="min-w-5 px-1.5 tabular-nums">{n}</Badge>}
                      <CaretRight className="text-muted-foreground" />
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        ) : (
          <>
            <div className="flex items-center gap-1 px-2.5 pt-2.5">
              <Button variant="ghost" size="sm" onClick={() => setInnerField(null)}>
                <CaretLeft />
                {labels.back}
              </Button>
              <span className="truncate text-sm font-medium">{current.label}</span>
            </div>
            <FilterList
              key={current.key}
              {...listProps(current)}
              selected={values[current.key] ?? []}
              onChange={(next) => onChange(current.key, next)}
            />
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}

function DateFilter({ dateFields, field, range, onChange, open, onOpenChange, labels, disabled }: {
  dateFields: Array<{ value: string; label: string }>;
  field: string;
  range: FilterDateRange;
  onChange: (field: string, range: FilterDateRange) => void;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  labels: FilterBarLabels;
  disabled?: boolean;
}) {
  const active = !!range.preset && range.preset !== "all";
  const toDate = (iso?: string) => (iso ? new Date(`${iso}T00:00:00`) : undefined);
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <FilterTrigger
          icon={<CalendarBlank />}
          label={active ? (dateFields.find((d) => d.value === field)?.label ?? labels.date) : labels.date}
          value={active ? dateChipLabel(range, labels) : undefined}
          disabled={disabled}
        />
      </PopoverTrigger>
      <PopoverContent className={dateRangePopoverClass} align="end">
        {dateFields.length > 1 && (
          <div className="flex flex-col gap-2 border-b p-3">
            <p className="text-xs font-medium text-muted-foreground">{labels.field}</p>
            <Select value={field} onValueChange={(v) => onChange(v, range)}>
              <SelectTrigger size="sm" className="w-full" aria-label={labels.field}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dateFields.map((d) => (
                  <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <DateRangePanel
          presets={DATE_PRESETS.map((id) => ({ id, label: labels.datePresets[id] }))}
          selected={range.preset ?? "all"}
          onPreset={(id) => {
            if (id === "custom") return onChange(field, { preset: "custom", from: range.from, to: range.to });
            onChange(field, { preset: id as FilterDatePreset });
            onOpenChange(false);
          }}
          customId="custom"
          range={{ from: toDate(range.from), to: toDate(range.to) }}
          onRange={(r) => onChange(field, { preset: "custom", from: r?.from && isoDay(r.from), to: r?.to && isoDay(r.to) })}
          operatorLabels={labels.dateOperators}
        />
        {active && (
          <div className="border-t p-1.5">
            <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={() => onChange(field, { preset: "all" })}>
              {labels.clearFilter}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

/* ─────────────────────────────── Helpers ─────────────────────────────── */

/** "YYYY-MM-DD" en hora local (no UTC: `toISOString` corre un día hacia atrás en zonas UTC+). */
const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Convierte un `FilterDateRange` en fechas absolutas `{ from, to }` ("YYYY-MM-DD", ambos incluidos). Semana = lunes a domingo. */
export function resolveDateRange(r?: FilterDateRange, now: Date = new Date()): { from?: string; to?: string } {
  if (!r || !r.preset || r.preset === "all") return {};
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const day = (offset: number) => new Date(y, m, d + offset);
  const weekday = (now.getDay() + 6) % 7; // 0 = lunes
  switch (r.preset) {
    case "today": return { from: isoDay(now), to: isoDay(now) };
    case "yesterday": return { from: isoDay(day(-1)), to: isoDay(day(-1)) };
    case "this_week": return { from: isoDay(day(-weekday)), to: isoDay(day(6 - weekday)) };
    case "last_week": return { from: isoDay(day(-weekday - 7)), to: isoDay(day(-weekday - 1)) };
    case "this_month": return { from: isoDay(new Date(y, m, 1)), to: isoDay(new Date(y, m + 1, 0)) };
    case "last_month": return { from: isoDay(new Date(y, m - 1, 1)), to: isoDay(new Date(y, m, 0)) };
    case "custom": return { from: r.from, to: r.to };
    default: return {};
  }
}

/**
 * Aplica en cliente el estado de la barra: valores por campo (`FILTER_NULL` casa con null / array vacío), búsqueda y
 * rango de fechas. Orden y agrupación quedan para quien llama (ver `groupItems`).
 */
export function applyLocalFilters<T>(
  items: T[],
  state: FilterBarState,
  adapters: {
    getFieldValue: (item: T, key: string) => FilterValue | FilterValue[] | null | undefined;
    getDate?: (item: T, field: string) => string | null | undefined;
    search?: (item: T) => string;
  },
): T[] {
  let out = items;

  for (const [key, values] of Object.entries(state.values)) {
    if (!values || values.length === 0) continue;
    const wantsNull = values.includes(FILTER_NULL);
    const realValues = values.filter((v) => v !== FILTER_NULL);
    out = out.filter((item) => {
      const v = adapters.getFieldValue(item, key);
      const isAbsent = v == null || (Array.isArray(v) && v.length === 0);
      if (isAbsent) return wantsNull;
      if (realValues.length === 0) return false;
      if (Array.isArray(v)) return v.some((x) => realValues.includes(x));
      return realValues.includes(v);
    });
  }

  if (state.query && adapters.search) {
    const q = state.query.toLowerCase();
    out = out.filter((item) => adapters.search!(item).toLowerCase().includes(q));
  }

  if (state.dateField && adapters.getDate && state.dateRange?.preset && state.dateRange.preset !== "all") {
    const { from, to } = resolveDateRange(state.dateRange);
    if (from || to) {
      out = out.filter((item) => {
        const d = adapters.getDate!(item, state.dateField!);
        if (!d) return false;
        const dt = d.slice(0, 10);
        if (from && dt < from) return false;
        if (to && dt > to) return false;
        return true;
      });
    }
  }

  return out;
}

/** Agrupa en el orden en que aparece cada grupo. Sin `groupBy`, un único grupo `_all`. */
export function groupItems<T>(
  items: T[],
  groupBy: string | undefined,
  getGroup: (item: T) => { key: string; label: string },
): Array<{ key: string; label: string; items: T[] }> {
  if (!groupBy) return [{ key: "_all", label: "", items }];
  const groups = new Map<string, { key: string; label: string; items: T[] }>();
  for (const item of items) {
    const g = getGroup(item);
    if (!groups.has(g.key)) groups.set(g.key, { key: g.key, label: g.label, items: [] });
    groups.get(g.key)!.items.push(item);
  }
  return Array.from(groups.values());
}
