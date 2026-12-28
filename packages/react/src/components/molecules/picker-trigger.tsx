import * as React from "react";
import { CaretDown } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";

/** Copia de las clases del `SelectTrigger` original; una prueba avisa si dejan de coincidir. */
const pickerTriggerClass =
  "*:data-[slot=select-value]:truncate *:data-[slot=select-value]:not-has-[*]:block flex w-fit items-center justify-between gap-1.5 rounded-3xl border border-transparent bg-input/50 px-3 py-2 text-sm whitespace-nowrap transition-[color,box-shadow,background-color] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

export interface PickerTriggerProps extends React.ComponentProps<"button"> {
  size?: "sm" | "default";
  /** Sin nada elegido: el texto va en gris. */
  placeholder?: boolean;
  /** Lo que va en lugar de la flecha (p. ej. quitar lo elegido). */
  end?: React.ReactNode;
}

/** Campo para elegir: igual que un `Select`, para abrir un calendario, un buscador… */
export function PickerTrigger({ size = "default", placeholder = false, end, className, children, ...props }: PickerTriggerProps) {
  return (
    <button
      type="button"
      data-slot="picker-trigger"
      data-size={size}
      data-placeholder={placeholder ? "" : undefined}
      className={cn(pickerTriggerClass, className)}
      {...props}
    >
      <span className="truncate">{children}</span>
      {end ?? <CaretDown className="text-muted-foreground" />}
    </button>
  );
}

/** Lo mismo dentro de una ficha o una fila: sin caja hasta pasar por encima. Su ancho cuenta lo que sale por los lados. */
export const inlinePickerClass =
  "-mx-2 inline-flex max-w-[calc(100%+1rem)] items-center gap-2 truncate rounded-full px-2 py-0.5 text-left transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
