import { cn } from "../../lib/utils";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia } from "../ui/item";
import { Skeleton } from "../ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";

type Align = "left" | "center" | "right";

const alignText = { left: "", center: "text-center", right: "text-right" };
const alignBar = { left: "", center: "mx-auto", right: "ml-auto" };

/** Las barras de una fila: la primera llena su columna (el nombre), la última es corta (una cifra o un botón). */
const barWidth = (i: number, count: number) => (i === 0 ? "w-full" : i === count - 1 ? "w-16 max-w-full" : "w-3/4");

/** «minmax(0,1fr) 8rem» en columnas: las de medida fija llevan la suya y las demás se reparten lo que queda. */
const trackWidths = (template: string) =>
  (template.match(/[^\s(]+(\([^)]*\))?/g) ?? []).map((track) => (/fr|auto|minmax/.test(track) ? undefined : track));

export interface TableSkeletonProps {
  rows?: number;
  /** Cuántas columnas, si no se conocen los títulos. */
  columns?: number;
  /** Los títulos de verdad: se leen desde el principio y solo esperan las filas. */
  headers?: string[];
  /** Deja sitio a la columna de casillas, para que los títulos no se muevan. */
  checkboxColumn?: boolean;
  /** Ancho de cada columna, como en `grid-template-columns`: «minmax(0,1fr) 8rem 6rem». */
  template?: string;
  aligns?: Align[];
}

/** Una tabla mientras carga: es el mismo `Table`, así que al llegar los datos nada cambia de sitio. */
export const TableSkeleton = ({ rows = 6, columns = 5, headers, checkboxColumn = false, template, aligns }: TableSkeletonProps) => {
  const count = headers?.length ?? columns;
  const cells = Array.from({ length: count }, (_, i) => aligns?.[i] ?? "left");
  const widths = template ? trackWidths(template) : [];
  const checkbox = <Skeleton className="size-4 rounded-[5px]" />;
  return (
    <Table aria-busy="true" className="table-fixed">
      <colgroup>
        {checkboxColumn && <col style={{ width: "3rem" }} />}
        {cells.map((_, i) => (
          <col key={i} style={{ width: widths[i] }} />
        ))}
      </colgroup>
      <TableHeader>
        <TableRow>
          {checkboxColumn && <TableHead>{checkbox}</TableHead>}
          {cells.map((align, i) => (
            <TableHead key={i} className={cn("truncate", alignText[align])}>
              {headers ? headers[i] : <Skeleton className="h-4 w-24 max-w-full" />}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: rows }, (_, r) => (
          <TableRow key={r}>
            {checkboxColumn && <TableCell>{checkbox}</TableCell>}
            {cells.map((align, i) => (
              <TableCell key={i}>
                <Skeleton className={cn("h-5", barWidth(i, count), alignBar[align])} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

/** Solo las filas, dentro de una tabla que ya tiene su cabecera. */
export const TableRowSkeleton = ({ columns, rows = 6 }: { columns: number; rows?: number }) => (
  <>
    {Array.from({ length: rows }, (_, r) => (
      <TableRow key={r}>
        {Array.from({ length: columns }, (_, i) => (
          <TableCell key={i}>
            <Skeleton className={cn("h-5", barWidth(i, columns))} />
          </TableCell>
        ))}
      </TableRow>
    ))}
  </>
);

/** El reproductor de audio mientras se descarga: atrás, play, adelante, tiempo, onda, duración, velocidad y descargar. */
export const AudioPlayerSkeleton = ({ className }: { className?: string }) => (
  <div className={cn("@container/audio", className)}>
    <div className="flex flex-wrap items-center gap-3 @md/audio:flex-nowrap">
      <Skeleton className="size-8 shrink-0 rounded-full" />
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <Skeleton className="size-8 shrink-0 rounded-full" />
      <Skeleton className="h-4 w-10 shrink-0 rounded-full" />
      <Skeleton className="order-first my-3.5 h-3 basis-full rounded-full @md/audio:order-none @md/audio:my-0 @md/audio:flex-1 @md/audio:basis-0" />
      <Skeleton className="ml-auto h-4 w-10 shrink-0 rounded-full @md/audio:ml-0" />
      <Skeleton className="h-6 w-10 shrink-0 rounded-full" />
      <Skeleton className="size-8 shrink-0 rounded-full" />
    </div>
  </div>
);

export interface CardGridSkeletonProps {
  count?: number;
  /** Columnas de la rejilla a partir de `md`. */
  gridClass?: string;
}

/** Una rejilla de tarjetas mientras carga: título, descripción y botón. */
export const CardGridSkeleton = ({ count = 4, gridClass = "md:grid-cols-2" }: CardGridSkeletonProps) => (
  <div className={cn("grid grid-cols-1 gap-6", gridClass)}>
    {Array.from({ length: count }, (_, i) => (
      <Card key={i}>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-4/5" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-9 w-full" />
        </CardContent>
      </Card>
    ))}
  </div>
);

/** Una lista de personas, conversaciones o mensajes mientras carga. */
export const ListSkeleton = ({ count = 5 }: { count?: number }) => (
  <ItemGroup aria-busy="true" className="gap-0">
    {Array.from({ length: count }, (_, i) => (
      <Item key={i} size="sm" role="listitem">
        <ItemMedia>
          <Skeleton className="size-8 rounded-full" />
        </ItemMedia>
        <ItemContent>
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </ItemContent>
        <ItemActions>
          <Skeleton className="h-4 w-12" />
        </ItemActions>
      </Item>
    ))}
  </ItemGroup>
);

/** Un `TimeGrid` mientras carga: los días arriba y sus columnas, con el sitio de las horas a la izquierda. */
export const TimeGridSkeleton = ({ columns = 7, label = "Cargando" }: { columns?: number; label?: string }) => (
  <div role="status" aria-label={label} className="flex gap-2 pl-12">
    {Array.from({ length: columns }, (_, i) => (
      <div key={i} className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="mx-auto h-8 w-20 max-w-full" />
        <Skeleton className="h-140 w-full" />
      </div>
    ))}
  </div>
);
