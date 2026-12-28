import { useState, type ComponentProps, type ReactNode } from "react";
import { X } from "@phosphor-icons/react";
import { addDays, addMonths, addWeeks, endOfMonth, startOfDay, startOfMonth, startOfWeek } from "date-fns";
import { useIsMobile } from "../../hooks/use-mobile";
import { cn } from "../../lib/utils";
import { formatDate, formatDateRange } from "../../lib/format";
import { calendarLocale, getLocale } from "../../lib/locale";
import { PickerTrigger, inlinePickerClass } from "./picker-trigger";
import { Button } from "../ui/button";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

interface DateFieldProps {
  placeholder?: string;
  className?: string;
  clearable?: boolean;
  align?: "start" | "center" | "end";
  /** `inline` (por defecto): dentro de una ficha o una fila. `field`: campo de formulario, igual que un `Select`. */
  size?: "inline" | "field";
  /** Límites en "YYYY-MM-DD": los días fuera del rango no se pueden elegir. */
  min?: string;
  max?: string;
  id?: string;
  disabled?: boolean;
  /** Qué fecha es, para un lector de pantalla. En un formulario ya lo dice su `FieldLabel`. */
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

const toDate = (v?: string | null) => (v ? new Date(`${v}T00:00:00`) : undefined);
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Los límites del calendario, que se abre por lo elegido o, si aún no se puede elegir hoy, por el primer día que sí. */
const calendarProps = (chosen: Date | undefined, min?: string, max?: string) => {
  const [first, last] = [toDate(min), toDate(max)];
  return {
    defaultMonth: chosen ?? (first && first > new Date() ? first : undefined),
    disabled: [...(first ? [{ before: first }] : []), ...(last ? [{ after: last }] : [])],
    autoFocus: true,
  };
};

/** Lo que se pulsa: en un formulario, un campo; en una ficha, el texto. Quitar la fecha es otro botón, encima de él. */
function DateTrigger({
  size, empty, placeholder, onClear, clearLabel, className, children, ...props
}: ComponentProps<"button"> & {
  size: "inline" | "field"; empty: boolean; placeholder: string; onClear?: () => void; clearLabel: string; children: ReactNode;
}) {
  const field = size === "field";
  const clearable = !!onClear && !empty;
  const room = clearable && <span className="-mr-1 size-6 shrink-0" />;
  // Un lector de pantalla lee qué fecha es y después la elegida, como en un `Select`. Con `id`, el nombre lo da su etiqueta.
  const combobox = { role: "combobox", "aria-label": props.id ? undefined : placeholder, ...props };
  const place = onClear ? undefined : className;
  const trigger = field ? (
    <PickerTrigger placeholder={empty} end={room || undefined} className={cn("w-full tabular-nums", place)} {...combobox}>
      {children}
    </PickerTrigger>
  ) : (
    <button
      type="button"
      className={cn(inlinePickerClass, "group-hover/date:bg-muted", empty && "text-muted-foreground", onClear && "mx-0 max-w-full", place)}
      {...combobox}
    >
      <span className="truncate">{children}</span>
      {room}
    </button>
  );
  if (!onClear) return trigger;
  return (
    <span className={cn("group/date relative inline-flex", field ? "w-full" : "-mx-2 max-w-[calc(100%+1rem)]", className)}>
      {trigger}
      {clearable && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={clearLabel}
          disabled={props.disabled}
          className={cn("absolute top-1/2 -translate-y-1/2 text-muted-foreground", field ? "right-2" : "right-1")}
          onClick={(e) => {
            e.stopPropagation();
            // El aspa se va con la fecha: que no se lleve el foco.
            (e.currentTarget.previousElementSibling as HTMLElement).focus();
            onClear();
          }}
        >
          <X />
        </Button>
      )}
    </span>
  );
}

export interface DatePickerProps extends DateFieldProps {
  /** "YYYY-MM-DD" en hora local. */
  value: string | null | undefined;
  onChange: (v: string | null) => void;
  clearLabel?: string;
}

/** Elegir un día: `Popover` con `Calendar`, siempre en lugar de un `<input type="date">`. */
export function DatePicker({
  value, onChange, placeholder = "Elegir fecha", clearable = false, clearLabel = "Quitar fecha", align = "start", size = "inline", min, max, ...trigger
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const date = toDate(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <DateTrigger size={size} empty={!date} placeholder={placeholder} onClear={clearable ? () => onChange(null) : undefined} clearLabel={clearLabel} {...trigger}>
          {!date
            ? placeholder
            : size === "field"
              ? formatDate(date)
              : new Intl.DateTimeFormat(getLocale(), { day: "numeric", month: "short", year: "numeric" }).format(date)}
        </DateTrigger>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align={align}>
        <Calendar
          mode="single"
          selected={date}
          onSelect={(d) => {
            if (!d) return;
            onChange(toIso(d));
            setOpen(false);
          }}
          {...calendarProps(date, min, max)}
        />
      </PopoverContent>
    </Popover>
  );
}

/** Los dos días, incluidos, en "YYYY-MM-DD" y hora local. */
export interface DateRangeValue {
  from: string;
  to: string;
}

export interface DateRangePickerLabels {
  placeholder: string;
  clear: string;
  today: string;
  tomorrow: string;
  restOfWeek: string;
  nextWeek: string;
  nextMonth: string;
  /** Con el primer día ya elegido. */
  pickLast: string;
  onlyThisDay: string;
}

export const DEFAULT_DATE_RANGE_PICKER_LABELS: DateRangePickerLabels = {
  placeholder: "Elegir fechas",
  clear: "Quitar fechas",
  today: "Hoy",
  tomorrow: "Mañana",
  restOfWeek: "Resto de la semana",
  nextWeek: "Próxima semana",
  nextMonth: "Próximo mes",
  pickLast: "Elige el último día",
  onlyThisDay: "Solo este día",
};

/** Aquí se planea, así que miran hacia delante. La semana empieza el mismo día que en el calendario. */
const shortcuts = () => {
  const today = startOfDay(new Date());
  const nextWeek = addWeeks(startOfWeek(today, { locale: calendarLocale() }), 1);
  const nextMonth = addMonths(startOfMonth(today), 1);
  return [
    { name: "today", from: today, to: today },
    { name: "tomorrow", from: addDays(today, 1), to: addDays(today, 1) },
    { name: "restOfWeek", from: today, to: addDays(nextWeek, -1) },
    { name: "nextWeek", from: nextWeek, to: addDays(nextWeek, 6) },
    { name: "nextMonth", from: nextMonth, to: startOfDay(endOfMonth(nextMonth)) },
  ] as const;
};

export interface DateRangePickerProps extends DateFieldProps {
  value: DateRangeValue | null | undefined;
  onChange: (v: DateRangeValue | null) => void;
  labels?: Partial<DateRangePickerLabels>;
}

/**
 * Elegir de qué día a qué día en un formulario: unas vacaciones, la vigencia de una plantilla. Para filtrar lo que ya ha
 * pasado, `DateRangeFilter`.
 */
export function DateRangePicker({
  value, onChange, labels, placeholder, clearable = false, align = "start", size = "inline", min, max, ...trigger
}: DateRangePickerProps) {
  const l = { ...DEFAULT_DATE_RANGE_PICKER_LABELS, ...labels };
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  /** El primer día pulsado, mientras falta el último. */
  const [first, setFirst] = useState<Date | null>(null);
  const from = toDate(value?.from);
  const to = toDate(value?.to) ?? from;

  const pick = (a: Date, b: Date) => onChange(a <= b ? { from: toIso(a), to: toIso(b) } : { from: toIso(b), to: toIso(a) });

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        if (o) setFirst(null);
        setOpen(o);
      }}
    >
      <PopoverTrigger asChild>
        <DateTrigger size={size} empty={!from} placeholder={placeholder ?? l.placeholder} onClear={clearable ? () => onChange(null) : undefined} clearLabel={l.clear} {...trigger}>
          {from ? formatDateRange(from, to) : (placeholder ?? l.placeholder)}
        </DateTrigger>
      </PopoverTrigger>
      <PopoverContent
        className="relative max-h-(--radix-popover-content-available-height) w-auto min-w-(--radix-popover-trigger-width) gap-0 overflow-y-auto p-0"
        align={align}
      >
        <Calendar
          mode="range"
          className="mx-auto"
          numberOfMonths={isMobile ? 1 : 2}
          // Con dos meses a la vista, los días del de al lado saldrían dos veces.
          showOutsideDays={isMobile}
          fixedWeeks
          selected={from && { from, to }}
          onSelect={(_, day) => {
            pick(first ?? day, day);
            if (first) setOpen(false);
            else setFirst(day);
          }}
          {...calendarProps(from, min, max)}
        />
        {/* Los dos pies ocupan el mismo sitio: entre el primer día y el último, el calendario no se mueve. */}
        <div className="grid w-0 min-w-full border-t p-3 *:col-start-1 *:row-start-1">
          <div className={cn("flex flex-wrap gap-2", first && "invisible")}>
            {shortcuts().map(({ name, ...days }) => {
              const start = min && toIso(days.from) < min ? toDate(min)! : days.from;
              const end = max && toIso(days.to) > max ? toDate(max)! : days.to;
              return (
                <Button
                  key={name}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 basis-1/5"
                  disabled={start > end}
                  onClick={() => {
                    pick(start, end);
                    setOpen(false);
                  }}
                >
                  {l[name]}
                </Button>
              );
            })}
          </div>
          <div className={cn("flex items-center justify-between gap-2", !first && "invisible")}>
            <p role="status" className="text-muted-foreground">
              {first && l.pickLast}
            </p>
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
              {l.onlyThisDay}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
