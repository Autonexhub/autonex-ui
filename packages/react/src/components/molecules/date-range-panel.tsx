import { useState } from "react";
import { endOfMonth, endOfYear, startOfDay, startOfMonth, startOfYear, subDays, subMonths } from "date-fns";
import type { DateRange } from "react-day-picker";
import { keyboardList } from "../../lib/keyboard-list";
import { Calendar } from "../ui/calendar";
import { Command, CommandGroup, CommandItem, CommandList } from "../ui/command";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export interface DateOperatorLabels {
  between: string;
  on: string;
  before: string;
  after: string;
}
type Operator = keyof DateOperatorLabels;

export const defaultDateOperatorLabels: DateOperatorLabels = { between: "Está entre", on: "Es", before: "Antes de", after: "Después de" };

/** Los periodos rápidos de todos los filtros de fecha, en el orden en que salen. */
export const DATE_PRESETS = ["today", "yesterday", "last_7d", "last_30d", "this_month", "last_month", "last_12m", "this_year"] as const;
export type DatePreset = (typeof DATE_PRESETS)[number];

export const defaultDatePresetLabels: Record<DatePreset, string> = {
  today: "Hoy",
  yesterday: "Ayer",
  last_7d: "Últimos 7 días",
  last_30d: "Últimos 30 días",
  this_month: "Este mes",
  last_month: "Mes pasado",
  last_12m: "Últimos 12 meses",
  this_year: "Este año",
};

/** Los días de un periodo, los dos incluidos. «Este mes» y «Este año» van enteros, con lo que queda por llegar. */
export function datePresetRange(preset: DatePreset, now: Date): { from: Date; to: Date } {
  const today = startOfDay(now);
  const lastMonth = subMonths(today, 1);
  return {
    today: { from: today, to: today },
    yesterday: { from: subDays(today, 1), to: subDays(today, 1) },
    last_7d: { from: subDays(today, 6), to: today },
    last_30d: { from: subDays(today, 29), to: today },
    this_month: { from: startOfMonth(today), to: startOfDay(endOfMonth(today)) },
    last_month: { from: startOfMonth(lastMonth), to: startOfDay(endOfMonth(lastMonth)) },
    last_12m: { from: subMonths(today, 12), to: today },
    this_year: { from: startOfYear(today), to: startOfDay(endOfYear(today)) },
  }[preset];
}

/** Un rango abierto por un lado: «antes de» no trae `from` y «después de» no trae `to`. */
export type OpenDateRange = { from?: Date; to?: Date };

export interface DateRangePanelProps {
  /** Qué se elige, para quien usa lector de pantalla. */
  label: string;
  presets: { id: string; label: string }[];
  /** Rango rápido elegido; `customId` = rango a medida. */
  selected: string | null;
  onPreset: (id: string) => void;
  customId: string;
  range: OpenDateRange;
  onRange: (range: OpenDateRange | undefined) => void;
  /** No se puede elegir antes de este día. */
  minDate?: Date;
  operatorLabels?: DateOperatorLabels;
}

/** Lo que se abre en los dos filtros de fecha: rangos rápidos y, a medida, `Calendar` con su operador. */
export function DateRangePanel({
  label, presets, selected, onPreset, customId, range, onRange, minDate, operatorLabels = defaultDateOperatorLabels,
}: DateRangePanelProps) {
  const [operator, setOperator] = useState<Operator>(() =>
    range.from && range.to && +startOfDay(range.from) === +startOfDay(range.to) ? "on" : range.from && !range.to ? "after" : !range.from && range.to ? "before" : "between",
  );
  const calendar = {
    numberOfMonths: 1,
    disabled: minDate && { before: minDate },
    startMonth: minDate,
    defaultMonth: range.to ?? range.from,
    className: "mx-auto",
  };

  const pickDay = (day: Date | undefined) => {
    if (!day) return;
    const d = startOfDay(day);
    onRange(operator === "on" ? { from: d, to: d } : operator === "before" ? { to: d } : { from: d });
  };

  return (
    <div className="flex max-sm:flex-col">
      <Command className="w-56 max-sm:w-full">
        <CommandList label={label} {...keyboardList}>
          <CommandGroup>
            {presets.map((p) => (
              <CommandItem key={p.id} value={`${p.label} ${p.id}`} aria-checked={selected === p.id} data-checked={selected === p.id} onSelect={() => onPreset(p.id)}>
                {p.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
      {selected === customId && (
        <div className="flex flex-col gap-2 border-l p-3 max-sm:border-t max-sm:border-l-0">
          <Select value={operator} onValueChange={(v) => setOperator(v as Operator)}>
            <SelectTrigger size="sm" className="w-full" aria-label={label}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {(Object.keys(operatorLabels) as Operator[]).map((o) => (
                  <SelectItem key={o} value={o}>{operatorLabels[o]}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {operator === "between" ? (
            <Calendar {...calendar} mode="range" selected={range.from ? (range as DateRange) : undefined} onSelect={onRange} />
          ) : (
            <Calendar {...calendar} mode="single" selected={operator === "after" ? range.from : (range.to ?? range.from)} onSelect={pickDay} />
          )}
        </div>
      )}
    </div>
  );
}

/** El popover de los dos: tan ancho como pida el panel y sin salirse de la pantalla. */
export const dateRangePopoverClass =
  "relative max-h-(--radix-popover-content-available-height) w-auto max-w-(--radix-popover-content-available-width) gap-0 overflow-y-auto p-0";
