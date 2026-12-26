import type { Meta, StoryObj } from '@storybook/react';
import { AssistantSidePanel } from '@autonexhub/react';
import { AppShellFrame } from './AppShellFrame';
import { ConversationsPage } from './ConversationsPage';
import { hilo, TURNOS } from '../assistant-mocks';

const noop = () => undefined;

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
  args: { children: <ConversationsPage /> },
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
        orgName="Gimnasio Norte"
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
