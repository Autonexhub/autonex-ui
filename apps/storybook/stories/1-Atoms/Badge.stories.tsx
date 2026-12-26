import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import {
  Badge,
  BillingStatusBadge,
  ChannelBadge,
  DEFAULT_BILLING_STATUS_BADGE_LABELS,
  GateBadge,
  IntegrationStatusBadge,
  MandateStatus,
  MarginStatusBadge,
  RapVerdictBadge,
  ScoreBadge,
  ServiceReviewBadges,
  SeverityBadge,
  type BillingInvoiceStatus,
} from '@autonexhub/react';
import { CheckCircle, WarningCircle, XCircle } from '@phosphor-icons/react';

const meta: Meta<typeof Badge> = {
  title: '1-Atoms/Badge',
  component: Badge,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'destructive', 'outline', 'ghost', 'link', 'success', 'warning', 'info'],
      description: 'Estilo visual del badge',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'La única pieza para estados y etiquetas. Es el original de shadcn/ui con tres variantes añadidas: `success`, `warning` e `info`. ' +
          'Los estados de cada módulo (Cobros, integraciones, canales, calidad…) no tienen diseño propio: solo eligen la variante y el texto. ' +
          'Verde = bien, azul = en curso, ámbar = pendiente, rojo = error, gris = neutro o cerrado.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Badge>;

/** Un grupo de estados con su nombre. */
function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">{titulo}</p>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export const Default: Story = {
  name: 'Por defecto',
  args: { children: 'Etiqueta', variant: 'default' },
};

export const AllVariants: Story = {
  name: 'Todas las variantes',
  render: () => (
    <div className="flex flex-col gap-6">
      <Grupo titulo="Originales">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="ghost">Ghost</Badge>
        <Badge variant="link">Link</Badge>
      </Grupo>
      <Grupo titulo="Añadidas">
        <Badge variant="success">Success</Badge>
        <Badge variant="warning">Warning</Badge>
        <Badge variant="info">Info</Badge>
      </Grupo>
    </div>
  ),
};

export const WithIcons: Story = {
  name: 'Con iconos',
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success"><CheckCircle data-icon="inline-start" /> Activa</Badge>
      <Badge variant="warning"><WarningCircle data-icon="inline-start" /> Pendiente</Badge>
      <Badge variant="destructive"><XCircle data-icon="inline-start" /> Error</Badge>
    </div>
  ),
};

const FACTURAS: BillingInvoiceStatus[] = [
  'draft', 'issuing', 'issued', 'payment_pending', 'awaiting_transfer', 'paid', 'failed', 'disputed', 'refunded', 'cancelled',
];

/** Una etiqueta y, al lado, qué significa. */
function Significado({ etiqueta, children }: { etiqueta: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[9rem_1fr] items-start gap-3 text-sm">
      <div>{etiqueta}</div>
      <div className="text-muted-foreground">{children}</div>
    </div>
  );
}

const { below_minimum: MINIMO, ...BLOQUEOS } = DEFAULT_BILLING_STATUS_BADGE_LABELS.blockedReasons;

export const Cobros: Story = {
  name: 'Estados de Cobros',
  parameters: {
    docs: {
      description: {
        story: '`BillingStatusBadge` y `MandateStatus`. El motivo de un bloqueo sale al pasar el ratón por la etiqueta.',
      },
    },
  },
  render: () => (
    <div className="flex max-w-3xl flex-col gap-8">
      <Grupo titulo="Factura">
        {FACTURAS.map((s) => <BillingStatusBadge key={s} status={s} />)}
      </Grupo>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">Lo que cambia para el cliente (en disputa la ve como «Devuelta»; el resto, igual)</p>
        <Significado etiqueta={<BillingStatusBadge status="issued" audience="client" />}>
          En lugar de «Por revisar», «Emitiendo» o «Emitida»
        </Significado>
        <Significado etiqueta={<BillingStatusBadge status="awaiting_transfer" audience="client" />}>
          En lugar de «Esperando transferencia»
        </Significado>
        <Significado etiqueta={<BillingStatusBadge status="failed" audience="client" />}>
          En lugar de «Cobro fallido»
        </Significado>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">Factura bloqueada: en rojo si hay que arreglar algo, en ámbar si solo hay que esperar</p>
        <Significado etiqueta={<BillingStatusBadge status="draft" blocked="no_mandate" />}>
          <ul className="flex flex-col gap-1">
            {Object.values(BLOQUEOS).map((motivo) => <li key={motivo}>{motivo}</li>)}
          </ul>
        </Significado>
        <Significado etiqueta={<BillingStatusBadge status="draft" blocked="below_minimum" />}>{MINIMO}</Significado>
      </div>

      <Grupo titulo="Domiciliación">
        <MandateStatus status="active" last4="4821" layout="inline" />
        <MandateStatus status="pending" />
        <MandateStatus status="none" />
        <MandateStatus status="inactive" />
      </Grupo>
    </div>
  ),
};

export const Integraciones: Story = {
  name: 'Estados de integraciones',
  render: () => (
    <div className="flex flex-wrap gap-2">
      {(['connected', 'disconnected', 'error', 'platform', 'unconfigured'] as const).map((s) => (
        <IntegrationStatusBadge key={s} state={s} />
      ))}
    </div>
  ),
};

const CANALES = ['voice', 'web', 'whatsapp', 'instagram', 'facebook', 'manual'] as const;

export const Canales: Story = {
  parameters: {
    docs: { description: { story: '`ChannelBadge`: punto del color del canal y su nombre. Sin texto se pinta el icono, con el nombre al pasar el ratón.' } },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <Grupo titulo="Con texto">{CANALES.map((c) => <ChannelBadge key={c} channel={c} />)}</Grupo>
      <Grupo titulo="Solo icono">{CANALES.map((c) => <ChannelBadge key={c} channel={c} showLabel={false} />)}</Grupo>
    </div>
  ),
};

export const Notas: Story = {
  parameters: {
    docs: {
      description: {
        story: '`ScoreBadge`: desde el 80 % de la escala verde, desde el 60 % ámbar y el resto rojo. Sin nota, un guion.',
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <Grupo titulo="De 1 a 5">
        {[5, 4, 3, 2, 1, null].map((n) => <ScoreBadge key={String(n)} score={n} scale={5} />)}
      </Grupo>
      <Grupo titulo="De 0 a 10">
        {[9.2, 6.5, 3.1].map((n) => <ScoreBadge key={n} score={n} scale={10} />)}
      </Grupo>
      <Grupo titulo="De 0 a 100">
        {[95, 72, 45].map((n) => <ScoreBadge key={n} score={n} />)}
      </Grupo>
    </div>
  ),
};

export const Calidad: Story = {
  name: 'Estados de calidad',
  parameters: {
    docs: { description: { story: '`GateBadge`, `RapVerdictBadge` y `SeverityBadge`. Una puerta sin medir va en gris, nunca como cerrada.' } },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <Grupo titulo="Puertas">
        <GateBadge state={true} />
        <GateBadge state={false} />
        <GateBadge state={null} />
        <GateBadge state={false} label="Sin recontacto" lowConfidence />
      </Grupo>
      <Grupo titulo="Veredicto">
        {(['pass', 'fail', 'indeterminate', 'no_basis', null] as const).map((v) => <RapVerdictBadge key={String(v)} verdict={v} />)}
      </Grupo>
      <Grupo titulo="Gravedad">
        {(['critical', 'high', 'medium', 'low', 'clean'] as const).map((s) => <SeverityBadge key={s} severity={s} />)}
      </Grupo>
    </div>
  ),
};

export const MargenesYServicios: Story = {
  name: 'Márgenes y servicios',
  parameters: {
    docs: {
      description: {
        story: '`MarginStatusBadge`: menos del 20 % rojo, hasta el 50 % ámbar y por encima verde. `ServiceReviewBadges`: lo que hay que revisar de un servicio; a partir del tercero se resume en «+N».',
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <Grupo titulo="Margen en porcentaje">
        {[6, 40, 68].map((p) => <MarginStatusBadge key={p} percent={p} />)}
      </Grupo>
      <Grupo titulo="Margen en texto">
        {[6, 40, 68].map((p) => <MarginStatusBadge key={p} percent={p} showPercent={false} />)}
      </Grupo>
      <Grupo titulo="Revisión de un servicio">
        <ServiceReviewBadges
          issues={[
            { kind: 'borrador', label: 'Borrador' },
            { kind: 'cero', label: '0 € en Retiro' },
            { kind: 'sin-precio', label: 'Sin precio en Serrano' },
            { kind: 'distinto', label: 'Precio distinto en Chamberí' },
          ]}
        />
      </Grupo>
    </div>
  ),
};
