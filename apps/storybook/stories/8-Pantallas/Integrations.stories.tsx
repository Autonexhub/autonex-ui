import type { Meta, StoryObj } from '@storybook/react-vite';
import { KeyIcon } from '@phosphor-icons/react';
import {
  Button, IntegrationCard, IntegrationCardSkeleton, IntegrationDetailHeader, IntegrationPrompt, Item, ItemContent, ItemMedia, ItemTitle, ServiceIcon, type ServiceName,
} from '@autonexhub/react';

const meta: Meta = {
  title: 'Pantallas de Marta/Integrations',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Los servicios externos que se conectan a Autonex. Cada uno tiene tres estados: «Conectado», «Sin conectar» y «Error»; la cuenta, la última sincronización, quién lo gestiona o el motivo del error van en gris debajo. Su icono, `ServiceIcon`, va siempre a la izquierda del nombre. Sobre `Item`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;
const noop = () => {};

export const Catalogo: Story = {
  name: 'Catálogo',
  render: () => (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <IntegrationCard name="Fathom" description="Graba tus reuniones y trae resumen y transcripción a cada candidato." service="fathom"
        state="connected" account="ana@example.com" meta="Sincronizado hace 12 min" onOpen={noop} />
      <IntegrationCard name="Google Calendar" description="Tus reuniones en tu calendario y tus huecos libres para reservar." service="google-calendar"
        state="disconnected" onOpen={noop} />
      <IntegrationCard name="WhatsApp" description="Números de WhatsApp Business de tu organización." service="whatsapp"
        state="error" error="El acceso caducó el 20 de diciembre. Vuelve a conectar." onOpen={noop} />
    </div>
  ),
};

export const Cargando: Story = {
  render: () => <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <IntegrationCardSkeleton key={i} />)}</div>,
};

export const CabeceraDePagina: Story = {
  name: 'Cabecera de su página',
  render: () => (
    <IntegrationDetailHeader name="Fathom" description="Graba tus reuniones y trae resumen, tareas y transcripción a la ficha de cada candidato."
      service="fathom" state="connected" account="ana@example.com"
      actions={<><Button variant="outline" size="sm">Probar conexión</Button><Button variant="outline" size="sm">Desconectar</Button></>} />
  ),
};

export const AvisoParaConectar: Story = {
  name: 'Aviso para conectar',
  render: () => (
    <IntegrationPrompt service="fathom" title="Conecta Fathom para ver aquí las entrevistas grabadas"
      description="Resumen, tareas y transcripción de cada entrevista, en la actividad del candidato." actionLabel="Conectar Fathom" onAction={noop} />
  ),
};

const SERVICIOS: Record<ServiceName, string> = {
  google: 'Google',
  'google-calendar': 'Google Calendar',
  'google-drive': 'Google Drive',
  fathom: 'Fathom',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  holded: 'Holded',
  stripe: 'Stripe',
  hubspot: 'HubSpot',
  claude: 'Claude',
  livekit: 'LiveKit',
  elevenlabs: 'ElevenLabs',
  zadarma: 'Zadarma',
  n8n: 'n8n',
  'amazon-ses': 'Amazon SES',
  cloudflare: 'Cloudflare',
};

/** `ServiceIcon`. Un cuadrado blanco, también en oscuro. Lo que no tiene logotipo lleva dentro un icono. */
export const Iconos: Story = {
  render: () => (
    <div className="grid gap-x-3 sm:grid-cols-2 lg:grid-cols-4">
      {(Object.keys(SERVICIOS) as ServiceName[]).map((service) => (
        <Item key={service}>
          <ItemMedia><ServiceIcon service={service} /></ItemMedia>
          <ItemContent><ItemTitle>{SERVICIOS[service]}</ItemTitle></ItemContent>
        </Item>
      ))}
      <Item>
        <ItemMedia><ServiceIcon><KeyIcon /></ServiceIcon></ItemMedia>
        <ItemContent><ItemTitle>API propia</ItemTitle></ItemContent>
      </Item>
    </div>
  ),
};
