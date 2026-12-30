import type { Meta, StoryObj } from '@storybook/react-vite';
import { AssistantComposer } from '@autonexhub/react';
import { fakeVoice } from '../voice-mocks';

const meta: Meta<typeof AssistantComposer> = {
  title: 'Mensajes y Rambo/AssistantChat',
  component: AssistantComposer,
  tags: ['autodocs'],
  parameters: {
    docs: {
      // El dictado se enseña pulsando el micro al abrir la página.
      story: { autoplay: true },
      description: {
        component:
          'La caja de escribir de Rambo IA, con el Prompt Input de shadcn: crece con el texto y se envía con la flecha o con Enter (Shift+Enter salta de línea).\n\nCon `voice`, se puede dictar: la caja enseña las ondas del micro y el tiempo, ✕ descarta y ✓ transcribe. El texto vuelve a la caja para revisarlo, nunca se envía solo. Se corta a los 60 s. La app aporta un `AssistantVoiceController` (`start`, `stop`, `cancel` y `level`).',
      },
    },
  },
  decorators: [(Story) => <div className="w-[560px] max-w-full"><Story /></div>],
  args: { onSend: (q) => alert(`Enviado: ${q}`), voice: fakeVoice() },
};
export default meta;
type Story = StoryObj<typeof AssistantComposer>;

const pulsa = (el: HTMLElement, boton: string) => el.querySelector<HTMLElement>(`[aria-label="${boton}"]`)?.click();
const dicta: Story['play'] = ({ canvasElement }) => pulsa(canvasElement, 'Dictar');

export const AssistantComposerPorDefecto: Story = { name: 'AssistantComposer: por defecto' };

export const AssistantComposerMientrasResponde: Story = { name: 'AssistantComposer: mientras responde', args: { disabled: true } };

export const AssistantComposerDictando: Story = { name: 'AssistantComposer: dictando', play: dicta };

export const AssistantComposerTranscribiendo: Story = {
  name: 'AssistantComposer: transcribiendo',
  args: { voice: { ...fakeVoice(), stop: () => new Promise(() => undefined) } },
  play: async (context) => {
    await dicta(context);
    setTimeout(() => pulsa(context.canvasElement, 'Listo'), 100);
  },
};

export const AssistantComposerSinPermisoDeMicro: Story = {
  name: 'AssistantComposer: sin permiso de micro',
  args: { voice: fakeVoice(undefined, 'start') },
  play: dicta,
};
