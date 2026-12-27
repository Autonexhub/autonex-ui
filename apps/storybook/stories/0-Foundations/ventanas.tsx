import type { ReactNode } from 'react';
import { Badge, cn } from '@autonexhub/react';

const Line = ({ className }: { className?: string }) => <span className={cn('block h-1.5 rounded-full bg-muted-foreground/25', className)} />;
const Action = () => <span className="block h-3 w-9 rounded-full bg-primary" />;
const Input = () => <span className="block h-3.5 rounded-full bg-muted" />;

const ROWS = ['w-2/5', 'w-1/2', 'w-1/3', 'w-2/5', 'w-1/2'];

/** Una página en pequeño, con su lista. `active` es la fila abierta. */
function Page({ active, children }: { active?: number; children?: ReactNode }) {
  return (
    <div aria-hidden="true" className="relative h-48 overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-col gap-1 p-3">
        <Line className="mb-2 h-2.5 w-1/4 bg-muted-foreground/40" />
        {ROWS.map((width, i) => (
          <div key={i} className={cn('flex h-6.5 items-center rounded-md border-b px-2', i === active && 'bg-muted')}>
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
        <div className="flex w-3/5 max-w-52 flex-col gap-2 rounded-xl bg-popover p-3 shadow-xl">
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
      <div className="absolute inset-y-1.5 right-1.5 flex w-[44%] flex-col rounded-lg border bg-popover shadow-lg">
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
      <div className="absolute top-20 right-4 flex w-28 flex-col gap-2.5 rounded-xl border bg-popover p-3 shadow-lg">
        <Line className="w-1/2 bg-foreground/50" />
        <Line className="w-3/4 bg-foreground/50" />
        <Line className="w-2/5 bg-destructive/70" />
      </div>
    </Page>
  ),
  page: (
    <div aria-hidden="true" className="flex h-48 flex-col gap-3 overflow-hidden rounded-xl border bg-background p-3">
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
        <div className="flex flex-col gap-2.5 rounded-lg bg-muted p-3">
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
