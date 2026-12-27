import type { Meta, StoryObj } from '@storybook/react';
import { AssistantSidePanel } from '@autonexhub/react';
import { AppShellFrame } from './AppShellFrame';
import { ConversationsPage } from './ConversationsPage';
import { hilo, TURNOS } from '../assistant-mocks';

const noop = () => undefined;

const meta: Meta<typeof AppShellFrame> = {
  title: 'Estructura/AppShell',
  component: AppShellFrame,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      story: { inline: false, height: '720px' },
      description: {
        component: `
El armazón de la app: las barras y Rambo se apoyan en el gris y la página es la única tarjeta blanca. Aquí funciona de
verdad: cambia de sección, pliega la segunda barra o abre Rambo.

- **\`AppSidebar\`**, las dos barras: las secciones y, si la sección tiene tres páginas o más, sus páginas.
- **La miga** dice dónde estás y deja cambiar de organización y, en Agentes, de agente. Con la segunda barra plegada, a su
  izquierda sale el botón que la abre.
- **Las acciones** (\`actions\`), siempre a la derecha y en este orden: buscar, probar, publicar y Rambo.
- **La página** es lo único que se desplaza. Las páginas a toda altura (bandeja, tablero) usan \`h-full\`, nunca \`100vh\`.
- **Rambo** (\`assistantPanel\`) hace sitio, no tapa. La app pliega la segunda barra al abrirlo y la devuelve al cerrarlo.

En el móvil, el botón de la cabecera abre las dos barras en un panel, que se cierra al ir a una página.
        `,
      },
    },
  },
  args: { children: <ConversationsPage /> },
};

export default meta;
type Story = StoryObj<typeof AppShellFrame>;

export const Completo: Story = {};

export const ListaPlegada: Story = {
  name: 'Con la segunda barra plegada',
  args: { page: 'Contactos', entity: 'Lucía Ferrer', open: false, children: undefined },
};

export const Ajustes: Story = {
  args: { page: 'Equipo', children: undefined },
};

export const VariosAgentes: Story = {
  name: 'Con varios agentes',
  args: { page: 'Base de conocimientos', agents: true, children: undefined },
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
