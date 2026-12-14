import type { Meta, StoryObj } from '@storybook/react';
import { AssistantComposer, AssistantVoiceBar } from '@autonexhub/react';
import { fakeVoice } from '../voice-mocks';

const meta: Meta<typeof AssistantComposer> = {
  title: '2-Molecules/AssistantComposer',
  component: AssistantComposer,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Caja de chat del asistente: `Textarea` auto-crecible de 1 a 4 líneas, botón de enviar redondo (ArrowUp) activo solo con texto. Enter envía; Shift+Enter salta línea. Textos con `labels` (`placeholder`, `send`).\n\n**Dictado (`voice`)**: micro dentro de la caja, a la izquierda de enviar (estilo ChatGPT/Claude). Al pulsarlo la caja pasa a la barra de dictado: ondas con el volumen real del micro, tiempo, ✕ descarta y ✓ transcribe. El texto vuelve a la caja para revisarlo (nunca se envía solo). Corte a los 60 s. La app aporta un `AssistantVoiceController` (`start`, `stop` → texto, `cancel`, `level` 0–1).',
      },
    },
  },
  decorators: [(Story) => <div className="w-[560px] max-w-full"><Story /></div>],
  args: { onSend: (q) => alert(`Enviado: ${q}`) },
};
export default meta;
type Story = StoryObj<typeof AssistantComposer>;

export const Default: Story = {};
export const Deshabilitado: Story = {
  name: 'Deshabilitado (el asistente responde)',
  args: { disabled: true },
};
export const TextosPersonalizados: Story = {
  args: { labels: { placeholder: 'Ask me anything…', send: 'Send' } },
};

export const ConDictado: Story = {
  name: 'Con dictado (micro en la caja)',
  args: { voice: fakeVoice() },
};
export const DictadoSinMicro: Story = {
  name: 'Dictado: sin permiso de micro',
  args: { voice: fakeVoice(undefined, 'start') },
};
export const DictadoSinTexto: Story = {
  name: 'Dictado: no se oyó nada',
  args: { voice: fakeVoice(undefined, 'stop') },
};

const wave = Array.from({ length: 40 }, (_, i) => Math.abs(Math.sin(i / 2.3)) * (0.4 + 0.6 * Math.abs(Math.sin(i / 7))));
/** La barra sola (lo que ocupa la caja mientras se habla). */
export const BarraGrabando: Story = {
  name: 'Barra de dictado: grabando',
  render: () => (
    <div className="rounded-2xl border border-border bg-card px-4 py-3 shadow-elev">
      <AssistantVoiceBar state="recording" levels={wave} seconds={7} onCancel={() => undefined} onStop={() => undefined} />
    </div>
  ),
};
export const BarraTranscribiendo: Story = {
  name: 'Barra de dictado: transcribiendo',
  render: () => (
    <div className="rounded-2xl border border-border bg-card px-4 py-3 shadow-elev">
      <AssistantVoiceBar state="transcribing" levels={[]} seconds={0} onCancel={() => undefined} onStop={() => undefined} />
    </div>
  ),
};
