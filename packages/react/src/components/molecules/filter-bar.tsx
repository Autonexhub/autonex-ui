import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { CaretLeft, CaretRight, MagnifyingGlass, PlusIcon } from "@phosphor-icons/react";
import { DEFAULT_CONDITION_LABELS, describeCondition, matchesConditions, type Condition, type ConditionField, type ConditionLabels } from "../../lib/conditions";
import { foldText } from "../../lib/fold";
import { formatDateRange } from "../../lib/format";
import { focusList, keyboardList } from "../../lib/keyboard-list";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "../ui/command";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { ActiveFilters, type ActiveFilter } from "./active-filters";
import { ConditionPopover } from "./condition-filter";
import {
  DATE_PRESETS,
  DateRangePanel,
  datePresetRange,
  dateRangePopoverClass,
  defaultDateOperatorLabels,
  defaultDatePresetLabels,
  type DateOperatorLabels,
  type DatePreset,
} from "./date-range-panel";
import { FILTER_MENU, FilterList, FilterOptions, FilterTrigger, type FilterOption, type FilterOptionsProps } from "./filter-popover";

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
   * siempre en la fila (nunca en "Más filtros"), sin píldora y NO cuenta como filtro activo. Pensado para un campo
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

export type FilterDatePreset = "all" | DatePreset | "custom";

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
  /** Lo que se ha pedido con «Añadir filtro» (ver `conditionFields`). Hay que cumplirlas todas. */
  conditions?: Condition[];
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
  /** El botón que junta agrupar y orden. */
  view: string;
  group: string;
  sort: string;
  date: string;
  field: string;
  clearAll: string;
  remove: string;
  edit: string;
  datePresets: Record<FilterDatePreset, string>;
  /** Rango a medida: «Está entre», «Es», «Antes de» y «Después de». */
  dateOperators: DateOperatorLabels;
  /** «Añadir filtro» y su ventana. */
  conditions: ConditionLabels;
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
  view: "Vista",
  group: "Agrupar",
  sort: "Orden",
  date: "Fecha",
  field: "Campo",
  clearAll: "Limpiar todo",
  remove: "Quitar",
  edit: "Cambiar",
  datePresets: {
    all: "Todo el tiempo",
    ...defaultDatePresetLabels,
    custom: "Personalizado",
  },
  dateOperators: defaultDateOperatorLabels,
  conditions: DEFAULT_CONDITION_LABELS,
};

export interface FilterBarProps<S extends FilterBarState = FilterBarState> {
  fields: FilterField[];
  sorts?: SortOption[];
  groupBys?: GroupByOption[];
  dateFields?: Array<{ value: string; label: string }>;
  value: S;
  onChange: (value: S) => void;
  /** Los datos por los que se filtra escribiendo una condición («Ciudad: contiene Madrid»). Con ellos sale «Añadir filtro» junto al buscador. */
  conditionFields?: ConditionField[];
  /** Controles pegados al buscador, antes de los filtros de datos. */
  leadingSlot?: ReactNode;
  /** Al final de la fila, tras «Vista»: el `ColumnManager` de la tabla, por ejemplo. */
  rightSlot?: ReactNode;
  /** Píldoras de filtros propios de la app (ver `FilterBarExtraChip`). */
  extraChips?: FilterBarExtraChip<S>[];
  /** Filtros a la vista (contando la fecha); los demás van en "Más filtros", salvo que solo sobre uno. Por defecto 1. */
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

const DATE_KEY = "__date__";
const MORE_KEY = "__more__";
const QUERY_CHIP = "query";
const DATE_CHIP = "date";
const NEW_CONDITION = "condition:new";
const CONDITION_PREFIX = "condition:";
const EXTRA_PREFIX = "x:";

/* ─────────────────────────────── FilterBar ─────────────────────────────── */

/**
 * Barra de filtros de una lista: buscador, el filtro que más se usa, "Más filtros" con los demás y "Vista" (agrupar
 * y orden).
 *
 * - Lo filtrado sale debajo como píldoras (`ActiveFilters`) con su aspa y "Limpiar todo".
 * - Pulsar una píldora reabre ese filtro para cambiarlo (como Linear), aunque viva en "Más filtros".
 * - Los botones NO se mueven al marcar: el texto no cambia, solo aparece un número en un hueco reservado; el orden
 *   de los campos es fijo.
 * - Todos los menús son la lista de `FilterPopover`; el buscador sale solo con más de 7 opciones.
 *
 * Controlado: `value` + `onChange`. El hueco de debajo lo pone la página. Los textos llegan por `labels` (el paquete no depende de i18n).
 */
export function FilterBar<S extends FilterBarState = FilterBarState>({
  fields,
  sorts,
  groupBys,
  dateFields,
  conditionFields,
  value,
  onChange,
  leadingSlot,
  rightSlot,
  extraChips,
  inlineLimit = 1,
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
    conditions: { ...defaultFilterBarLabels.conditions, ...labelsProp?.conditions },
  };
  // Píldora pulsada → se abre el desplegable de ese campo (en la barra o dentro de "Más filtros").
  const [openKey, setOpenKey] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const setField = (key: string, next: FilterValue[]) => onChange({ ...value, values: { ...value.values, [key]: next } });

  const conditions = value.conditions ?? [];
  const setConditions = (next: Condition[]) => onChange({ ...value, conditions: next });

  const clearAll = () => {
    let next: S = { ...value, values: {}, query: undefined, dateRange: { preset: "all" }, ...(value.conditions && { conditions: [] }) };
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
  conditions.forEach((c, i) => chips.push({ id: CONDITION_PREFIX + i, label: describeCondition(c, conditionFields ?? [], labels.conditions) }));
  for (const c of extraChips ?? []) chips.push({ id: EXTRA_PREFIX + c.id, label: c.label });

  const removeChip = (id: string) => {
    if (id === QUERY_CHIP) return onChange({ ...value, query: undefined });
    if (id === DATE_CHIP) return onChange({ ...value, dateRange: { preset: "all" } });
    if (id.startsWith(CONDITION_PREFIX)) return setConditions(conditions.filter((_, i) => id !== CONDITION_PREFIX + i));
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
    if (id.startsWith(CONDITION_PREFIX)) { setOpenKey(id); return; }
    setOpenKey(id.slice(0, id.indexOf(":")));
  };

  const fieldFilter = (f: FilterField): BarFilter => {
    const chosen = value.values[f.key] ?? [];
    const pinned = f.defaultValue !== undefined;
    const selected = pinned && chosen.length === 0 ? [f.defaultValue as FilterValue] : chosen;
    const options: FilterOption<FilterValue>[] = [
      ...(!pinned && f.nullable !== false ? [{ id: FILTER_NULL, label: labels.withoutField(f.label), empty: true }] : []),
      ...f.options.map((o) => ({ id: o.value, label: o.label, icon: o.icon, color: o.color })),
    ];
    return {
      key: f.key,
      label: f.label,
      icon: f.icon,
      count: pinned ? undefined : chosen.length,
      value: pinned ? options.find((o) => selected.includes(o.id))?.label : undefined,
      active: chosen.length > 0 && !pinned,
      className: "p-0",
      panel: (
        <FilterList
          key={f.key}
          label={f.label}
          options={options}
          selected={selected}
          onChange={(next) => setField(f.key, next)}
          multi={f.multi}
          required={pinned}
          clearLabel={labels.clearSelection}
          searchPlaceholder={labels.searchField(f.label)}
          noResultsLabel={labels.noResults}
          searchThreshold={searchThreshold}
          onPicked={() => setOpenKey(null)}
        />
      ),
    };
  };

  const dateFilter = (options: Array<{ value: string; label: string }>): BarFilter => {
    const range = value.dateRange ?? { preset: "all" };
    const field = value.dateField ?? options[0].value;
    const active = !!range.preset && range.preset !== "all";
    return {
      key: DATE_KEY,
      label: active ? (options.find((d) => d.value === field)?.label ?? labels.date) : labels.date,
      value: active ? dateChipLabel(range, labels) : undefined,
      active,
      className: dateRangePopoverClass,
      panel: (
        <DatePanel
          dateFields={options}
          field={field}
          range={range}
          active={active}
          onChange={(dateField, dateRange) => onChange({ ...value, dateField, dateRange })}
          onDone={() => setOpenKey(null)}
          labels={labels}
        />
      ),
    };
  };

  // Orden FIJO: un filtro con algo elegido no se adelanta ni sale de "Más filtros" (si no, la barra salta a cada
  // clic). Los fijos (`defaultValue`) van siempre en la fila.
  const loose = [
    ...fields.filter((f) => f.defaultValue === undefined).map(fieldFilter),
    ...(dateFields?.length ? [dateFilter(dateFields)] : []),
  ];
  const shown = loose.length <= inlineLimit + 1 ? loose.length : inlineLimit;
  const inRow = [...loose.slice(0, shown), ...fields.filter((f) => f.defaultValue !== undefined).map(fieldFilter)];
  const inMore = loose.slice(shown);

  // «Añadir filtro» abre también la condición de la píldora pulsada, para cambiarla.
  const editing = conditions.findIndex((_, i) => openKey === CONDITION_PREFIX + i);

  const view: ViewSection[] = [];
  if (groupBys?.length) {
    view.push({ heading: labels.group, options: groupBys.map(toOption), selected: value.groupBy ? [value.groupBy] : [], onChange: ([groupBy]) => onChange({ ...value, groupBy }), multi: false });
  }
  if (sorts?.length) {
    view.push({ heading: labels.sort, options: sorts.map(toOption), selected: value.sort ? [value.sort] : [], onChange: ([sort]) => onChange({ ...value, sort }), multi: false, required: true });
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* UNA fila: buscador que crece, leadingSlot, filtros, "Más filtros" y, a la derecha, "Vista". Si no cabe,
          flex-wrap la parte en dos filas coherentes; nunca scroll horizontal. */}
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

        {!!conditionFields?.length && (
          <ConditionPopover
            fields={conditionFields}
            condition={conditions[editing]}
            onSave={(next) => setConditions(editing < 0 ? [...conditions, next] : conditions.map((c, i) => (i === editing ? next : c)))}
            labels={labels.conditions}
            open={editing >= 0 || openKey === NEW_CONDITION}
            onOpenChange={(o) => setOpenKey(o ? NEW_CONDITION : null)}
          >
            <Button variant="outline" disabled={disabled}><PlusIcon data-icon="inline-start" />{labels.conditions.add}</Button>
          </ConditionPopover>
        )}

        {leadingSlot}

        {inRow.map(({ key, className: panelClass, panel, ...trigger }) => (
          <Popover key={key} open={openKey === key} onOpenChange={(o) => setOpenKey(o ? key : null)}>
            <PopoverTrigger asChild>
              <FilterTrigger {...trigger} disabled={disabled} />
            </PopoverTrigger>
            <PopoverContent {...FILTER_MENU} className={panelClass} align="start">{panel}</PopoverContent>
          </Popover>
        ))}

        {inMore.length > 0 && <MoreFilters filters={inMore} openKey={openKey} onOpen={setOpenKey} labels={labels} disabled={disabled} />}

        {(view.length > 0 || rightSlot) && (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {view.length > 0 && <ViewMenu sections={view} labels={labels} searchThreshold={searchThreshold} disabled={disabled} />}
            {rightSlot}
          </div>
        )}
      </div>
      {chips.length > 0 && (
        <div className={cn(disabled && "pointer-events-none opacity-60")}>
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
    return formatDateRange(toDate(range.from), toDate(range.to));
  }
  return labels.datePresets[range.preset ?? "all"];
}

const toOption = (o: SortOption | GroupByOption): FilterOption => ({ id: o.value, label: o.label, icon: o.icon });

/* ─────────────────────────────── Piezas ─────────────────────────────── */

/** Un filtro de la barra: el mismo en la fila que dentro de "Más filtros". */
interface BarFilter {
  key: string;
  label: string;
  icon?: ReactNode;
  count?: number;
  value?: string;
  /** Está filtrando. */
  active: boolean;
  /** Clases de su desplegable. */
  className: string;
  panel: ReactNode;
}

function MoreFilters({ filters, openKey, onOpen, labels, disabled }: {
  filters: BarFilter[];
  openKey: string | null;
  onOpen: (key: string | null) => void;
  labels: FilterBarLabels;
  disabled?: boolean;
}) {
  const current = filters.find((f) => f.key === openKey);
  const open = openKey === MORE_KEY || !!current;
  // Al entrar en un filtro, y al volver, la lista de antes se va con el foco: pasa a la nueva.
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) focusList(content.current);
  }, [open, openKey]);
  return (
    <Popover open={open} onOpenChange={(o) => onOpen(o ? MORE_KEY : null)}>
      <PopoverTrigger asChild>
        <FilterTrigger label={labels.moreFilters} count={filters.filter((f) => f.active).length} disabled={disabled} />
      </PopoverTrigger>
      <PopoverContent {...FILTER_MENU} ref={content} className={cn(current?.className ?? "p-0", "gap-0")} align="start">
        {current ? (
          <>
            <div className="flex items-center gap-1 px-2.5 pt-2.5">
              <Button variant="ghost" size="sm" onClick={() => onOpen(MORE_KEY)}>
                <CaretLeft data-icon="inline-start" />
                {labels.back}
              </Button>
              <span className="truncate text-sm font-medium">{current.label}</span>
            </div>
            {current.panel}
          </>
        ) : (
          <Command>
            <CommandList label={labels.moreFilters} {...keyboardList}>
              <CommandGroup>
                {filters.map((f) => (
                  <CommandItem key={f.key} value={`${f.label} ${f.key}`} className="[&>svg:last-child]:hidden" onSelect={() => onOpen(f.key)}>
                    {f.icon}
                    <span className="flex-1">{f.label}</span>
                    {f.value && <span className="truncate text-xs text-muted-foreground">{f.value}</span>}
                    {!!f.count && <Badge variant="secondary" className="min-w-5 px-1.5 tabular-nums">{f.count}</Badge>}
                    <CaretRight className="text-muted-foreground" />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        )}
      </PopoverContent>
    </Popover>
  );
}

type ViewSection = FilterOptionsProps & { heading: string };

/** Agrupar y orden en un solo botón; si la pantalla solo tiene uno de los dos, el botón es el suyo. */
function ViewMenu({ sections, labels, searchThreshold, disabled }: {
  sections: ViewSection[];
  labels: FilterBarLabels;
  searchThreshold: number;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const only = sections.length === 1 ? sections[0] : undefined;
  const searchable = sections.some((s) => s.options.length > searchThreshold);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FilterTrigger
          label={only?.heading ?? labels.view}
          value={only?.multi === false ? only.options.find((o) => only.selected.includes(o.id))?.label : undefined}
          active={false}
          disabled={disabled}
        />
      </PopoverTrigger>
      <PopoverContent {...FILTER_MENU} className="p-0" align="end">
        <Command>
          {searchable && <CommandInput placeholder={labels.search} />}
          <CommandList
            label={only?.heading ?? labels.view}
            className="max-h-[calc(var(--radix-popover-content-available-height)-1rem)]"
            {...(!searchable && keyboardList)}
          >
            <CommandEmpty>{labels.noResults}</CommandEmpty>
            {sections.map((section, i) => (
              <Fragment key={section.heading}>
                {i > 0 && <CommandSeparator />}
                <FilterOptions {...section} heading={only ? undefined : section.heading} onPicked={only && (() => setOpen(false))} />
              </Fragment>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function DatePanel({ dateFields, field, range, active, onChange, onDone, labels }: {
  dateFields: Array<{ value: string; label: string }>;
  field: string;
  range: FilterDateRange;
  active: boolean;
  onChange: (field: string, range: FilterDateRange) => void;
  onDone: () => void;
  labels: FilterBarLabels;
}) {
  return (
    <>
      {dateFields.length > 1 && (
        <div className="flex flex-col gap-2 border-b p-3">
          <p className="text-xs font-medium text-muted-foreground">{labels.field}</p>
          <Select value={field} onValueChange={(v) => onChange(v, range)}>
            <SelectTrigger size="sm" className="w-full" aria-label={labels.field}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {dateFields.map((d) => (
                  <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      )}
      <DateRangePanel
        label={labels.date}
        presets={(["all", ...DATE_PRESETS, "custom"] as const).map((id) => ({ id, label: labels.datePresets[id] }))}
        selected={range.preset ?? "all"}
        onPreset={(id) => {
          if (id === "custom") return onChange(field, { preset: "custom", from: range.from, to: range.to });
          onChange(field, { preset: id as FilterDatePreset });
          onDone();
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
    </>
  );
}

/* ─────────────────────────────── Helpers ─────────────────────────────── */

/** "YYYY-MM-DD" en hora local (no UTC: `toISOString` corre un día hacia atrás en zonas UTC+). */
const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const toDate = (iso?: string) => (iso ? new Date(`${iso}T00:00:00`) : undefined);

/** Convierte un `FilterDateRange` en fechas absolutas `{ from, to }` ("YYYY-MM-DD", ambos incluidos). */
export function resolveDateRange(r?: FilterDateRange, now: Date = new Date()): { from?: string; to?: string } {
  if (!r || !r.preset || r.preset === "all") return {};
  if (r.preset === "custom") return { from: r.from, to: r.to };
  const { from, to } = datePresetRange(r.preset, now);
  return { from: isoDay(from), to: isoDay(to) };
}

/**
 * Aplica en cliente el estado de la barra: valores por campo (`FILTER_NULL` casa con null / array vacío), condiciones,
 * búsqueda y rango de fechas. Orden y agrupación quedan para quien llama (ver `groupItems`).
 */
export function applyLocalFilters<T>(
  items: T[],
  state: FilterBarState,
  adapters: {
    getFieldValue: (item: T, key: string) => FilterValue | FilterValue[] | null | undefined;
    getDate?: (item: T, field: string) => string | null | undefined;
    search?: (item: T) => string;
    /** Los mismos de la barra, para aplicar sus condiciones. */
    conditionFields?: ConditionField[];
    /** El valor de un dato de una condición. Por defecto, `getFieldValue`. */
    getConditionValue?: (item: T, key: string) => unknown;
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

  if (state.conditions?.length) {
    const valueOf = adapters.getConditionValue ?? adapters.getFieldValue;
    out = out.filter((item) => matchesConditions(state.conditions!, adapters.conditionFields ?? [], (key) => valueOf(item, key)));
  }

  if (state.query && adapters.search) {
    const q = foldText(state.query);
    out = out.filter((item) => foldText(adapters.search!(item)).includes(q));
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
