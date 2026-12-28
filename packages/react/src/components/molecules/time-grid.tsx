import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

/**
 * TimeGrid — columnas (días, espacios, personas) × un eje de horas, con bloques posicionados por hora de inicio/fin.
 * Nació en Marta › Planificación (clases) y Portal del monitor; ahora también la usa Agenda (entrevistas). Ver la
 * story «Pantallas de Marta/TimeGrid».
 *
 *  - Los bloques que se solapan se reparten en carriles dentro de la columna; al pasar el ratón o al llegar con el
 *    teclado, el bloque crece poco a poco hacia abajo y hasta el borde de la columna para leerse entero.
 *  - Arrastrar un bloque a otra columna/hora: `onDropAt` (con una línea que marca la hora, cada 5 min).
 *  - Opcional: franjas de fondo por columna (`areasOf`: horas disponibles o bloqueadas) y seleccionar un rango
 *    arrastrando sobre el hueco vacío (`onSelectRange`, cada 15 min).
 *  - Solo presentación: qué pinta cada bloque lo decide la página (`renderItem`), que recibe la hora ya escrita.
 */

/** Lo que mide un minuto: en media hora caben dos líneas de 12 px. */
const PX_PER_MIN = 1.3;
const DROP_STEP = 5;
const SELECT_STEP = 15;

export interface TimeGridColumn { key: string; label: string; sub?: string; highlight?: boolean }
/** Where an item sits: 'HH:MM' (or 'HH:MM:SS') start and end within the day. */
export interface TimeGridSpan { id: string; start: string; end: string }
/**
 * Una franja de fondo. Con `available` en alguna columna, en blanco va lo que se puede reservar y en gris todo lo demás. Con
 * `blocked`, en gris: es lo que sale si no se dice.
 */
export interface TimeGridArea { start: string; end: string; kind?: 'available' | 'blocked'; className?: string; title?: string }

export const timeToMin = (t: string) => { const [h, m] = t.split(':'); return Number(h) * 60 + Number(m); };
/** Un bloque llega con la hora de la base de datos, que trae segundos. */
const clock = (t: string) => t.slice(0, 5);
const label = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** Each item's lane within its overlap cluster: {item, lane, lanes}. */
export function layoutLanes<T>(items: T[], span: (item: T) => TimeGridSpan): Array<{ item: T; lane: number; lanes: number }> {
  const evs = [...items].sort((a, b) => timeToMin(span(a).start) - timeToMin(span(b).start) || timeToMin(span(a).end) - timeToMin(span(b).end));
  const out: Array<{ item: T; lane: number; lanes: number }> = [];
  let group: T[] = [];
  let groupEnd = -1;
  const settle = () => {
    const laneEnd: number[] = [];
    const placed = group.map((item) => {
      let lane = 0;
      while (laneEnd[lane] !== undefined && laneEnd[lane]! > timeToMin(span(item).start)) lane++;
      laneEnd[lane] = timeToMin(span(item).end);
      return { item, lane };
    });
    const lanes = laneEnd.length;
    placed.forEach((p) => out.push({ ...p, lanes }));
    group = [];
    groupEnd = -1;
  };
  for (const item of evs) {
    if (group.length && timeToMin(span(item).start) >= groupEnd) settle();
    group.push(item);
    groupEnd = Math.max(groupEnd, timeToMin(span(item).end));
  }
  if (group.length) settle();
  return out;
}

export interface TimeGridLabels {
  /** Lo que oye quien no ve que la hora está tachada. */
  cancelled: string;
}

export const DEFAULT_TIME_GRID_LABELS: TimeGridLabels = { cancelled: 'Anulada' };

export interface TimeGridProps<T> {
  columns: TimeGridColumn[];
  itemsOf: (columnKey: string) => T[];
  span: (item: T) => TimeGridSpan;
  /** Visible range, minutes from 00:00. */
  startMin: number;
  endMin: number;
  /**
   * What a block shows. `time`: its hours, already written; where the end doesn't fit, only the start. `hovered`: it is
   * expanded; `height`: its collapsed height in px.
   */
  renderItem: (item: T, ctx: { time: ReactNode; hovered: boolean; height: number }) => ReactNode;
  /** Extra classes for a block (status look). */
  itemClassName?: (item: T) => string;
  /** Color of a block: a bar inside it, at the left. */
  itemColor?: (item: T) => string | undefined;
  /** It won't happen: gray, its time struck through, and it can't be dragged. Its name goes in an `<s>`. */
  isCancelled?: (item: T) => boolean;
  isDraggable?: (item: T) => boolean;
  onSelect?: (item: T, columnKey: string) => void;
  /** A block dropped on a column at `minutes` (not rounded). */
  onDropAt?: (columnKey: string, itemId: string, minutes: number) => void;
  areasOf?: (columnKey: string) => TimeGridArea[];
  /** Drag on the empty grid to choose a range (15-minute steps). */
  onSelectRange?: (columnKey: string, startMin: number, endMin: number) => void;
  labels?: Partial<TimeGridLabels>;
  className?: string;
}

interface Box { left: number; width: number; height: number }

/** Lo que ocupa un bloque en su columna, también a mitad de un movimiento. */
const boxOf = (block: HTMLElement): Box => {
  const { left, width, height } = block.getBoundingClientRect();
  return { left: left - block.parentElement!.getBoundingClientRect().left, width, height };
};

const frame = ({ left, width, height }: Box): Keyframe => ({
  left: `${left}px`, right: 'auto', width: `${width}px`, minWidth: 0, height: `${height}px`, overflow: 'hidden', zIndex: 30,
});

// Al ampliarse espera un momento: así, al cruzar la rejilla con el ratón, no se mueven todos.
const EXPAND: KeyframeAnimationOptions = { duration: 180, delay: 80, easing: 'ease-out', fill: 'backwards' };
const COLLAPSE: KeyframeAnimationOptions = { duration: 150, easing: 'ease-out' };

interface BlockProps extends ComponentProps<'div'> {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
}

/** Un bloque. Con el ratón encima o con el teclado se amplía, y va poco a poco de lo que medía a lo que pasa a medir. */
function Block({ expanded, onExpandedChange, ...props }: BlockProps) {
  const block = useRef<HTMLDivElement>(null);
  const before = useRef<Box | null>(null);
  const moves = useRef<Animation[]>([]);
  const change = (next: boolean) => {
    before.current = boxOf(block.current!);
    onExpandedChange(next);
  };
  useLayoutEffect(() => {
    const [el, from] = [block.current!, before.current];
    if (!from) return;
    moves.current.forEach((move) => move.cancel());
    moves.current = [];
    const to = boxOf(el);
    before.current = to;
    if (typeof el.animate !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Lo de dentro se coloca ya como va a quedar, para que las líneas no salten mientras crece.
    const inside = expanded ? [...el.children].filter((child) => !child.hasAttribute('aria-hidden')) : [];
    const widths = inside.map((child) => `${child.getBoundingClientRect().width}px`);
    moves.current = [
      el.animate([frame(from), frame(to)], expanded ? EXPAND : COLLAPSE),
      ...inside.map((child, i) => child.animate([{ width: widths[i] }, { width: widths[i] }], EXPAND)),
    ];
  }, [expanded]);
  return (
    <div
      ref={block}
      onMouseEnter={() => change(true)}
      onMouseLeave={() => change(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && change(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && change(false)}
      {...props}
    />
  );
}

export function TimeGrid<T>({
  columns, itemsOf, span, startMin, endMin, renderItem, itemClassName, itemColor, isCancelled, isDraggable, onSelect, onDropAt, areasOf,
  onSelectRange, labels, className,
}: TimeGridProps<T>) {
  const l = { ...DEFAULT_TIME_GRID_LABELS, ...labels };
  const height = (endMin - startMin) * PX_PER_MIN;
  const hours: number[] = [];
  for (let m = Math.ceil(startMin / 60) * 60; m <= endMin; m += 60) hours.push(m);
  const [indicator, setIndicator] = useState<{ col: string; min: number } | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [range, setRange] = useState<{ col: string; from: number; to: number } | null>(null);
  const rangeRef = useRef<{ col: string; from: number; to: number } | null>(null);
  const areasByColumn = Object.fromEntries(columns.map((c) => [c.key, areasOf?.(c.key) ?? []]));
  const marksAvailable = Object.values(areasByColumn).some((areas) => areas.some((a) => a.kind === 'available'));

  const minAt = (el: HTMLElement, clientY: number, step: number) => {
    const rect = el.getBoundingClientRect();
    const raw = startMin + (clientY - rect.top) / PX_PER_MIN;
    return Math.min(endMin, Math.max(startMin, Math.round(raw / step) * step));
  };

  return (
    <div className={cn('overflow-x-auto pb-2', className)}>
      <div className="flex min-w-max">
        {/* time axis */}
        <div className="sticky left-0 z-10 w-12 shrink-0 bg-background">
          <div className="h-10" />
          <div className="relative" style={{ height }}>
            {hours.map((m) => (
              <div key={m} className="absolute -translate-y-1/2 pr-1 text-right text-xs tabular-nums text-muted-foreground"
                style={{ top: (m - startMin) * PX_PER_MIN, width: '100%' }}>
                {String(Math.floor(m / 60)).padStart(2, '0')}:00
              </div>
            ))}
          </div>
        </div>
        {/* columns */}
        <div className="flex flex-1">
          {columns.map((col) => {
            const placed = layoutLanes(itemsOf(col.key), span);
            const areas = areasByColumn[col.key]!;
            const selecting = range?.col === col.key ? range : null;
            return (
              <div key={col.key} className="min-w-34 flex-1 border-l border-border">
                <div className={cn('flex h-10 flex-col items-center justify-center border-b border-border px-1', col.highlight && 'bg-accent/40')}>
                  <span className="truncate text-xs font-medium">{col.label}</span>
                  {col.sub && <span className="truncate text-xs text-muted-foreground">{col.sub}</span>}
                </div>
                <div
                  data-column={col.key}
                  className={cn('relative transition-colors', marksAvailable && 'bg-muted', indicator?.col === col.key && 'bg-primary/5', onSelectRange && 'cursor-crosshair select-none')}
                  style={{ height }}
                  onDragOver={(e) => {
                    if (!onDropAt) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    setIndicator({ col: col.key, min: minAt(e.currentTarget, e.clientY, DROP_STEP) });
                  }}
                  onDragLeave={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
                      setIndicator((cur) => (cur?.col === col.key ? null : cur));
                    }
                  }}
                  onDrop={(e) => {
                    setIndicator(null);
                    if (!onDropAt) return;
                    e.preventDefault();
                    const id = e.dataTransfer.getData('text/plain');
                    if (!id) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    onDropAt(col.key, id, startMin + (e.clientY - rect.top) / PX_PER_MIN);
                  }}
                  onPointerDown={(e) => {
                    if (!onSelectRange || e.button !== 0 || e.target !== e.currentTarget) return;
                    const from = minAt(e.currentTarget, e.clientY, SELECT_STEP);
                    const r = { col: col.key, from, to: Math.min(endMin, from + SELECT_STEP) };
                    rangeRef.current = r;
                    setRange(r);
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    const cur = rangeRef.current;
                    if (!cur || cur.col !== col.key) return;
                    const at = minAt(e.currentTarget, e.clientY, SELECT_STEP);
                    const r = { ...cur, to: Math.max(at, cur.from + SELECT_STEP) };
                    rangeRef.current = r;
                    setRange(r);
                  }}
                  onPointerUp={() => {
                    const cur = rangeRef.current;
                    rangeRef.current = null;
                    setRange(null);
                    if (cur && cur.col === col.key && onSelectRange) onSelectRange(col.key, cur.from, cur.to);
                  }}
                >
                  {areas.map((a) => (
                    <div key={`${a.start}-${a.end}`} title={a.title} className={cn('pointer-events-none absolute left-0 right-0', a.className ?? (a.kind === 'available' ? 'bg-background' : 'bg-muted'))}
                      style={{ top: (timeToMin(a.start) - startMin) * PX_PER_MIN, height: (timeToMin(a.end) - timeToMin(a.start)) * PX_PER_MIN }} />
                  ))}
                  {hours.map((m) => (
                    <div key={m} className="pointer-events-none absolute left-0 right-0 border-t border-border/50" style={{ top: (m - startMin) * PX_PER_MIN }} />
                  ))}
                  {placed.map(({ item, lane, lanes }) => {
                    const s = span(item);
                    const top = (timeToMin(s.start) - startMin) * PX_PER_MIN;
                    const h = Math.max(22, (timeToMin(s.end) - timeToMin(s.start)) * PX_PER_MIN - 2);
                    const hovered = hoveredId === s.id;
                    const cancelled = isCancelled?.(item) ?? false;
                    const draggable = !cancelled && (isDraggable ? isDraggable(item) : !!onDropAt);
                    const color = itemColor?.(item);
                    const time = (
                      <span className={cn('block font-medium tabular-nums whitespace-nowrap text-muted-foreground', cancelled && 'line-through')}>
                        {cancelled && <span className="sr-only">{l.cancelled}, </span>}
                        {clock(s.start)}
                        <span className={cn(!hovered && 'hidden @min-[4.75rem]/block:inline')}>–{clock(s.end)}</span>
                      </span>
                    );
                    // On hover or keyboard focus, grow down (auto height) and rightward to the column edge, raise above neighbours.
                    return (
                      <Block
                        key={s.id}
                        expanded={hovered}
                        onExpandedChange={(next) => setHoveredId((id) => (next ? s.id : id === s.id ? null : id))}
                        className={cn('@container/block absolute rounded-xl border border-border bg-card px-1.5 py-0.5 text-xs leading-tight transition-shadow outline-none',
                          'focus-visible:ring-3 focus-visible:ring-ring/30',
                          onSelect ? 'cursor-pointer' : draggable ? 'cursor-grab' : 'cursor-default', color && 'pl-3', cancelled && 'text-muted-foreground',
                          itemClassName?.(item), hovered ? 'z-30 overflow-visible ring-1 ring-foreground/20' : 'overflow-hidden')}
                        style={{
                          top,
                          height: hovered ? 'auto' : h,
                          minHeight: hovered ? h : undefined,
                          // Expanded it hangs from the right edge, so the last lane has room for its hours too.
                          ...(hovered
                            ? { right: 2, width: `calc(${((lanes - lane) / lanes) * 100}% - 2px)`, minWidth: 'min(100% - 2px, 6rem)' }
                            : { left: `${(lane / lanes) * 100}%`, width: `calc(${100 / lanes}% - 2px)` }),
                        }}
                        draggable={draggable}
                        onDragStart={(e) => { e.dataTransfer.setData('text/plain', s.id); e.dataTransfer.effectAllowed = 'move'; }}
                        tabIndex={0}
                        role={onSelect && 'button'}
                        onClick={() => onSelect?.(item, col.key)}
                        onKeyDown={(e) => {
                          if (!onSelect || e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
                          e.preventDefault();
                          onSelect(item, col.key);
                        }}
                      >
                        {color && (
                          <span aria-hidden className={cn('absolute inset-y-1 left-1 w-1 rounded-full', cancelled && 'bg-muted-foreground/40')}
                            style={cancelled ? undefined : { background: color }} />
                        )}
                        {renderItem(item, { time, hovered, height: h })}
                      </Block>
                    );
                  })}
                  {selecting && (
                    <div data-testid="time-grid-selection" className="pointer-events-none absolute left-0.5 right-0.5 z-20 rounded-xl border border-primary bg-primary/10 px-1 text-xs font-medium tabular-nums text-primary"
                      style={{ top: (selecting.from - startMin) * PX_PER_MIN, height: (selecting.to - selecting.from) * PX_PER_MIN }}>
                      {label(selecting.from)}–{label(selecting.to)}
                    </div>
                  )}
                  {indicator?.col === col.key && (
                    <div className="pointer-events-none absolute left-0 right-0 z-20 flex items-center" style={{ top: (indicator.min - startMin) * PX_PER_MIN }}>
                      <span className="rounded-full bg-primary px-1 text-xs font-medium tabular-nums text-primary-foreground">{label(indicator.min)}</span>
                      <div className="h-0.5 flex-1 bg-primary" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
