import { useEffect, useId, useMemo, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { Plus } from "@phosphor-icons/react";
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
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { PersonAvatar, type PersonAvatarPerson } from "./person-avatar";
import { PickerTrigger, inlinePickerClass } from "./picker-trigger";

export type PropOptionId = string | number;

export interface PropOption<Id extends PropOptionId = PropOptionId> {
  id: Id;
  label: string;
  /** Agrupa en el menú (p. ej. el departamento de la persona). */
  group?: string;
  /** Texto secundario a la derecha (p. ej. el rol), o debajo si no cabe. */
  hint?: ReactNode;
  /** No se puede elegir ahora. El motivo va en `hint`: «Le falta el NIF». */
  disabled?: boolean;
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

/** Crear una opción sin salir del menú: «Crear familia…» al pie, su nombre en el mismo sitio que la lista, y queda elegida. */
export interface PropSelectCreate<Id extends PropOptionId = PropOptionId> {
  /** «Crear familia…» */
  label: string;
  /** Qué se crea: «Nueva familia». Es la etiqueta del campo. */
  title: string;
  /** El botón que la crea: «Crear familia». */
  submitLabel: string;
  /** Crea la opción y devuelve su id. Si falla, sigue abierto con lo escrito: el aviso lo da la app. */
  onCreate: (name: string) => Promise<Id>;
  placeholder?: string;
  /** Qué se escribe, si no es su nombre: «Correo electrónico». El título queda encima. */
  nameLabel?: string;
  cancelLabel?: string;
  /** @deprecated Ya no se abre una ventana, así que no hay equis. */
  closeLabel?: string;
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
  /** Para la `FieldLabel` de su campo, con `htmlFor`: al pulsarla, se abre. */
  id?: string;
  /** El campo no vale. El motivo va en su `FieldError`, y su `id` en `aria-describedby`. */
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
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
  /** Deja crear una opción que no está, desde el pie del menú. */
  create?: PropSelectCreate<Id>;
  align?: "start" | "center" | "end";
  /** Buscador solo con MÁS de este número de opciones (regla del sistema: 7). */
  searchThreshold?: number;
  searchPlaceholder?: string;
  /** Texto cuando el buscador no encuentra nada. */
  noResultsLabel?: string;
  /** Texto con la lista de opciones vacía. */
  noOptionsLabel?: string;
  /** Adónde va el foco al cerrarse, si no es a su botón: al campo donde mete lo elegido. */
  finalFocus?: ComponentProps<typeof ComboboxContent>["finalFocus"];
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
  create,
  align = "start",
  searchThreshold = 7,
  searchPlaceholder = "Buscar…",
  noResultsLabel = "Sin resultados",
  noOptionsLabel = "No hay opciones",
  finalFocus,
  className,
  id,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}: PropSelectProps<Id>) {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [typed, setTyped] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const back = useRef(false);
  useEffect(() => {
    // Al volver de crear, el teclado sigue en la lista.
    if (back.current) search.current?.focus();
    back.current = false;
  }, [creating]);
  const groups = useMemo<RowGroup<Id>[]>(() => {
    const names = [...new Set(options.map((o) => o.group ?? ""))];
    const byGroup: RowGroup<Id>[] = names.map((g) => ({ value: g, items: options.filter((o) => (o.group ?? "") === g) }));
    return allowEmpty ? [{ value: "__empty__", items: [{ id: null, label: emptyLabel }] }, ...byGroup] : byGroup;
  }, [options, allowEmpty, emptyLabel]);

  const shown = renderValue ?? <span className={cn("truncate", !value && "text-muted-foreground")}>{value ? value.label : emptyLabel}</span>;
  const control = { id, "aria-label": ariaLabel, "aria-invalid": invalid || undefined, "aria-describedby": describedBy };
  const field = size === "field" && (
    <PickerTrigger {...control} placeholder={!value} disabled={disabled || !onChange} className={cn("w-full", className)}>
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
      // Al acabar de cerrarse, y no antes: si no, la lista saldría un momento mientras se va.
      onOpenChangeComplete={(next) => !next && setCreating(false)}
      onInputValueChange={setTyped}
      value={(value ?? { id: null, label: emptyLabel }) as Row<Id>}
      onValueChange={(row) => row && onChange(row.id)}
      itemToStringLabel={(row: Row<Id>) => row.label}
      isItemEqualToValue={(a: Row<Id>, b: Row<Id>) => a.id === b.id}
      autoHighlight
    >
      <ComboboxPrimitive.Trigger
        data-slot="combobox-trigger"
        {...control}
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
      <ComboboxContent
        align={align}
        finalFocus={finalFocus}
        // En un formulario, lo que mida su campo. El original mide 28 px más: cuenta con la flecha de un campo de escribir.
        className={size === "field" ? "min-w-56" : "w-64"}
        onClick={(e) => e.stopPropagation()}
      >
        {create && creating ? (
          <CreateForm
            {...create}
            initial={typed}
            onCancel={() => {
              back.current = true;
              setCreating(false);
            }}
            onCreated={(id) => {
              onChange(id);
              setOpen(false);
            }}
          />
        ) : (
          <>
            {options.length > searchThreshold ? (
              <ComboboxInput ref={search} showTrigger={false} placeholder={searchPlaceholder} />
            ) : (
              // El teclado del menú vive en el campo: con pocas opciones está, pero no se ve.
              <div className="sr-only">
                <ComboboxInput ref={search} showTrigger={false} aria-label={searchPlaceholder} />
              </div>
            )}
            <ComboboxEmpty>{options.length === 0 ? noOptionsLabel : noResultsLabel}</ComboboxEmpty>
            <ComboboxList aria-label={ariaLabel}>
              {(group: RowGroup<Id>) => (
                <ComboboxGroup key={group.value} items={group.items}>
                  {group.value && group.value !== "__empty__" && <ComboboxLabel>{group.value}</ComboboxLabel>}
                  <ComboboxCollection>
                    {(row: Row<Id>) => {
                      const off = row.disabled && "opacity-50";
                      return (
                        // El original apaga la fila entera: aquí, todo menos el motivo, que hay que poder leerlo.
                        <ComboboxItem key={String(row.id)} value={row} disabled={row.disabled} className="data-disabled:opacity-100">
                          {row.person && <PersonAvatar person={row.person} className={cn("-my-0.5", off)} />}
                          {row.color && <span className={cn("size-2 shrink-0 rounded-full", off)} style={{ background: row.color }} aria-hidden />}
                          {row.icon && <span className={cn("contents", off && "*:opacity-50")}>{row.icon}</span>}
                          <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2.5">
                            <span className={cn("line-clamp-2 max-w-full wrap-break-word", row.id === null && "text-muted-foreground", off)}>{row.label}</span>
                            {row.hint && <span className="text-xs font-normal text-muted-foreground">{row.hint}</span>}
                          </span>
                        </ComboboxItem>
                      );
                    }}
                  </ComboboxCollection>
                </ComboboxGroup>
              )}
            </ComboboxList>
            {/* Bajo «Sin …», que es lo único que se puede elegir. Sin ella ya lo dice `ComboboxEmpty`. */}
            {options.length === 0 && allowEmpty && <p className="px-4.5 pb-3 text-sm text-muted-foreground group-data-empty/combobox-content:hidden">{noOptionsLabel}</p>}
            {(actions?.length || create) && (
              <div className="border-t p-1.5">
                {actions?.map((action) => (
                  <FootButton
                    key={action.label}
                    onClick={() => {
                      setOpen(false);
                      action.onSelect();
                    }}
                  >
                    {action.icon}
                    {action.label}
                  </FootButton>
                ))}
                {create && (
                  <FootButton onClick={() => setCreating(true)}>
                    <Plus />
                    {create.label}
                  </FootButton>
                )}
              </div>
            )}
          </>
        )}
      </ComboboxContent>
    </Combobox>
  );
}

/** Una acción al pie, como las opciones de arriba. */
const FootButton = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <Button variant="ghost" className="w-full justify-start rounded-2xl" onClick={onClick}>
    {children}
  </Button>
);

/** En el sitio de la lista: el nombre de lo nuevo. */
function CreateForm<Id extends PropOptionId>({
  title, submitLabel, onCreate, placeholder, nameLabel, cancelLabel = "Cancelar", initial, onCancel, onCreated,
}: PropSelectCreate<Id> & { initial: string; onCancel: () => void; onCreated: (id: Id) => void }) {
  const id = useId();
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      onCreated(await onCreate(name.trim()));
    } catch {
      // La app avisa; lo escrito se queda para volver a intentarlo.
      setBusy(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-3 p-3"
      onKeyDown={(e) => {
        // Las teclas son del campo y no de la lista: Escape vuelve a ella en lugar de cerrar.
        e.stopPropagation();
        if (e.key === "Escape") onCancel();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        // Tampoco envía el formulario en el que está el campo.
        e.stopPropagation();
        if (name.trim() && !busy) void submit();
      }}
    >
      {nameLabel && <p className="text-sm font-medium">{title}</p>}
      <Field>
        <FieldLabel htmlFor={id}>{nameLabel ?? title}</FieldLabel>
        <Input id={id} autoFocus placeholder={placeholder} value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button type="submit" size="sm" disabled={busy || !name.trim()}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
