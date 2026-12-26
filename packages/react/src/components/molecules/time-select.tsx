import { useMemo } from 'react';
import { Clock } from '@phosphor-icons/react';
import { cn } from '../../lib/utils';
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, useComboboxAnchor } from '../ui/combobox';
import { InputGroupAddon } from '../ui/input-group';

/**
 * «17:30» → «1730»; a typed time → its digits the way a person types them: «9» = 09, «930» = 0930, «17:3» = 173.
 * A time matches when its HHMM digits start with them.
 */
export function timeMatch(time: string, search: string): boolean {
  const raw = search.trim();
  const d = raw.replace(/\D/g, '');
  if (!d) return true;
  // A one-digit hour typed with a separator ("9:3", "9.30", "9h") is that hour; otherwise an odd count of digits may
  // be either "1" → 10–19 / "9" → 09, "173" → 17:3x / "930" → 09:30: try both.
  const candidates = /^\d\D/.test(raw) ? [`0${d}`] : d.length % 2 === 1 ? [d, `0${d}`] : [d];
  const hhmm = time.replace(':', '');
  return candidates.some((c) => hhmm.startsWith(c));
}

export interface TimeSelectLabels { placeholder: string; empty: string }
export const defaultTimeSelectLabels: TimeSelectLabels = { placeholder: 'Hora', empty: 'Sin coincidencias' };

export interface TimeSelectProps {
  /** 'HH:MM'. */
  value: string;
  onChange: (v: string) => void;
  min?: string;
  max?: string;
  /** Minutos entre una hora y la siguiente. */
  step?: number;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  labels?: Partial<TimeSelectLabels>;
  id?: string;
  'aria-label'?: string;
}

/**
 * Hora en pasos de 5 minutos sobre `Combobox`: se escribe en el propio campo («17» → 17:00…, «1730» o «17:3» → 17:30,
 * «9» → 09:00…) y Enter elige la primera. Se abre en la hora elegida.
 */
export function TimeSelect({
  value, onChange, min = '06:00', max = '23:00', step = 5, placeholder, className, disabled, labels: labelsProp, id, 'aria-label': ariaLabel,
}: TimeSelectProps) {
  const labels = { ...defaultTimeSelectLabels, ...labelsProp };
  const anchor = useComboboxAnchor();
  const current = value ? value.slice(0, 5) : null;
  const times = useMemo(() => {
    const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
    const out: string[] = [];
    for (let m = toMin(min); m <= toMin(max); m += step) out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
    if (current && !out.includes(current)) out.push(current);
    return out.sort();
  }, [min, max, step, current]);

  return (
    <Combobox
      items={times}
      value={current}
      onValueChange={(v) => v && onChange(v)}
      // Escape con la lista cerrada vacía el campo en el original: aquí la hora no se borra.
      onInputValueChange={(_, details) => details.reason === 'escape-key' && details.cancel()}
      filter={timeMatch}
      autoHighlight
      disabled={disabled}
    >
      <div ref={anchor} className={cn('w-full min-w-32', className)}>
        <ComboboxInput
          id={id}
          aria-label={ariaLabel}
          placeholder={placeholder ?? labels.placeholder}
          disabled={disabled}
          // Al entrar o pulsar se selecciona la hora: escribir la sustituye.
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
          className="tabular-nums"
        >
          <InputGroupAddon align="inline-start"><Clock /></InputGroupAddon>
        </ComboboxInput>
      </div>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>{labels.empty}</ComboboxEmpty>
        <ComboboxList>
          {(time: string) => <ComboboxItem key={time} value={time} className="tabular-nums">{time}</ComboboxItem>}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
