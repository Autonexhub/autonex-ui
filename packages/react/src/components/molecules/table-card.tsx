import type { ComponentProps, ReactNode } from "react";
import { CaretRight } from "@phosphor-icons/react";
import { formatNumber } from "../../lib/format";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { TableBody, TableHead, TableRow } from "../ui/table";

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
export const flushTable = "[--card-spacing:0px] max-sm:[&_:is(td,th)]:px-2 [&_tr>:first-child]:pl-0 [&_tr>:last-child]:pr-0";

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

export interface TableGroupProps extends Omit<ComponentProps<typeof TableBody>, "onToggle"> {
  /** Cómo se llama: un texto o una etiqueta. */
  label: ReactNode;
  /** Cuántas filas tiene, en gris tras el nombre. */
  count?: number;
  /** Las columnas de la tabla: la fila del grupo va a lo ancho. */
  columns: number;
  open: boolean;
  onToggle: () => void;
  /** Lo que va tras el nombre y fuera del botón: una «i», un «+», una casilla. */
  after?: ReactNode;
}

/**
 * Las filas de un grupo, bajo una gris que les da nombre y las pliega. En una tabla más ancha que su sitio, el nombre no se va
 * al desplazarla.
 */
export function TableGroup({ label, count, columns, open, onToggle, after, className, children, ...props }: TableGroupProps) {
  return (
    <TableBody className={cn("group/table-group border-b last:border-b-0", className)} {...props}>
      <TableRow data-slot="table-group-row" className="bg-muted hover:bg-muted has-aria-expanded:bg-muted">
        <TableHead scope="rowgroup" colSpan={columns}>
          <div className="sticky left-[var(--card-spacing,calc(var(--spacing)*3))] flex w-fit items-center gap-1">
            <RowToggle open={open} onClick={onToggle}>
              {label}
              {count !== undefined && <span className="font-normal text-muted-foreground tabular-nums">{formatNumber(count)}</span>}
            </RowToggle>
            {after}
          </div>
        </TableHead>
      </TableRow>
      {open && children}
    </TableBody>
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
