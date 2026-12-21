import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CaretUpDown, Check, Clock } from '@phosphor-icons/react';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '../ui/command';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

export interface SearchSelectOption { value: string; label: string; sublabel?: string; keywords?: string[] }

export interface SearchSelectProps {
  options: SearchSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Leading icon in the trigger. */
  icon?: ReactNode;
  /** Custom match (text the person typed → does this option match?). Default: every word of the search is in the label/sublabel/keywords, accents ignored. */
  match?: (option: SearchSelectOption, search: string) => boolean;
  width?: number | string;
  disabled?: boolean;
  className?: string;
  id?: string;
  'aria-label'?: string;
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const defaultMatch = (o: SearchSelectOption, search: string) => {
  const hay = fold([o.label, o.sublabel ?? '', ...(o.keywords ?? [])].join(' '));
  return fold(search).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
};

/**
 * Select con búsqueda (escribir filtra, Enter elige) para listas largas: actividades, técnicos, espacios, horas.
 * Viene de Marta (ops/SearchSelect).
 * The popover is **modal** so it scrolls with the mouse wheel inside a Dialog (the DS Combobox's non-modal popover
 * lost the wheel to the Dialog's scroll lock), and it opens scrolled to the selected option.
 */
export function SearchSelect({ options, value, onChange, placeholder, searchPlaceholder, emptyText, icon, match = defaultMatch, width = '100%', disabled, className, id, ...rest }: SearchSelectProps) {
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value) ?? null;
  const byValue = new Map(options.map((o) => [o.value, o]));

  useEffect(() => {
    if (!open || !value) return;
    const f = requestAnimationFrame(() => listRef.current?.querySelector(`[data-opt="${CSS.escape(value)}"]`)?.scrollIntoView({ block: 'center' }));
    return () => cancelAnimationFrame(f);
  }, [open, value]);

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button id={id} type="button" variant="outline" role="combobox" aria-expanded={open} aria-label={rest['aria-label']} disabled={disabled}
          className={cn('h-9 w-full justify-between font-normal', !selected && 'text-muted-foreground', className)}>
          <span className="flex min-w-0 items-center gap-2">
            {icon}
            <span className="truncate">{selected ? selected.label : placeholder}</span>
          </span>
          <CaretUpDown className="ml-2 h-4 w-4 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0" align="start" style={{ width: width === '100%' ? 'var(--radix-popover-trigger-width)' : width, minWidth: 160 }}>
        <Command
          defaultValue={value || undefined}
          filter={(v, search) => { const o = byValue.get(v); return !search ? 1 : o && match(o, search) ? 1 : 0; }}>
          <CommandInput placeholder={searchPlaceholder} className="h-9" />
          <CommandList ref={listRef} className="max-h-[280px] overflow-y-auto overscroll-contain">
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((o) => (
                <CommandItem key={o.value} value={o.value} data-opt={o.value} onSelect={() => { onChange(o.value); setOpen(false); }}>
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{o.label}</div>
                    {o.sublabel && <div className="truncate text-[10px] text-muted-foreground">{o.sublabel}</div>}
                  </div>
                  {o.value === value && <Check className="ml-2 h-3.5 w-3.5 shrink-0" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/**
 * «17:30» → «1730»; a typed time → its digits the way a person types them: «9» = 09, «930» = 0930, «17:3» = 173.
 * An option matches when its HHMM digits start with them.
 */
export function timeMatch(option: SearchSelectOption, search: string): boolean {
  const raw = search.trim();
  const d = raw.replace(/\D/g, '');
  if (!d) return true;
  // A one-digit hour typed with a separator ("9:3", "9.30", "9h") is that hour; otherwise an odd count of digits may
  // be either "1" → 10–19 / "9" → 09, "173" → 17:3x / "930" → 09:30: try both.
  const candidates = /^\d\D/.test(raw) ? [`0${d}`] : d.length % 2 === 1 ? [d, `0${d}`] : [d];
  const hhmm = option.value.replace(':', '');
  return candidates.some((c) => hhmm.startsWith(c));
}

/**
 * Hora en pasos de 5 minutos con búsqueda: «17» → 17:00…, «1730» o «17:3» → 17:30, «9» → 09:00…, Enter elige la
 * primera. Valor 'HH:MM'. Se abre en la hora elegida y se desplaza con la rueda también dentro de un Dialog.
 * Nunca más estrecho que 9rem: con el reloj y las flechas, «09:00» no cabe en menos (se veía «0.», PRODUCT-1326).
 */
export interface TimeSelectLabels { placeholder: string; search: string; empty: string }
export const defaultTimeSelectLabels: TimeSelectLabels = { placeholder: 'Hora', search: 'Escribe la hora…', empty: 'Sin coincidencias' };

export function TimeSelect({ value, onChange, min = '06:00', max = '23:00', step = 5, placeholder, className, disabled, labels: labelsProp, id, 'aria-label': ariaLabel }: {
  value: string;
  onChange: (v: string) => void;
  min?: string; max?: string; step?: number;
  placeholder?: string; className?: string; disabled?: boolean;
  labels?: Partial<TimeSelectLabels>;
  id?: string;
  'aria-label'?: string;
}) {
  const labels = { ...defaultTimeSelectLabels, ...labelsProp };
  const current = value ? value.slice(0, 5) : '';
  const options = useMemo(() => {
    const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
    const out: string[] = [];
    for (let m = toMin(min); m <= toMin(max); m += step) out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
    if (current && !out.includes(current)) out.push(current);
    return out.sort().map((v) => ({ value: v, label: v }));
  }, [min, max, step, current]);

  return (
    <SearchSelect options={options} value={current} onChange={onChange} match={timeMatch} width={160}
      placeholder={placeholder ?? labels.placeholder} searchPlaceholder={labels.search} emptyText={labels.empty} id={id} aria-label={ariaLabel}
      icon={<Clock className="h-4 w-4 shrink-0 text-muted-foreground" />} className={`min-w-[9rem] tabular-nums ${className ?? ''}`} disabled={disabled} />
  );
}
