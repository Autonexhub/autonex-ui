import type { Meta, StoryObj } from '@storybook/react-vite';
import { AssistantSidePanel, TooltipProvider } from '@autonexhub/react';
import { hilo, TURNOS } from '../assistant-mocks';
import { fakeVoice } from '../voice-mocks';

const noop = () => undefined;

/**
 * El panel lateral de Rambo IA. Los mensajes y sus estados son los de AssistantChat.
 */
const meta: Meta<typeof AssistantSidePanel> = {
  title: 'Mensajes y Rambo/AssistantChat',
  component: AssistantSidePanel,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
**Rambo IA a la derecha de todas las páginas con organización.** Mide 384 px, se apoya en el gris y estrecha la página.

- Se abre con el botón **Rambo IA** de la cabecera, que se va mientras está abierto, y se cierra con la X. Cada navegador recuerda
  si estaba abierto.
- Es el mismo asistente que la página de Rambo IA: al navegar recupera el chat abierto de la organización.
- No sale en la propia página de Rambo IA, sin organización ni en móvil (allí el botón lleva a la página).
- \`composerAddon\`: hueco bajo la caja para controles propios.
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <div className="flex h-[720px] justify-end bg-sidebar">
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
  args: {
    className: 'h-full w-96',
    orgName: 'Gimnasio Norte',
    messages: [],
    active: false,
    onSend: noop,
    onReset: noop,
    onOpenChats: noop,
    onClose: noop,
  },
};

export default meta;
type Story = StoryObj<typeof AssistantSidePanel>;

export const AssistantSidePanelReposo: Story = { name: 'AssistantSidePanel: en reposo', args: { voice: fakeVoice() } };

export const AssistantSidePanelConConversacion: Story = {
  name: 'AssistantSidePanel: con una conversación',
  args: {
    active: true,
    messages: hilo(TURNOS.busca, TURNOS.cambia),
    onRetry: noop,
    onProposal: noop,
  },
};

export const AssistantSidePanelSinOrganizacion: Story = {
  name: 'AssistantSidePanel: sin organización, no se puede escribir',
  args: { orgName: null },
};
