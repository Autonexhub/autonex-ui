import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import {
  AssistantChat,
  AssistantChatActions,
  AssistantChatsPanel,
  AssistantComposer,
  DEFAULT_ASSISTANT_CHAT_LABELS,
  TooltipProvider,
  type AssistantProposal,
  type AssistantStep,
  type AssistantThreadMessage,
} from '@autonexhub/react';
import { hilo, MOCK_CHATS, responde, TURNOS } from '../assistant-mocks';

const noop = () => undefined;

/** La página al entrar: saludo, la caja de escribir en el centro exacto y el aviso debajo. */
const HomeState = ({ onSend = noop, onOpenChats }: { onSend?: (q: string) => void; onOpenChats?: () => void }) => (
  <div className="relative flex min-h-full flex-col px-10 py-6">
    <AssistantChatActions className="absolute right-10 top-4 z-10" onOpenChats={onOpenChats} onNewChat={noop} showNewChat={false} />
    <div className="grid min-h-[560px] flex-1 grid-rows-[1fr_auto_1fr] items-center justify-items-center">
      <div className="flex flex-col items-center justify-end self-end pb-10">
        <h1 className="mb-4 text-center text-2xl font-normal tracking-tight text-foreground sm:text-4xl">
          Buenas tardes, <span className="font-medium">Joyas y Sangría</span>
        </h1>
        <p className="max-w-lg text-balance text-center text-sm text-muted-foreground">
          Versión beta: consulta conversaciones y métricas de tu organización.
        </p>
      </div>
      <div className="w-full max-w-[640px]">
        <AssistantComposer onSend={onSend} />
      </div>
      <p className="self-start pt-4 text-center text-xs text-muted-foreground">{DEFAULT_ASSISTANT_CHAT_LABELS.disclaimer}</p>
    </div>
  </div>
);

const meta: Meta<typeof AssistantChat> = {
  title: '4-Templates/AssistantChat',
  component: AssistantChat,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
Rambo IA con los patrones de shadcn para agentes ([AI Elements](https://ui.shadcn.com/docs/ai-elements)): su diseño y
sus animaciones, con nuestros textos.

- **Pasos** (Task): \`steps\` lleva las herramientas en el orden en que las usa y aquí salen en palabras. Abiertos
  mientras trabaja; al llegar la respuesta se pliegan solos.
- **Cambio que pide permiso** (Confirmation): \`proposal\` en el mensaje y \`onProposal\` para el sí o el no.
- **Duda** (Suggestion): \`options\` en el mensaje; la elegida se envía como respuesta.
- **Acciones** (Message): copiar siempre, reintentar en la última y los pulgares solo con \`onFeedback\`.
- **Fuentes** (Sources): \`results\`, plegado bajo la respuesta. Son enlaces.
- **Hilo** (Chat): la pregunta nueva entra desde abajo y se coloca arriba; la respuesta se escribe debajo sin mover lo
  que se está leyendo.

Todo se queda quieto para quien pide menos movimiento en su sistema. Los textos se cambian con \`labels\`.
        `,
      },
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <TooltipProvider>
        {/* La tarjeta de contenido; \`relative\` es el ancla del panel de Chats. */}
        <div className="relative overflow-y-auto bg-background" style={{ height: parameters.alto ?? 560 }}>
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
  args: { onSend: noop, onReset: noop },
};
export default meta;

type Story = StoryObj<typeof AssistantChat>;

export const Inicio: Story = {
  parameters: { alto: 720 },
  render: () => <HomeState />,
};

const [preguntaCubre] = hilo(TURNOS.cubre);

/** Los pasos dados y el que está dando. Antes del primero solo dice «Pensando». */
export const Trabajando: Story = {
  args: { messages: [preguntaCubre!], pending: true, steps: TURNOS.cubre[1].steps },
};

export const PideConfirmacion: Story = {
  name: 'Pide permiso para un cambio',
  args: { messages: hilo(TURNOS.cambia), onProposal: noop },
};

export const PreguntaUnaDuda: Story = {
  name: 'Pregunta una duda',
  args: { messages: hilo(TURNOS.duda) },
};

export const ConFuentes: Story = {
  name: 'Con lo que ha usado',
  args: {
    messages: hilo(TURNOS.busca),
    onRetry: noop,
    onFeedback: noop,
    onOpenResult: (r) => alert(`Navegaría a ${r.url}`),
  },
};

export const NoHaPodido: Story = {
  name: 'No ha podido responder',
  args: { messages: hilo(TURNOS.falla), onRetry: noop },
};

/** Todo junto y en marcha, contra respuestas de mentira. */
const Demo = () => {
  const [messages, setMessages] = useState<AssistantThreadMessage[]>([]);
  const [steps, setSteps] = useState<AssistantStep[]>([]);
  const [pending, setPending] = useState(false);

  const send = async (question: string, base = messages) => {
    setMessages([...base, { id: `u${base.length}`, role: 'user', content: question }]);
    setSteps([]);
    setPending(true);
    const respuesta = await responde(question, (step) => setSteps((prev) => [...prev, step]));
    setPending(false);
    setMessages((prev) => [...prev, { id: `a${base.length}`, role: 'assistant', question, ...respuesta }]);
  };

  const estado = (id: AssistantProposal['id'], status: AssistantProposal['status']) =>
    setMessages((prev) => prev.map((m) =>
      m.role === 'assistant' && m.proposal?.id === id ? { ...m, proposal: { ...m.proposal, status } } : m));

  const contesta = (proposal: AssistantProposal, confirmed: boolean) => {
    estado(proposal.id, confirmed ? 'running' : 'cancelled');
    if (confirmed) setTimeout(() => estado(proposal.id, 'confirmed'), 1500);
  };

  if (messages.length === 0) return <HomeState onSend={(q) => void send(q)} />;
  return (
    <AssistantChat
      messages={messages}
      pending={pending}
      steps={steps}
      onSend={(q) => void send(q)}
      onRetry={(q) => void send(q, messages.slice(0, -2))}
      onReset={() => setMessages([])}
      onProposal={contesta}
      onFeedback={noop}
      onRevealed={(id) => setMessages((prev) => prev.map((m) => (m.id === id && m.role === 'assistant' ? { ...m, revealed: true } : m)))}
      onOpenResult={(r) => alert(`Navegaría a ${r.url}`)}
    />
  );
};

export const Interactivo: Story = {
  parameters: {
    alto: 720,
    docs: {
      description: {
        story: 'Prueba «¿Quién puede cubrir a Marta el jueves?», después «Pon a Carlos en su clase» y «Cámbiale la clase a Marta». Con «llamadas» falla.',
      },
    },
  },
  render: () => <Demo />,
};

const ChatsPanelDemo = () => {
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [chats, setChats] = useState(MOCK_CHATS);
  const [activeId, setActiveId] = useState<string | number | null>('chat_1');

  return (
    <>
      <AssistantChat messages={hilo(TURNOS.busca)} onSend={noop} onReset={noop} onOpenChats={() => setOpen(true)} />
      <AssistantChatsPanel
        open={open}
        onOpenChange={setOpen}
        chats={chats.filter((c) => c.title.toLowerCase().includes(query.trim().toLowerCase()))}
        query={query}
        onQueryChange={setQuery}
        onRename={(id, title) => setChats((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)))}
        onDelete={(id) => setChats((prev) => prev.filter((c) => c.id !== id))}
        activeChatId={activeId}
        onSelect={(id) => {
          setActiveId(id);
          setOpen(false);
        }}
        onNewChat={() => {
          setActiveId(null);
          setOpen(false);
        }}
      />
    </>
  );
};

/** El historial, a la derecha: buscar, abrir, renombrar y borrar. */
export const PanelDeChats: Story = {
  name: 'Historial de chats',
  parameters: { alto: 640 },
  render: () => <ChatsPanelDemo />,
};
