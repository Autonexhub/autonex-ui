import { Unstyled } from '@storybook/addon-docs/blocks';
import { cn, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@autonexhub/react';

const Sample = ({ token, dark }: { token: string; dark?: boolean }) => (
  <span className={cn('inline-flex rounded-lg border bg-background p-1.5', dark && 'dark')}>
    <span className="size-7 rounded-md ring-1 ring-foreground/10" style={{ background: `var(${token})` }} />
  </span>
);

/** Colores del tema, en claro y en oscuro. Salen del propio tema: aquí no se copia ningún valor. */
export const Colors = ({ tokens }: { tokens: Record<string, string> }) => (
  <Unstyled>
    <Table className="my-4 text-foreground">
      <TableHeader>
        <TableRow>
          <TableHead className="w-0">Claro</TableHead>
          <TableHead className="w-0">Oscuro</TableHead>
          <TableHead className="w-0">Nombre</TableHead>
          <TableHead>Para qué</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Object.entries(tokens).map(([name, use]) => (
          <TableRow key={name}>
            <TableCell>
              <Sample token={`--${name}`} />
            </TableCell>
            <TableCell>
              <Sample token={`--${name}`} dark />
            </TableCell>
            <TableCell className="font-mono text-xs">{name}</TableCell>
            <TableCell className="whitespace-normal text-muted-foreground">{use}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </Unstyled>
);

/** Cada estilo de letra escrito con sus propias clases. */
export const TypeScale = ({ styles }: { styles: [text: string, className: string, size: string][] }) => (
  <Unstyled>
    <Table className="my-4 text-foreground">
      <TableHeader>
        <TableRow>
          <TableHead>Estilo</TableHead>
          <TableHead>Clases</TableHead>
          <TableHead>Tamaño y peso</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {styles.map(([text, className, size]) => (
          <TableRow key={text}>
            <TableCell className="whitespace-normal">
              <span className={className}>{text}</span>
            </TableCell>
            <TableCell className="font-mono text-xs whitespace-normal">{className}</TableCell>
            <TableCell className="text-muted-foreground">{size}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </Unstyled>
);

/** Las esquinas del tema, de menos a más redondas. */
export const Radii = ({ radii }: { radii: [className: string, use: string][] }) => (
  <Unstyled>
    <div className="my-4 grid grid-cols-2 gap-4 text-foreground sm:grid-cols-4">
      {radii.map(([className, use]) => (
        <figure key={className} className="flex flex-col gap-2">
          <div className={cn('h-20 border bg-muted', className)} />
          <figcaption>
            <p className="font-mono text-xs">{className}</p>
            <p className="text-xs text-muted-foreground">{use}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  </Unstyled>
);
