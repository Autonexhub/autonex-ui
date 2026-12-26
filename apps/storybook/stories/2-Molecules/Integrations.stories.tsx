import type { Meta, StoryObj } from '@storybook/react';
import { CalendarBlank, ChatCircle, Microphone, Robot, VideoCamera, Coins } from '@phosphor-icons/react';
import {
  Button, IntegrationCard, IntegrationCardSkeleton, IntegrationDetailHeader, IntegrationPrompt, IntegrationStatusBadge,
} from '@autonexhub/react';

/**
 * Integrations — Marta › Integraciones: one card per third-party service with its status, the header of a service's
 * page, and the compact «Conecta X» prompt any screen shows when it needs a service (it opens that service's page,
 * already selected, and comes back).
 */
const meta: Meta = { title: '2-Molecules/Integrations', tags: ['autodocs'], parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;
const noop = () => {};

export const Estados: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      {(['connected', 'disconnected', 'error', 'platform', 'unconfigured'] as const).map((s) => <IntegrationStatusBadge key={s} state={s} />)}
    </div>
  ),
};

export const Catalogo: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <IntegrationCard name="Fathom" description="Graba tus reuniones y trae resumen y transcripción a cada candidato." icon={<VideoCamera />}
        state="connected" account="ana@example.com" meta="Sincronizado hace 12 min" onOpen={noop} />
      <IntegrationCard name="Google Calendar" description="Tus reuniones en tu calendario y tus huecos libres para reservar." icon={<CalendarBlank />}
        state="disconnected" onOpen={noop} />
      <IntegrationCard name="WhatsApp" description="Números de WhatsApp Business de tu organización." icon={<ChatCircle />}
        state="error" error="El token de Meta caducó el 20/12. Vuelve a conectar." onOpen={noop} />
      <IntegrationCard name="LiveKit" description="Llamadas de los agentes de voz." icon={<Microphone />} state="platform" onOpen={noop} />
      <IntegrationCard name="Claude (MCP)" description="Usa Marta desde Claude con tu clave personal." icon={<Robot />}
        state="connected" meta="2 claves activas · usada hoy" onOpen={noop} />
      <IntegrationCard name="Holded" description="Facturas y contactos para Finanzas." icon={<Coins />} state="unconfigured" onOpen={noop} />
    </div>
  ),
};

export const Cargando: Story = {
  render: () => <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{[1, 2, 3].map((i) => <IntegrationCardSkeleton key={i} />)}</div>,
};

export const NombreLargoEnMovil: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => (
    <div className="max-w-[360px]">
      <IntegrationCard name="Google Drive (base de conocimiento de la organización)" description="Documentos que el agente usa para responder; se sincronizan cada noche desde la carpeta elegida."
        icon={<CalendarBlank />} state="connected" account="una-cuenta-con-un-nombre-muy-largo@organizacion-ejemplo.es" meta="hace 3 h" onOpen={noop} />
    </div>
  ),
};

export const CabeceraDePagina: Story = {
  render: () => (
    <IntegrationDetailHeader name="Fathom" description="Graba tus reuniones y trae resumen, tareas y transcripción a la ficha de cada candidato."
      icon={<VideoCamera />} state="connected" account="ana@example.com"
      actions={<><Button variant="outline" size="sm">Probar conexión</Button><Button variant="outline" size="sm">Desconectar</Button></>} />
  ),
};

export const AvisoParaConectar: Story = {
  render: () => (
    <IntegrationPrompt icon={<VideoCamera />} title="Conecta Fathom para ver aquí las entrevistas grabadas"
      description="Resumen, tareas y transcripción de cada entrevista, en la actividad del candidato." actionLabel="Conectar Fathom" onAction={noop} />
  ),
};
