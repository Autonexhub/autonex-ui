import { useState } from 'react';
import { CheckCircleIcon, ClipboardTextIcon, WarningCircleIcon, WarningIcon } from '@phosphor-icons/react';
import {
  Button,
  ColorField,
  CopyButton,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@autonexhub/react';
import { checkTheme, FONTS, parseTheme, themeCss, THEMES, type BrandTheme, type ThemeProblem } from '@autonexhub/tokens/brand';
import { readOwn, saveOwn } from './own-theme';
import { ThemeSample } from './theme-sample';

type Choice = 'gray' | 'font' | 'radius' | 'sidebar' | 'modes';
const CHOICES: Record<Choice, { label: string; first: string; options: Record<string, string> }> = {
  font: { label: 'Letra', first: 'inter', options: Object.fromEntries(Object.entries(FONTS).map(([id, { name }]) => [id, name])) },
  gray: { label: 'Grises', first: 'neutral', options: { neutral: 'Neutros', warm: 'Cálidos', cool: 'Fríos' } },
  radius: { label: 'Esquinas', first: 'soft', options: { sharp: 'Rectas', soft: 'Suaves', round: 'Redondas' } },
  sidebar: { label: 'Barras', first: 'light', options: { light: 'Grises', tinted: 'Con el color principal' } },
  modes: { label: 'Oscuro', first: 'both', options: { both: 'Con tema oscuro', light: 'Solo claro' } },
};
const STARTS = Object.entries(THEMES).filter(([id]) => id !== 'autonex');
const isHex = (color: string) => /^#[0-9a-f]{6}$/i.test(color);

/** Un tema pegado: se usa solo si está bien, y si no, dice qué le pasa. */
function Paste({ onTheme }: { onTheme: (theme: BrandTheme) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [problems, setProblems] = useState<string[]>([]);
  const use = () => {
    const read = parseTheme(text);
    if (!read.ok) return setProblems(read.problems);
    onTheme(read.theme);
    setOpen(false);
    setText('');
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <ClipboardTextIcon data-icon="inline-start" /> Pegar tema
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pegar tema</DialogTitle>
          <DialogDescription>El texto que da «Copiar tema». Sustituye al que tienes puesto.</DialogDescription>
        </DialogHeader>
        <Field data-invalid={problems.length > 0}>
          <FieldLabel htmlFor="tema-pegado">Tema</FieldLabel>
          <Textarea
            id="tema-pegado"
            className="max-h-72 font-mono"
            rows={8}
            value={text}
            aria-invalid={problems.length > 0}
            onChange={(e) => {
              setText(e.target.value);
              setProblems([]);
            }}
          />
          <FieldError errors={problems.map((message) => ({ message }))} />
        </Field>
        <DialogFooter>
          <Button onClick={use} disabled={!text.trim()}>
            Usar tema
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Qué no se lee, con el color más parecido que sí. */
function Problems({ problems, onPrimary }: { problems: ThemeProblem[]; onPrimary: (color: string) => void }) {
  if (!problems.length)
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-success">
        <CheckCircleIcon className="size-4 shrink-0" /> Todo se lee bien.
      </p>
    );
  return (
    <ul role="status" className="flex flex-col gap-3 text-sm">
      {problems.map((p) => (
        <li key={p.message} className="flex gap-2">
          {p.level === 'error' ? <WarningCircleIcon className="mt-0.5 size-4 shrink-0 text-destructive" /> : <WarningIcon className="mt-0.5 size-4 shrink-0 text-warning" />}
          <div className="flex min-w-0 flex-col items-start gap-1">
            <p>{p.message}</p>
            {p.suggestion && p.token === 'primary' && p.mode === 'light' ? (
              <Button variant="outline" size="xs" onClick={() => onPrimary(p.suggestion!)}>
                <span className="size-3 rounded-full ring-1 ring-foreground/10" style={{ background: p.suggestion }} /> Usar {p.suggestion}
              </Button>
            ) : (
              p.suggestion && <p className="text-muted-foreground">Con {p.suggestion} sí.</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Se cambia a la izquierda y se ve a la derecha. Cada cambio se guarda en este navegador, para verlo en el resto de Storybook. */
export function ThemeMaker() {
  const [theme, setTheme] = useState(readOwn);
  // Lo que se está escribiendo: hasta que no es un color entero, se sigue viendo el anterior.
  const [typed, setTyped] = useState({ primary: theme.primary, secondary: theme.secondary ?? '' });

  const use = (next: BrandTheme) => {
    setTheme(next);
    if (parseTheme(next).ok) saveOwn(next);
  };
  const replace = (next: BrandTheme) => {
    use(next);
    setTyped({ primary: next.primary, secondary: next.secondary ?? '' });
  };
  const setColor = (key: 'primary' | 'secondary', color: string) => {
    setTyped((t) => ({ ...t, [key]: color }));
    if (isHex(color)) use({ ...theme, [key]: color });
    else if (key === 'secondary' && !color) use({ ...theme, secondary: undefined });
  };

  const byHand = Object.keys(theme.light ?? {}).length + Object.keys(theme.dark ?? {}).length;
  const named = theme.name.trim().length > 0;

  return (
    <div className="grid min-h-svh text-foreground lg:grid-cols-[20rem_minmax(0,1fr)]">
      <style>{themeCss(theme, 'muestra')}</style>
      <form className="flex flex-col gap-6 border-b p-6 lg:border-r lg:border-b-0" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Temas</h1>
          <p className="text-sm text-muted-foreground">
            La cara de una marca. Con el nombre y el color principal basta. Para verla en cualquier componente, elige «Marca: la tuya» arriba, en la barra.
          </p>
        </div>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="tema-partir">Partir de</FieldLabel>
            <Select value="" onValueChange={(id) => replace({ ...THEMES[id as keyof typeof THEMES], name: theme.name })}>
              <SelectTrigger id="tema-partir">
                <SelectValue placeholder="Un ejemplo" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {STARTS.map(([id, { name }]) => (
                    <SelectItem key={id} value={id}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field data-invalid={!named}>
            <FieldLabel htmlFor="tema-nombre">Nombre</FieldLabel>
            <Input id="tema-nombre" value={theme.name} maxLength={60} aria-invalid={!named} onChange={(e) => use({ ...theme, name: e.target.value })} />
            {!named && <FieldError>Escribe un nombre.</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="tema-principal">Color principal</FieldLabel>
            <ColorField id="tema-principal" value={typed.primary} onChange={(c) => setColor('primary', c)} aria-describedby="tema-principal-ayuda" />
            <FieldDescription id="tema-principal-ayuda">El botón principal, los enlaces y el aro del foco.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="tema-segundo">Segundo color</FieldLabel>
            <ColorField id="tema-segundo" value={typed.secondary} placeholder={theme.primary} onChange={(c) => setColor('secondary', c)} aria-describedby="tema-segundo-ayuda" />
            <FieldDescription id="tema-segundo-ayuda">«En curso» y las burbujas del agente. Vacío, el principal.</FieldDescription>
          </Field>
          {(Object.entries(CHOICES) as [Choice, (typeof CHOICES)[Choice]][]).map(([key, { label, first, options }]) => (
            <Field key={key}>
              <FieldLabel htmlFor={`tema-${key}`}>{label}</FieldLabel>
              <Select value={theme[key] ?? first} onValueChange={(value) => use({ ...theme, [key]: value })}>
                <SelectTrigger id={`tema-${key}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {Object.entries(options).map(([value, name]) => (
                      <SelectItem key={value} value={value}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          ))}
        </FieldGroup>
        {byHand > 0 && (
          <div className="flex flex-col items-start gap-2 text-sm">
            <p>Colores puestos a mano: {byHand}. Ganan a los de arriba.</p>
            <Button variant="outline" size="sm" onClick={() => use({ ...theme, light: undefined, dark: undefined })}>
              Quitar
            </Button>
          </div>
        )}
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-medium">¿Se lee?</h2>
          <Problems problems={checkTheme(theme)} onPrimary={(primary) => replace({ ...theme, primary })} />
        </section>
        <div className="flex flex-wrap gap-2">
          <CopyButton value={JSON.stringify(theme, null, 2)} disabled={!named}>
            Copiar tema
          </CopyButton>
          <Paste onTheme={replace} />
        </div>
      </form>
      <div className="grid content-start gap-6 bg-muted p-6 xl:grid-cols-2">
        <ThemeSample name={theme.name} look={JSON.stringify(theme)} />
        {theme.modes !== 'light' && <ThemeSample name={theme.name} look={JSON.stringify(theme)} dark />}
      </div>
    </div>
  );
}
