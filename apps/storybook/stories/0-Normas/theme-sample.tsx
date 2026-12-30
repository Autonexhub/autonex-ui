import { ChatsCircleIcon, GaugeIcon, UsersIcon } from '@phosphor-icons/react';
import {
  Badge,
  BarChart,
  Bubble,
  BubbleContent,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  cn,
  Field,
  FieldLabel,
  Input,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@autonexhub/react';

const MENU = [
  { name: 'Inicio', Icon: GaugeIcon },
  { name: 'Conversaciones', Icon: ChatsCircleIcon },
  { name: 'Clientes', Icon: UsersIcon },
];
const ROWS = [
  { name: 'Lucía Ferrer', state: 'Confirmada', variant: 'success' },
  { name: 'Marc Soler', state: 'En curso', variant: 'info' },
  { name: 'Ana Prieto', state: 'Falta un dato', variant: 'warning' },
  { name: 'Joan Vidal', state: 'Cancelada', variant: 'destructive' },
] as const;
const VISITS = [
  { name: 'Lun', visits: 18 },
  { name: 'Mar', visits: 24 },
  { name: 'Mié', visits: 21 },
  { name: 'Jue', visits: 30 },
];

/** Una pantalla de muestra con el tema `muestra`. Con `look`, la gráfica se vuelve a pintar al cambiarlo. */
export function ThemeSample({ name, look, dark = false }: { name: string; look: string; dark?: boolean }) {
  const id = dark ? 'oscuro' : 'claro';
  return (
    <section
      data-brand="muestra"
      aria-label={dark ? 'En oscuro' : 'En claro'}
      className={cn('grid overflow-hidden rounded-2xl bg-sidebar font-sans text-sm text-foreground ring-1 ring-border sm:grid-cols-[10rem_minmax(0,1fr)]', dark && 'dark')}
    >
      <div className="flex flex-col gap-1 p-3 text-sidebar-foreground">
        <p className="truncate px-2 py-1 font-medium text-foreground">{name}</p>
        {MENU.map(({ name: item, Icon }, i) => (
          <span key={item} className={cn('flex items-center gap-2 rounded-2xl px-2 py-1.5', i === 1 && 'bg-sidebar-accent text-sidebar-accent-foreground')}>
            <Icon className="size-4 shrink-0" /> {item}
          </span>
        ))}
      </div>
      <div className="m-2 flex min-w-0 flex-col gap-4 rounded-2xl bg-background p-4 ring-1 ring-sidebar-border sm:ml-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-semibold tracking-tight">{dark ? 'En oscuro' : 'En claro'}</h2>
          <div className="flex gap-2">
            <Button variant="outline">Cancelar</Button>
            <Button>Guardar</Button>
          </div>
        </div>
        <Field>
          <FieldLabel htmlFor={`muestra-${id}`}>Correo</FieldLabel>
          <Input id={`muestra-${id}`} placeholder="hola@ejemplo.es" />
        </Field>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="flex items-center gap-2">
            <Switch defaultChecked aria-label="Avisos" /> Avisos
          </span>
          <span className="flex items-center gap-2">
            <Checkbox defaultChecked aria-label="Recordar" /> Recordar
          </span>
          <Button variant="link" className="px-0">
            Ver la ayuda
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Cita</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((row, i) => (
              <TableRow key={row.name} data-state={i === 1 ? 'selected' : undefined}>
                <TableCell>{row.name}</TableCell>
                <TableCell>
                  <Badge variant={row.variant}>{row.state}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex flex-col gap-2">
          <Bubble variant="muted">
            <BubbleContent>¿Tenéis hueco el jueves?</BubbleContent>
          </Bubble>
          <Bubble variant="agent" align="end">
            <BubbleContent>Sí, a las 17:00. ¿Te la reservo?</BubbleContent>
          </Bubble>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Visitas</CardTitle>
            <CardDescription>Las gráficas llevan los mismos colores en todas las marcas.</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart key={look} label="Visitas por día" index="name" data={VISITS} series={[{ key: 'visits', label: 'Visitas' }]} height={180} />
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
