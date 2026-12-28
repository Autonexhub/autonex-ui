import type { MouseEvent } from "react";
import { formatNumber } from "../../lib/format";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "../ui/pagination";

export interface ListPaginationLabels {
  /** Con las cifras ya escritas en el idioma de la app. */
  range: (shown: { from: string; to: string; total: string }) => string;
  previous: string;
  next: string;
}

export const DEFAULT_LIST_PAGINATION_LABELS: ListPaginationLabels = {
  range: ({ from, to, total }) => `${from}–${to} de ${total}`,
  previous: "Anterior",
  next: "Siguiente",
};

export interface ListPaginationProps {
  /** La página abierta; la primera es la 1. */
  page: number;
  pageSize: number;
  /** Cuántas filas hay en total. */
  total: number;
  onChange: (page: number) => void;
  labels?: Partial<ListPaginationLabels>;
}

/** La primera, la última y las de al lado de la abierta. Un salto, `null`. */
export function pagesToShow(page: number, last: number): (number | null)[] {
  const near = [...new Set([1, page - 1, page, page + 1, last])].filter((n) => n >= 1 && n <= last).sort((a, b) => a - b);
  return near.flatMap((n, i) => {
    const gap = i > 0 ? n - near[i - 1]! : 1;
    return gap === 1 ? [n] : [gap === 2 ? n - 1 : null, n];
  });
}

/** El pie de una lista que llega por páginas: por cuáles va y el paso a las demás. Con una sola página no sale. */
export function ListPagination({ page, pageSize, total, onChange, labels }: ListPaginationProps) {
  const l = { ...DEFAULT_LIST_PAGINATION_LABELS, ...labels };
  const last = Math.ceil(total / pageSize);
  if (last <= 1) return null;
  const go = (to: number) => (e: MouseEvent) => {
    e.preventDefault();
    onChange(to);
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p className="text-sm text-muted-foreground tabular-nums">
        {l.range({ from: formatNumber((page - 1) * pageSize + 1), to: formatNumber(Math.min(page * pageSize, total)), total: formatNumber(total) })}
      </p>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          {/* En la primera y en la última se esconde sin quitar su sitio: los números no se mueven. */}
          <PaginationItem className={page === 1 ? "invisible" : undefined}>
            <PaginationPrevious href="#" text={l.previous} onClick={go(page - 1)} />
          </PaginationItem>
          {pagesToShow(page, last).map((n, i) => (
            <PaginationItem key={n ?? `salto-${i}`}>
              {n === null ? <PaginationEllipsis /> : <PaginationLink href="#" isActive={n === page} onClick={go(n)}>{formatNumber(n)}</PaginationLink>}
            </PaginationItem>
          ))}
          <PaginationItem className={page === last ? "invisible" : undefined}>
            <PaginationNext href="#" text={l.next} onClick={go(page + 1)} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
