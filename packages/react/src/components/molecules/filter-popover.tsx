import { useState, type ComponentProps, type ReactNode } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { focusList, keyboardList } from "../../lib/keyboard-list";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

/** El menú de un filtro no se pega al borde de la ventana: deja el mismo margen que una página en el móvil. */
export const FILTER_MENU = { collisionPadding: 16 };

export interface FilterOption<V extends string | number = string> {
  id: V;
  label: string;
  count?: number;
  icon?: ReactNode;
  /** Punto de color delante del texto. */
  color?: string;
  /** La opción "Sin …": va en gris para no confundirla con un valor. */
  empty?: boolean;
}

export interface FilterOptionsProps<V extends string | number = string> {
  options: FilterOption<V>[];
  selected: V[];
  onChange: (selected: V[]) => void;
  /** Varias a la vez (casillas) o una sola (check a la derecha). Por defecto, varias. */
  multi?: boolean;
  /** Siempre hay algo elegido: no se puede desmarcar ni limpiar. */
  required?: boolean;
  /** Título del bloque. */
  heading?: string;
  /** Tras elegir en una lista de una sola opción (para cerrar). */
  onPicked?: () => void;
}

/** Las opciones de un filtro, dentro de un `Command`. */
export function FilterOptions<V extends string | number = string>({
  options,
  selected,
  onChange,
  multi = true,
  required = false,
  heading,
  onPicked,
}: FilterOptionsProps<V>) {
  const pick = (id: V) => {
    const on = selected.includes(id);
    if (multi) onChange(on ? selected.filter((s) => s !== id) : [...selected, id]);
    else {
      if (!on) onChange([id]);
      else if (!required) onChange([]);
      onPicked?.();
    }
  };

  return (
    <CommandGroup heading={heading}>
      {options.map((o) => {
        const on = selected.includes(o.id);
        return (
          <CommandItem
            key={String(o.id)}
            value={[heading, o.label, o.id].filter((part) => part !== undefined).join(" ")}
            aria-checked={on}
            data-checked={!multi && on}
            // El original deja hueco para su check: con casillas sobra.
            className={cn(multi && "[&>svg:last-child]:hidden")}
            onSelect={() => pick(o.id)}
          >
            {multi && <Checkbox checked={on} tabIndex={-1} aria-hidden className="pointer-events-none" />}
            {o.color && <span className="size-2 shrink-0 rounded-full" style={{ background: o.color }} aria-hidden />}
            {o.icon}
            <span className={cn("flex-1 truncate", o.empty && "text-muted-foreground")}>{o.label}</span>
            {o.count !== undefined && <span className="text-xs text-muted-foreground tabular-nums">{o.count}</span>}
          </CommandItem>
        );
      })}
    </CommandGroup>
  );
}

export interface FilterListProps<V extends string | number = string> extends FilterOptionsProps<V> {
  /** Qué se elige, para quien usa lector de pantalla. Por defecto, `heading`. */
  label?: string;
  /** Aclaración en gris encima de la lista. */
  hint?: ReactNode;
  clearLabel?: string;
  /** Buscador solo con MÁS de este número de opciones. Por defecto 7. */
  searchThreshold?: number;
  searchPlaceholder?: string;
  noResultsLabel?: string;
}

/** La lista de todos los filtros: `Command` con sus opciones, buscador si hace falta y limpiar al pie. */
export function FilterList<V extends string | number = string>({
  label,
  hint,
  clearLabel = "Limpiar selección",
  searchThreshold = 7,
  searchPlaceholder = "Buscar…",
  noResultsLabel = "Sin resultados",
  ...group
}: FilterListProps<V>) {
  const { options, selected, onChange, multi = true, required = false, heading } = group;
  const searchable = options.length > searchThreshold;
  return (
    <Command>
      {searchable && <CommandInput placeholder={searchPlaceholder} />}
      {hint && <p className="px-3 pt-2 text-xs text-muted-foreground">{hint}</p>}
      <CommandList label={label ?? heading} {...(!searchable && keyboardList)}>
        <CommandEmpty>{noResultsLabel}</CommandEmpty>
        <FilterOptions {...group} />
      </CommandList>
      {multi && !required && selected.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-1 w-full text-muted-foreground"
          // `Command` se queda con Intro para marcar la opción en la que se está.
          onKeyDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            onChange([]);
            // El botón se va con lo elegido: que no se lleve el foco.
            focusList(e.currentTarget.closest("[data-slot=command]"));
          }}
        >
          {clearLabel}
        </Button>
      )}
    </Command>
  );
}

export interface FilterTriggerProps extends Omit<ComponentProps<typeof Button>, "value"> {
  icon?: ReactNode;
  label: ReactNode;
  /** Cuántos valores hay elegidos. Con número (0 incluido) su hueco existe siempre: el botón no se mueve al marcar. */
  count?: number;
  /** Lo elegido, en lugar del número: «Tarifa: Abonado». */
  value?: ReactNode;
  /** Está filtrando: el botón se queda en gris. Por defecto, si hay algo elegido. */
  active?: boolean;
}

/** El botón de todos los filtros. */
export function FilterTrigger({ icon, label, count, value, active = !!count || !!value, className, ...props }: FilterTriggerProps) {
  return (
    <Button
      variant="outline"
      data-active={active || undefined}
      className={cn("max-w-80 font-normal data-active:border-foreground/20 data-active:bg-muted", className)}
      {...props}
    >
      {icon}
      {value ? (
        <span className="truncate">
          <span className="text-muted-foreground">{label}:</span> {value}
        </span>
      ) : (
        <>
          {label}
          {count !== undefined && (
            <Badge variant="secondary" aria-hidden={count === 0} className={cn("min-w-5 bg-background px-1.5 tabular-nums", count === 0 && "invisible")}>
              {count}
            </Badge>
          )}
        </>
      )}
      <CaretDown className="text-muted-foreground" />
    </Button>
  );
}

export interface FilterPopoverProps<V extends string | number = string> extends Omit<FilterListProps<V>, "heading" | "onPicked"> {
  label: string;
  icon?: ReactNode;
  /** Enseñar en el botón lo elegido («Tarifa: Abonado») en lugar del número. Por defecto, solo con `required`. */
  showValue?: boolean;
  /** Con más de dos elegidas, el botón nombra dos: «Serrano, Santander y 2 más». */
  summaryMore?: (names: string, count: number) => string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "center" | "end";
  disabled?: boolean;
  className?: string;
}

/**
 * Un filtro suelto: el mismo botón y la misma lista que usa `FilterBar`. Para varios filtros a la vez, con búsqueda y
 * píldoras de lo elegido, `FilterBar`.
 */
export function FilterPopover<V extends string | number = string>({
  label,
  icon,
  showValue,
  summaryMore = (names, count) => `${names} y ${count} más`,
  open: openProp,
  onOpenChange,
  align = "start",
  disabled,
  className,
  ...list
}: FilterPopoverProps<V>) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = onOpenChange ?? setOpenState;
  const { options, selected, required } = list;
  const names = options.filter((o) => selected.includes(o.id)).map((o) => o.label);
  const summary = names.length > 2 ? summaryMore(names.slice(0, 2).join(", "), names.length - 2) : names.join(", ");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FilterTrigger
          icon={icon}
          label={label}
          count={showValue ? undefined : selected.length}
          value={((showValue ?? required) && summary) || undefined}
          active={!required && selected.length > 0}
          disabled={disabled}
          className={className}
        />
      </PopoverTrigger>
      <PopoverContent {...FILTER_MENU} aria-label={label} className="p-0" align={align}>
        <FilterList {...list} label={label} onPicked={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}
