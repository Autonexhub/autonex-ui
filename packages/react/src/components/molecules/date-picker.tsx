import { useState } from "react";
import { X } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { formatDate } from "../../lib/format";
import { getLocale } from "../../lib/locale";
import { PickerTrigger, inlinePickerClass } from "./picker-trigger";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

export interface DatePickerProps {
  /** "YYYY-MM-DD" en hora local. */
  value: string | null | undefined;
  onChange: (v: string | null) => void;
  placeholder?: string;
  className?: string;
  clearable?: boolean;
  clearLabel?: string;
  align?: "start" | "center" | "end";
  /** `inline` (por defecto): dentro de una ficha o una fila. `field`: campo de formulario, igual que un `Select`. */
  size?: "inline" | "field";
  /** Límites en "YYYY-MM-DD": los días fuera del rango no se pueden elegir. */
  min?: string;
  max?: string;
  id?: string;
}

const toDate = (v?: string | null) => (v ? new Date(`${v}T00:00:00`) : undefined);
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Elegir un día: `Popover` con `Calendar`, siempre en lugar de un `<input type="date">`. */
export function DatePicker({
  value, onChange, placeholder = "Elegir fecha", className, clearable = false, clearLabel = "Quitar fecha", align = "start", size = "inline", min, max, id,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const date = toDate(value);
  const from = toDate(min);
  const to = toDate(max);
  const text = !date
    ? placeholder
    : size === "field"
      ? formatDate(date)
      : new Intl.DateTimeFormat(getLocale(), { day: "numeric", month: "short", year: "numeric" }).format(date);
  const clear = clearable && date && (
    <span
      role="button"
      aria-label={clearLabel}
      className="-mr-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onChange(null);
      }}
    >
      <X className="size-3.5" />
    </span>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {size === "field" ? (
          <PickerTrigger id={id} placeholder={!date} end={clear || undefined} className={cn("w-full tabular-nums", className)}>
            {text}
          </PickerTrigger>
        ) : (
          <button id={id} type="button" className={cn(inlinePickerClass, !date && "text-muted-foreground", className)}>
            <span className="truncate">{text}</span>
            {clear}
          </button>
        )}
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
          defaultMonth={date}
          disabled={[...(from ? [{ before: from }] : []), ...(to ? [{ after: to }] : [])]}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}
