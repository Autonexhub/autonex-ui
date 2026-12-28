import type { ComponentProps, ReactNode } from "react";
import { CaretRight } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { TableHead } from "../ui/table";

/**
 * Una tabla con marco: el `Table` de shadcn a sangre dentro de una `Card`, con las celdas de los extremos alineadas
 * con el título (`CardHeader`) y el pie (`CardFooter`), si los lleva.
 */
export function TableCard({ className, ...props }: Omit<ComponentProps<typeof Card>, "size">) {
  return (
    <Card
      className={cn(
        "gap-2 py-0 has-data-[slot=card-footer]:pb-(--card-spacing) has-data-[slot=card-header]:pt-(--card-spacing)",
        "[&_tr>:first-child]:pl-(--card-spacing) [&_tr>:last-child]:pr-(--card-spacing)",
        className,
      )}
      {...props}
    />
  );
}

/** Tabla dentro de una tarjeta o de una ventana que ya tienen su margen: los extremos, a ras del título. */
export const flushTable = "max-sm:[&_:is(td,th)]:px-2 [&_tr>:first-child]:pl-0 [&_tr>:last-child]:pr-0";

/** Alrededor de la anterior si se ordena: el botón de una cabecera sobresale, y así ni se corta ni desplaza la tabla. */
export const flushTableRoom = "-mx-3 *:data-[slot=table-container]:px-3";

/** La primera celda de una fila cuando le da nombre: cabecera de fila, con la altura y la letra de las demás celdas. */
export function TableRowHead({ className, ...props }: ComponentProps<typeof TableHead>) {
  return <TableHead scope="row" className={cn("h-auto py-3 font-normal", className)} {...props} />;
}

/** El botón que despliega las filas que cuelgan de otra: va en su primera celda y toda la etiqueta se puede pulsar. */
export function RowToggle({ open, className, children, ...props }: ComponentProps<typeof Button> & { open: boolean }) {
  return (
    <Button type="button" variant="ghost" size="sm" aria-expanded={open} className={cn("-my-1.5 -ml-2 aria-expanded:bg-transparent", className)} {...props}>
      <CaretRight data-icon="inline-start" className={cn("text-muted-foreground transition-transform", open && "rotate-90")} />
      {children}
    </Button>
  );
}

/**
 * Primera celda de una fila en una tabla en árbol: con `onToggle`, su etiqueta despliega las que cuelgan de ella; sin
 * él, la etiqueta queda a la misma altura que las demás de su nivel.
 */
export function TreeRowHead({
  depth = 0,
  open = false,
  onToggle,
  after,
  children,
  ...props
}: Omit<ComponentProps<typeof TableRowHead>, "onToggle"> & {
  depth?: number;
  open?: boolean;
  onToggle?: () => void;
  /** Lo que va tras la etiqueta y fuera del botón, como una «i». */
  after?: ReactNode;
}) {
  return (
    <TableRowHead {...props}>
      <div className="flex items-center gap-1" style={{ paddingLeft: `calc(var(--spacing) * ${depth * 4 + (onToggle ? 0 : 5)})` }}>
        {onToggle ? (
          <RowToggle open={open} onClick={onToggle} className={depth > 0 ? "font-normal" : undefined}>
            {children}
          </RowToggle>
        ) : (
          children
        )}
        {after}
      </div>
    </TableRowHead>
  );
}

/** Primera columna quieta al desplazar una tabla ancha: la fila lleva fondo opaco, también desplegada, y la celda lo hereda. */
export const stickyRow = "bg-card hover:bg-muted has-aria-expanded:bg-card has-aria-expanded:hover:bg-muted";
export const stickyCell = "sticky left-0 z-10 bg-inherit";
