import { useState } from "react";
import { startOfDay } from "date-fns";
import { es, ca, enUS, type Locale } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Calendar } from "../ui/calendar";
import { Command, CommandGroup, CommandItem, CommandList } from "../ui/command";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export interface DateOperatorLabels {
  between: string;
  on: string;
  before: string;
  after: string;
}
type Operator = keyof DateOperatorLabels;

export const defaultDateOperatorLabels: DateOperatorLabels = { between: "Está entre", on: "Es", before: "Antes de", after: "Después de" };

const LOCALES: Record<string, Locale> = { es, ca, en: enUS };
/** Calendario en el idioma del navegador. */
const browserLocale = () => LOCALES[(typeof navigator !== "undefined" ? navigator.language : "es").slice(0, 2)] ?? enUS;

/** Un rango abierto por un lado: «antes de» no trae `from` y «después de» no trae `to`. */
export type OpenDateRange = { from?: Date; to?: Date };

export interface DateRangePanelProps {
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
  presets, selected, onPreset, customId, range, onRange, minDate, operatorLabels = defaultDateOperatorLabels,
}: DateRangePanelProps) {
  const [operator, setOperator] = useState<Operator>(() =>
    range.from && range.to && +startOfDay(range.from) === +startOfDay(range.to) ? "on" : range.from && !range.to ? "after" : !range.from && range.to ? "before" : "between",
  );
  const calendar = {
    numberOfMonths: 1,
    locale: browserLocale(),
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
        <CommandList>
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
            <SelectTrigger size="sm" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(operatorLabels) as Operator[]).map((o) => (
                <SelectItem key={o} value={o}>{operatorLabels[o]}</SelectItem>
              ))}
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
  "max-h-(--radix-popover-content-available-height) w-auto max-w-(--radix-popover-content-available-width) gap-0 overflow-y-auto p-0";
