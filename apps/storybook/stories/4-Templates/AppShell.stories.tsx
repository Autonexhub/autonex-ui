import type { Meta, StoryObj } from '@storybook/react';
import { AssistantSidePanel, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@autonexhub/react';
import { AppShellFrame } from './AppShellFrame';
import { hilo, TURNOS } from '../assistant-mocks';

const noop = () => undefined;

const CONVERSACIONES = [
  ['María López', 'Quiere cambiar su cita del jueves', '14:32'],
  ['Carlos Ruiz', 'Pregunta el precio del bono de diez sesiones', '13:45'],
  ['Ana Martínez', 'Pide hablar con una persona', '12:15'],
  ['Pedro García', 'Confirma la reserva de las 18:00', '11:30'],
  ['Lucía Ferrer', 'Quiere saber el horario del sábado', '10:58'],
];

const Pagina = () => (
  <div className="flex flex-col gap-6 p-6">
    <div className="flex flex-col gap-1">
      <h1 className="text-xl font-semibold tracking-tight">Conversaciones</h1>
      <p className="text-sm text-muted-foreground">Lo que han hablado hoy tus clientes con el agente.</p>
    </div>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Cliente</TableHead>
          <TableHead>De qué han hablado</TableHead>
          <TableHead className="text-right">Hora</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {CONVERSACIONES.map(([cliente, tema, hora]) => (
          <TableRow key={cliente}>
            <TableCell className="font-medium">{cliente}</TableCell>
            <TableCell className="text-muted-foreground">{tema}</TableCell>
            <TableCell className="text-right tabular-nums">{hora}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

const meta: Meta<typeof AppShellFrame> = {
  title: '4-Templates/AppShell',
  component: AppShellFrame,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      story: { inline: false, height: '720px' },
      description: {
        component: `
El armazón de la app: \`AppShell\` con sus piezas, todas sobre el \`Sidebar\` original de shadcn. Aquí funciona de verdad:
cambia de área, pliega la lista, fija la barra o abre Rambo.

- **\`RealmRail\`**, la barra de iconos: organización, áreas, contextos de trabajo y, abajo, Buscar, Rambo y el usuario.
  Se despliega por encima al pasar el ratón; con la chincheta se queda abierta.
- **\`SidebarShell\`**, la lista de módulos del área. Se pliega con el botón de la cabecera o con Ctrl+B (⌘B en Mac).
- **La página**, en su tarjeta, con la miga arriba. Es lo único que se desplaza. Las páginas a toda altura (bandeja,
  tablero) usan \`h-full\`, nunca \`100vh\`.
- **Rambo** (\`assistantPanel\`), a la derecha: hace sitio, no tapa.

En el móvil no hay barra de iconos: el botón de la cabecera abre la lista como un panel y se cierra al ir a una página.
        `,
      },
    },
  },
  args: { children: <Pagina /> },
};

export default meta;
type Story = StoryObj<typeof AppShellFrame>;

export const Completo: Story = {};

export const BarraFijada: Story = {
  name: 'Con la barra fijada, en una ficha',
  args: { area: 'crm', page: 'Contactos', entity: 'Lucía Ferrer', railPinned: true, children: null },
};

export const ListaPlegada: Story = {
  name: 'Con la lista plegada',
  args: { open: false },
};

export const ConRambo: Story = {
  name: 'Con Rambo abierto',
  args: {
    open: false,
    assistantOpen: true,
    assistantPanel: (close) => (
      <AssistantSidePanel
        orgName="Joyas y Sangría"
        active
        messages={hilo(TURNOS.busca)}
        onSend={noop}
        onReset={noop}
        onOpenChats={noop}
        onClose={close}
      />
    ),
  },
};
