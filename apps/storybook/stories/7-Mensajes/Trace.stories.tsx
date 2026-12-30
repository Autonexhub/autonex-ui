import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  CodeBlock,
  CodeBlockContent,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@autonexhub/react';
import { CalendarBlank, MagnifyingGlass, PaperPlaneTilt, WarningCircle } from '@phosphor-icons/react';

const meta: Meta<typeof Trace> = {
  title: 'Mensajes y Rambo/AssistantChat',
  component: Trace,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Los pasos que da el asistente: qué ha consultado, cuánto ha tardado y qué ha fallado. Cada paso es una línea y se despliega si tiene detalle. `status` puede ser `running`, `error` o `pending`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Trace>;

export const TraceDefault: Story = {
  name: 'Trace: pasos',
  render: () => (
    <Trace className="max-w-md">
      <TraceLine>
        <TraceIcon><MagnifyingGlass /></TraceIcon>
        <TraceTitle>Ha buscado al contacto</TraceTitle>
        <TraceDescription>0,4 s</TraceDescription>
      </TraceLine>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon><CalendarBlank /></TraceIcon>
            <TraceTitle>Ha consultado la agenda</TraceTitle>
            <TraceDescription>1,2 s</TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm">
            <CodeBlockContent>{'{\n  "centro": "Chamberí",\n  "huecos": ["10:00", "17:30"]\n}'}</CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  ),
};

export const TraceEstados: Story = {
  name: 'Trace: estados',
  render: () => (
    <Trace className="max-w-md">
      <TraceLine status="running">
        <TraceIcon><CalendarBlank /></TraceIcon>
        <TraceTitle className="shimmer">Reservando la cita</TraceTitle>
      </TraceLine>
      <TraceLine status="error">
        <TraceIcon><WarningCircle /></TraceIcon>
        <TraceTitle>No se ha podido reservar</TraceTitle>
      </TraceLine>
      <TraceLine status="pending">
        <TraceIcon><PaperPlaneTilt /></TraceIcon>
        <TraceTitle>Enviar la confirmación</TraceTitle>
      </TraceLine>
    </Trace>
  ),
};
