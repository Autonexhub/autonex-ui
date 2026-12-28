import { forwardRef, type ComponentProps, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import { cn } from '../../lib/utils';

/**
 * El tablero de Negocios, Tareas, Candidatos e Incidencias.
 *
 *  - Tablero: scroll horizontal, columnas separadas 16 px; el borde se desvanece solo en el lado donde queda contenido
 *    (`scroll-fade-x`, la clase de shadcn).
 *  - Columna: bandeja gris con la cabecera dentro (`KanbanColumnTitle`, contador y un extra: importe, «+») y un pie
 *    opcional con el resumen.
 *  - Tarjeta: `Card` (`KanbanCard`).
 *  - Arrastrar: `SortableGroups` por fuera, y cada columna y cada tarjeta dentro de su `SortableGroup` y su `SortableItem`.
 */

export interface KanbanBoardProps {
  children: ReactNode;
  className?: string;
}

export function KanbanBoard({ children, className }: KanbanBoardProps) {
  return (
    <div className={cn('min-h-0 flex-1 scroll-fade-x scroll-fade-6 overflow-x-auto pb-2', className)}>
      <div className="flex h-full gap-4">{children}</div>
    </div>
  );
}

/** Título de columna: estado/fase como Badge. `variant` para estados canónicos; `color` para fases con color propio. */
export function KanbanColumnTitle({ label, variant = 'secondary', color, dotClassName }: {
  label: ReactNode;
  variant?: 'secondary' | 'warning' | 'info' | 'success' | 'destructive';
  /** El color del punto, como en `PropSelect`: el que elige cada empresa. */
  color?: string;
  /** El color del punto con una clase, si es del tema: `bg-ai`. */
  dotClassName?: string;
}) {
  return (
    <Badge variant={variant} className="min-w-0 shrink">
      {(color || dotClassName) && <span className={cn('size-1.5 shrink-0 rounded-full', dotClassName)} style={{ background: color }} aria-hidden />}
      <span className="truncate">{label}</span>
    </Badge>
  );
}

interface KanbanColumnProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: ReactNode;
  /** Sin él (mientras carga) no se pinta. */
  count?: number;
  /** A la derecha de la cabecera: importe, botón "+"… */
  extra?: ReactNode;
  footer?: ReactNode;
  /** Lo que se arrastra caería aquí: la bandeja se oscurece un paso. Con `SortableGroup` ya lo hace sola. */
  isDropTarget?: boolean;
  bodyRef?: Ref<HTMLDivElement>;
}

export function KanbanColumn({ title, count, extra, footer, isDropTarget, bodyRef, className, children, ...rest }: KanbanColumnProps) {
  return (
    <section
      className={cn(
        'group/col flex h-full w-[300px] shrink-0 flex-col overflow-hidden rounded-4xl transition-colors data-drop-target:bg-muted',
        isDropTarget ? 'bg-muted' : 'bg-muted/60',
        className,
      )}
      {...rest}
    >
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border/60 px-3">
        {title}
        {count !== undefined && <span className="text-sm text-muted-foreground tabular-nums">{count}</span>}
        {extra && <span className="ml-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums">{extra}</span>}
      </header>
      <div ref={bodyRef} className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2 *:shrink-0">
        {children}
      </div>
      {footer && (
        <footer className="shrink-0 border-t border-border/60 px-3 py-2.5 text-xs text-muted-foreground">{footer}</footer>
      )}
    </section>
  );
}

interface KanbanCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Abierta en el panel lateral: borde marcado (el gris de selección no se distingue sobre la bandeja). */
  selected?: boolean;
  /** Es la que se está arrastrando: se atenúa en su sitio. */
  dragging?: boolean;
}

/** Tarjeta: `Card`. El relleno lo pone el contenido (`KanbanCardSection`). Con `onClick` se abre también con el teclado. */
export const KanbanCard = forwardRef<HTMLDivElement, KanbanCardProps>(({ selected, dragging, className, onClick, onKeyDown, ...rest }, ref) => (
  <Card
    ref={ref}
    size="sm"
    {...(onClick && { role: 'button', tabIndex: 0 })}
    onClick={onClick}
    onKeyDown={(e) => {
      onKeyDown?.(e);
      // Si se arrastra, espacio la coge (y ya viene parado) e Intro la suelta.
      if (!onClick || e.defaultPrevented || e.target !== e.currentTarget || e.currentTarget.hasAttribute('data-dragging')) return;
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      e.currentTarget.click();
    }}
    className={cn(
      'relative gap-0 rounded-2xl py-0 text-left transition-shadow outline-hidden hover:ring-foreground/20 focus-visible:ring-3 focus-visible:ring-ring/30',
      onClick && 'cursor-pointer',
      selected && 'ring-foreground/40 hover:ring-foreground/40',
      dragging && 'opacity-40',
      className,
    )}
    {...rest}
  />
));
KanbanCard.displayName = 'KanbanCard';

/** Bloque de una tarjeta separado por línea fina (estilo HubSpot). El primero va sin línea. */
export function KanbanCardSection({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('border-t border-border/60 px-3 py-2.5 first:border-t-0', className)} {...rest} />;
}
