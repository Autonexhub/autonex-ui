import { useMemo, useState } from "react";
import { CalendarBlank, CaretDown } from "@phosphor-icons/react";
import { endOfYear, isBefore, startOfDay, startOfMonth, startOfYear, subDays, subMonths, subYears } from "date-fns";
import type { DateRange } from "react-day-picker";
import { formatDateRange } from "../../lib/format";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { DateRangePanel, dateRangePopoverClass, defaultDateOperatorLabels, type DateOperatorLabels, type OpenDateRange } from "./date-range-panel";

export type DateRangePreset = Preset;
type Preset = {
  label: string;
  getValue: () => DateRange;
};

// Core presets shared everywhere (kept short on purpose). Any org-specific
// preset — e.g. "Ciclo de corte" — is injected via the `extraPresets` prop.
// Labels are localized at render time (see getCorePresets) since this file
// is module scope and has no access to the `t()` function here.
export interface DateRangeFilterLabels {
  presets: { currentMonth: string; last7Days: string; last30Days: string; last12Months: string; currentYear: string };
  operators: DateOperatorLabels;
  selectRange: string;
  custom: string;
}

export const defaultDateRangeFilterLabels: DateRangeFilterLabels = {
  presets: {
    currentMonth: "Mes actual",
    last7Days: "Últimos 7 días",
    last30Days: "Últimos 30 días",
    last12Months: "Últimos 12 meses",
    currentYear: "Año actual",
  },
  operators: defaultDateOperatorLabels,
  selectRange: "Seleccionar rango de fechas",
  custom: "Personalizado",
};

const getCorePresets = (l: DateRangeFilterLabels): Preset[] => [
  {
    label: l.presets.currentMonth,
    getValue: () => ({ from: startOfMonth(new Date()), to: new Date() }),
  },
  {
    label: l.presets.last7Days,
    getValue: () => ({ from: subDays(new Date(), 6), to: new Date() }),
  },
  {
    label: l.presets.last30Days,
    getValue: () => ({ from: subDays(new Date(), 29), to: new Date() }),
  },
  {
    label: l.presets.last12Months,
    getValue: () => ({ from: subMonths(new Date(), 12), to: new Date() }),
  },
  {
    label: l.presets.currentYear,
    getValue: () => ({ from: startOfYear(new Date()), to: endOfYear(new Date()) }),
  },
];

const CUSTOM = "__custom__";

const sameDay = (a?: Date, b?: Date) => !!a && !!b && +startOfDay(a) === +startOfDay(b);
const sameDays = (a: DateRange, b: DateRange) => sameDay(a.from, b.from) && sameDay(a.to, b.to ?? b.from);

export interface DateRangeFilterProps {
  date?: DateRange;
  onDateChange?: (date: DateRange | undefined) => void;
  /** Minimum selectable date — dates before this are disabled. */
  minDate?: Date | string | null;
  /** Org-specific presets prepended to the list (e.g. "Ciclo de corte"). */
  extraPresets?: Preset[];
  /** Textos (por defecto, español). La app los inyecta traducidos. */
  labels?: DateRangeFilterLabels;
}

export function DateRangeFilter({
  date: externalDate,
  onDateChange,
  minDate,
  extraPresets,
  labels = defaultDateRangeFilterLabels,
}: DateRangeFilterProps) {
  // Default for UNCONTROLLED usages (no `date`/`onDateChange`). Controlled
  // usages ignore this. Kept non-empty so those filters render a sensible range.
  const [internalDate, setInternalDate] = useState<DateRange | undefined>(() => ({
    from: startOfMonth(new Date()),
    to: new Date(),
  }));
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);

  const date = externalDate !== undefined ? externalDate : internalDate;
  const setDate = onDateChange || setInternalDate;

  const presets = useMemo(
    () => [...(extraPresets ?? []), ...getCorePresets(labels)],
    [extraPresets, labels]
  );

  const parsedMinDate = useMemo(() => {
    if (!minDate) return undefined;
    if (minDate instanceof Date) return startOfDay(minDate);
    return startOfDay(new Date(minDate));
  }, [minDate]);

  const clampStart = (range: DateRange): DateRange => {
    if (parsedMinDate && range.from && isBefore(range.from, parsedMinDate)) {
      return { ...range, from: parsedMinDate };
    }
    return range;
  };

  // Lo marcado sale de las fechas, no de la última pulsación: así acierta también si el rango lo pone la app.
  const matching = date?.from && presets.find((p) => sameDays(clampStart(p.getValue()), date));
  const selected = custom || (date?.from && !matching) ? CUSTOM : (matching?.label ?? null);

  const pickPreset = (id: string) => {
    setCustom(id === CUSTOM);
    if (id === CUSTOM) return;
    setDate(clampStart(presets.find((p) => p.label === id)!.getValue()));
    setOpen(false);
  };

  // Un rango abierto se cierra: «antes de» empieza hace tres años (o en `minDate`) y «después de» llega a hoy.
  const pickRange = (range: OpenDateRange | undefined) =>
    setDate(
      range && clampStart({ from: range.from ?? parsedMinDate ?? startOfDay(subYears(new Date(), 3)), to: range.to ?? startOfDay(new Date()) }),
    );

  const text = date?.from ? formatDateRange(date.from, date.to ?? date.from) : labels.selectRange;

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setCustom(false);
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" className="font-normal tabular-nums">
          <CalendarBlank />
          {text}
          <CaretDown className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className={dateRangePopoverClass} align="start">
        <DateRangePanel
          label={labels.selectRange}
          presets={[...presets.map((p) => ({ id: p.label, label: p.label })), { id: CUSTOM, label: labels.custom }]}
          selected={selected}
          onPreset={pickPreset}
          customId={CUSTOM}
          range={date ?? {}}
          onRange={pickRange}
          minDate={parsedMinDate}
          operatorLabels={labels.operators}
        />
      </PopoverContent>
    </Popover>
  );
}
