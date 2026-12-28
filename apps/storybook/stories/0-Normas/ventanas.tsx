import type { ReactNode } from 'react';
import { CheckCircleIcon, XCircleIcon } from '@phosphor-icons/react';
import { Badge, cn } from '@autonexhub/react';

const Line = ({ className }: { className?: string }) => <span className={cn('block h-1.5 rounded-full bg-muted-foreground/25', className)} />;
const Action = () => <span className="block h-3 w-9 rounded-full bg-primary" />;
const Input = () => <span className="block h-3.5 rounded-full bg-muted" />;

const ROWS = ['w-2/5', 'w-1/2', 'w-1/3', 'w-2/5', 'w-1/2'];

/** Una página en pequeño, con su lista. `active` es la fila abierta. */
function Page({ active, children }: { active?: number; children?: ReactNode }) {
  return (
    <div aria-hidden="true" className="relative h-48 overflow-hidden rounded-2xl border bg-background">
      <div className="flex flex-col gap-1 p-3">
        <Line className="mb-2 h-2.5 w-1/4 bg-muted-foreground/40" />
        {ROWS.map((width, i) => (
          <div key={i} className={cn('flex h-6.5 items-center border-b px-2', i === active && 'bg-muted')}>
            <Line className={width} />
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}

const PIECES = {
  window: (
    <Page>
      <div className="absolute inset-0 grid place-items-center bg-black/30">
        <div className="flex w-3/5 max-w-52 flex-col gap-2 rounded-2xl bg-popover p-3 shadow-xl">
          <Line className="h-2 w-1/2 bg-foreground/70" />
          <Input />
          <Input />
          <div className="flex justify-end gap-1.5 pt-1">
            <span className="block h-3 w-8 rounded-full border" />
            <Action />
          </div>
        </div>
      </div>
    </Page>
  ),
  panel: (
    <Page active={1}>
      <div className="absolute inset-y-1.5 right-1.5 flex w-[44%] flex-col rounded-2xl border bg-popover shadow-lg">
        <div className="border-b p-2.5">
          <Line className="h-2 w-1/2 bg-foreground/70" />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-2.5">
          <Line className="w-1/3" />
          <Input />
          <Line className="w-1/4" />
          <Input />
          <Input />
        </div>
        <div className="flex justify-end gap-1.5 border-t p-2">
          <span className="block h-3 w-8 rounded-full border" />
          <Action />
        </div>
      </div>
    </Page>
  ),
  menu: (
    <Page active={1}>
      <span className="absolute top-[68px] right-4 flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1 rounded-full bg-foreground/70" />
        ))}
      </span>
      <div className="absolute top-20 right-4 flex w-28 flex-col gap-2.5 rounded-2xl border bg-popover p-3 shadow-lg">
        <Line className="w-1/2 bg-foreground/50" />
        <Line className="w-3/4 bg-foreground/50" />
        <Line className="w-2/5 bg-destructive/70" />
      </div>
    </Page>
  ),
  page: (
    <div aria-hidden="true" className="flex h-48 flex-col gap-3 overflow-hidden rounded-2xl border bg-background p-3">
      <div className="flex items-center justify-between">
        <Line className="h-2.5 w-1/4 bg-foreground/70" />
        <Action />
      </div>
      <div className="grid flex-1 grid-cols-[1fr_2fr] gap-3">
        <div className="flex flex-col gap-2.5">
          <Input />
          <Input />
          <Input />
        </div>
        <div className="flex flex-col gap-2.5 rounded-2xl bg-muted p-3">
          <Line className="w-1/2" />
          <Line className="w-4/5" />
          <Line className="w-3/5" />
        </div>
      </div>
    </div>
  ),
};

interface ChoiceProps {
  piece: keyof typeof PIECES;
  name: string;
  /** Cuándo toca, en pocas palabras. */
  when: string;
  examples: string[];
}

/** Una de las opciones: su dibujo, cuándo toca y de qué se usa. */
export function Choice({ piece, name, when, examples }: ChoiceProps) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border bg-card p-4 text-card-foreground">
      {PIECES[piece]}
      <div className="flex flex-col gap-1 px-1">
        <p className="text-xl font-semibold tracking-tight">{name}</p>
        <p className="text-base">{when}</p>
      </div>
      <div className="flex flex-wrap gap-1.5 px-1 pb-1">
        {examples.map((example) => (
          <Badge key={example} variant="secondary">
            {example}
          </Badge>
        ))}
      </div>
    </div>
  );
}

export const Choices = ({ children }: { children: ReactNode }) => (
  <div className="sb-unstyled my-6 grid gap-4 font-sans text-foreground sm:grid-cols-2">{children}</div>
);

/** Una caja con texto de verdad, para los ejemplos que se leen. */
function Box({ title, actions, danger, className, children }: { title: string; actions?: [string, string]; danger?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-2 rounded-2xl border bg-popover p-3 text-xs text-popover-foreground shadow-lg', className)}>
      <p className="font-medium">{title}</p>
      {children}
      {actions && (
        <div className="mt-auto flex justify-end gap-1.5 pt-1">
          <span className="rounded-full border px-2 py-0.5">{actions[0]}</span>
          <span className={cn('rounded-full px-2 py-0.5', danger ? 'bg-destructive/10 text-destructive' : 'bg-primary text-primary-foreground')}>{actions[1]}</span>
        </div>
      )}
    </div>
  );
}

const Veil = ({ children }: { children: ReactNode }) => <div className="absolute inset-0 grid place-items-center bg-black/30">{children}</div>;
const SIDE = 'absolute inset-y-1.5 right-1.5 w-1/2';
const Fields = ({ count }: { count: number }) => Array.from({ length: count }, (_, i) => <Input key={i} />);
const Talk = () => (
  <>
    <span className="block h-4 w-3/4 rounded-full bg-muted" />
    <span className="block h-4 w-2/3 self-end rounded-full bg-brand-soft" />
    <span className="block h-4 w-1/2 rounded-full bg-muted" />
  </>
);

const PAIRS: { rule: string; yes: [string, ReactNode]; no: [string, ReactNode] }[] = [
  {
    rule: 'Ver una conversación',
    yes: ['En un panel: la lista sigue a mano y se pasa a la siguiente.', <Page active={1}><Box title="Anna Puig" className={SIDE}><Talk /></Box></Page>],
    no: ['En una ventana: tapa la lista y hay que cerrarla para ver otra.', <Page><Veil><Box title="Anna Puig" className="w-3/5"><Talk /></Box></Veil></Page>],
  },
  {
    rule: 'Añadir a alguien al equipo',
    yes: ['Más de 4 campos, en un panel. Los botones siempre se ven.', <Page><Box title="Añadir a alguien" actions={['Cancelar', 'Enviar']} className={SIDE}><Fields count={4} /></Box></Page>],
    no: ['En una ventana no cabe: los botones se quedan fuera.', <Page><Veil><Box title="Añadir a alguien" className="mt-6 h-56 w-3/5 self-start"><Fields count={9} /></Box></Veil></Page>],
  },
  {
    rule: 'Eliminar un contacto',
    yes: ['El título dice qué se elimina, y el botón repite el verbo en rojo.', <Page><Veil><Box title="¿Eliminar a Marta Vidal?" actions={['Cancelar', 'Eliminar']} danger className="w-3/4"><p className="text-muted-foreground">No se puede deshacer.</p></Box></Veil></Page>],
    no: ['No se sabe qué va a pasar ni qué se acepta.', <Page><Veil><Box title="¿Estás seguro?" actions={['No', 'Aceptar']} className="w-3/4"><p className="text-muted-foreground">Confirma la acción.</p></Box></Veil></Page>],
  },
  {
    rule: 'Editar desde un panel abierto',
    yes: ['Se edita en el mismo panel.', <Page active={1}><Box title="Editar a Nora Gil" actions={['Cancelar', 'Guardar']} className={SIDE}><Fields count={3} /></Box></Page>],
    no: ['Otra ventana encima: dos cosas abiertas y dos que cerrar.', <Page active={1}><Box title="Nora Gil" className={SIDE}><Fields count={3} /></Box><Veil><Box title="Editar a Nora Gil" actions={['Cancelar', 'Guardar']} className="w-3/5"><Fields count={2} /></Box></Veil></Page>],
  },
];

/** Cada norma, bien y mal hecha. */
export const YesNo = () => (
  <div className="sb-unstyled my-6 flex flex-col gap-4 font-sans text-foreground">
    {PAIRS.map(({ rule, yes, no }) => (
      <div key={rule} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 text-card-foreground">
        <p className="px-1 text-base font-medium">{rule}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {[yes, no].map(([why, drawing], i) => (
            <div key={why} className="flex flex-col gap-3">
              {drawing}
              <p className="flex gap-2 px-1 text-sm">
                {i === 0 ? (
                  <CheckCircleIcon weight="fill" className="size-5 shrink-0 text-success" />
                ) : (
                  <XCircleIcon weight="fill" className="size-5 shrink-0 text-destructive" />
                )}
                <span>
                  <strong className="font-medium">{i === 0 ? 'Así sí.' : 'Así no.'}</strong> {why}
                </span>
              </p>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);
