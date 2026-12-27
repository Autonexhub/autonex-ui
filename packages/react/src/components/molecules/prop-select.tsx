import { useMemo, useState, type ReactElement, type ReactNode } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "../ui/combobox";
import { PersonAvatar, type PersonAvatarPerson } from "./person-avatar";
import { PickerTrigger, inlinePickerClass } from "./picker-trigger";

export type PropOptionId = string | number;

export interface PropOption<Id extends PropOptionId = PropOptionId> {
  id: Id;
  label: string;
  /** Agrupa en el menú (p. ej. el departamento de la persona). */
  group?: string;
  /** Texto secundario a la derecha (p. ej. el rol). */
  hint?: ReactNode;
  /** Icono delante del texto. */
  icon?: ReactNode;
  /** Punto de color delante del texto (categorías, fases). */
  color?: string;
  /** Persona: el menú pinta su foto (o iniciales) delante del nombre. */
  person?: PersonAvatarPerson;
}

/** Acción al pie del menú ("Gestionar categorías", "Clasificar con IA"…). */
export interface PropSelectAction {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface PropSelectProps<Id extends PropOptionId = PropOptionId> {
  /** Valor actual (`null` = sin valor). */
  value: { id: Id; label: string } | null;
  options: PropOption<Id>[];
  /** Sin `onChange` (o con `disabled`) es solo lectura: se pinta el valor y no abre nada. */
  onChange?: (id: Id | null) => void;
  /** Texto del "sin valor" ("Sin responsable", "Sin categoría"). */
  emptyLabel: string;
  /** aria-label del disparador ("Cambiar responsable"). */
  ariaLabel: string;
  /** Cómo se pinta el valor en el disparador (por defecto, su texto). */
  renderValue?: ReactNode;
  /** `inline` (por defecto): dentro de una ficha o una fila. `field`: campo de formulario, igual que un `Select`. */
  size?: "inline" | "field";
  /** Disparador propio (un `TagChip`, un `Button`…). Tiene que pintar un botón y aceptar sus props. */
  trigger?: ReactElement<Record<string, unknown>>;
  /** Ofrecer "Sin …" en el menú. Por defecto, sí. */
  allowEmpty?: boolean;
  disabled?: boolean;
  /** Acciones al pie, tras una línea. */
  actions?: PropSelectAction[];
  align?: "start" | "center" | "end";
  /** Buscador solo con MÁS de este número de opciones (regla del sistema: 7). */
  searchThreshold?: number;
  searchPlaceholder?: string;
  /** Texto cuando el buscador no encuentra nada. */
  noResultsLabel?: string;
  /** Texto con la lista de opciones vacía. */
  noOptionsLabel?: string;
  className?: string;
}

/** Lo que recorre el menú: una opción o la de "sin valor". */
type Row<Id extends PropOptionId> = { id: Id | null } & Omit<PropOption<Id>, "id">;
type RowGroup<Id extends PropOptionId> = { value: string; items: Row<Id>[] };

/**
 * Elegir un valor de una lista desde un botón: Responsable, Centro, Categoría, prioridad, familia, organización…
 * Es el `Combobox` con el buscador dentro del menú, más grupos, "Sin …" y acciones al pie. El buscador sale solo con
 * más de 7 opciones; con menos no se ve, pero escribir filtra igual.
 */
export function PropSelect<Id extends PropOptionId = PropOptionId>({
  value,
  options,
  onChange,
  emptyLabel,
  ariaLabel,
  renderValue,
  size = "inline",
  trigger,
  allowEmpty = true,
  disabled,
  actions,
  align = "start",
  searchThreshold = 7,
  searchPlaceholder = "Buscar…",
  noResultsLabel = "Sin resultados",
  noOptionsLabel = "No hay opciones",
  className,
}: PropSelectProps<Id>) {
  const [open, setOpen] = useState(false);
  const groups = useMemo<RowGroup<Id>[]>(() => {
    const names = [...new Set(options.map((o) => o.group ?? ""))];
    const byGroup: RowGroup<Id>[] = names.map((g) => ({ value: g, items: options.filter((o) => (o.group ?? "") === g) }));
    return allowEmpty ? [{ value: "__empty__", items: [{ id: null, label: emptyLabel }] }, ...byGroup] : byGroup;
  }, [options, allowEmpty, emptyLabel]);

  const shown = renderValue ?? (value ? value.label : <span className="text-muted-foreground">{emptyLabel}</span>);
  const field = size === "field" && (
    <PickerTrigger placeholder={!value} disabled={disabled || !onChange} aria-label={ariaLabel} className={cn("w-full", className)}>
      {shown}
    </PickerTrigger>
  );
  if (!onChange || disabled) {
    if (field && !trigger) return field;
    return <span className={cn("inline-flex max-w-full items-center gap-2 truncate", disabled && "opacity-60", className)}>{shown}</span>;
  }

  return (
    <Combobox
      items={groups}
      open={open}
      onOpenChange={setOpen}
      value={(value ?? { id: null, label: emptyLabel }) as Row<Id>}
      onValueChange={(row) => row && onChange(row.id)}
      itemToStringLabel={(row: Row<Id>) => row.label}
      isItemEqualToValue={(a: Row<Id>, b: Row<Id>) => a.id === b.id}
      autoHighlight
    >
      <ComboboxPrimitive.Trigger
        data-slot="combobox-trigger"
        aria-label={ariaLabel}
        // Dentro de una fila pulsable, abrir el menú no pulsa la fila.
        onClick={(e) => e.stopPropagation()}
        render={
          trigger ||
          field || (
            <button type="button" className={cn(inlinePickerClass, className)}>
              {shown}
            </button>
          )
        }
      />
      <ComboboxContent align={align} className="w-64" onClick={(e) => e.stopPropagation()}>
        {options.length > searchThreshold ? (
          <ComboboxInput showTrigger={false} placeholder={searchPlaceholder} />
        ) : (
          // El teclado del menú vive en el campo: con pocas opciones está, pero no se ve.
          <div className="sr-only">
            <ComboboxInput showTrigger={false} aria-label={searchPlaceholder} />
          </div>
        )}
        <ComboboxEmpty>{noResultsLabel}</ComboboxEmpty>
        <ComboboxList>
          {(group: RowGroup<Id>) => (
            <ComboboxGroup key={group.value} items={group.items}>
              {group.value && group.value !== "__empty__" && <ComboboxLabel>{group.value}</ComboboxLabel>}
              <ComboboxCollection>
                {(row: Row<Id>) => (
                  <ComboboxItem key={String(row.id)} value={row}>
                    {row.person && <PersonAvatar person={row.person} className="-my-0.5" />}
                    {row.color && <span className="size-2 shrink-0 rounded-full" style={{ background: row.color }} aria-hidden />}
                    {row.icon}
                    <span className={cn("flex-1 truncate", row.id === null && "text-muted-foreground")}>{row.label}</span>
                    {row.hint && <span className="text-xs font-normal text-muted-foreground">{row.hint}</span>}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
        {options.length === 0 && <p className="px-4.5 pb-3 text-sm text-muted-foreground">{noOptionsLabel}</p>}
        {actions && actions.length > 0 && (
          <div className="border-t p-1.5">
            {actions.map((a) => (
              <Button
                key={a.label}
                variant="ghost"
                // Como las opciones de arriba.
                className="w-full justify-start rounded-2xl"
                onClick={() => {
                  setOpen(false);
                  a.onSelect();
                }}
              >
                {a.icon}
                {a.label}
              </Button>
            ))}
          </div>
        )}
      </ComboboxContent>
    </Combobox>
  );
}
