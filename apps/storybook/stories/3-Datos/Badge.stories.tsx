import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import {
  Badge,
  BadgeWithDetail,
  BillingStatusBadge,
  ChannelBadge,
  DEFAULT_BILLING_STATUS_BADGE_LABELS,
  GateBadge,
  IntegrationStatusBadge,
  MandateStatus,
  MoneyCell,
  RapVerdictBadge,
  ScoreBadge,
  ServiceReviewBadges,
  SeverityBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  billingStatusDetail,
  type BillingInvoiceStatus,
} from '@autonexhub/react';
import { CheckCircle, WarningCircle, XCircle } from '@phosphor-icons/react';

const meta: Meta<typeof Badge> = {
  title: 'Datos/Badge',
  component: Badge,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'destructive', 'outline', 'ghost', 'link', 'success', 'warning', 'info', 'critical'],
      description: 'Estilo visual del badge',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'La única pieza para estados y etiquetas. ' +
          'Los estados de cada módulo (Cobros, integraciones, canales, calidad…) no tienen diseño propio: solo eligen la variante y el texto. ' +
          'Verde = bien, azul = en curso, ámbar = pendiente, rojo = error, rojo lleno = crítico, gris = neutro o cerrado.',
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

export const Variantes: Story = {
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
        <Badge variant="critical">Critical</Badge>
      </Grupo>
    </div>
  ),
};

export const ConIcono: Story = {
  name: 'Con icono',
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success"><CheckCircle data-icon="inline-start" /> Activa</Badge>
      <Badge variant="warning"><WarningCircle data-icon="inline-start" /> Pendiente</Badge>
      <Badge variant="destructive"><XCircle data-icon="inline-start" /> Error</Badge>
    </div>
  ),
};

/** `BadgeWithDetail`: el motivo va en gris, debajo en una tabla y al lado en una ficha (`layout="inline"`). */
export const ConMotivo: Story = {
  name: 'Con su motivo',
  render: () => (
    <div className="flex flex-wrap items-start gap-10">
      <BadgeWithDetail variant="destructive" detail="Hace 40 días">
        Vencida
      </BadgeWithDetail>
      <BadgeWithDetail variant="warning" layout="inline" detail="Falta el visto bueno de Recepción">
        Pendiente
      </BadgeWithDetail>
    </div>
  ),
};

/** Una etiqueta y, al lado, los detalles con los que puede salir. */
function Significado({ etiqueta, detalles }: { etiqueta: ReactNode; detalles: (string | null)[] }) {
  return (
    <div className="grid grid-cols-[9rem_1fr] items-start gap-3 text-sm">
      <div>{etiqueta}</div>
      <ul className="flex flex-col gap-1 text-muted-foreground">
        {detalles.filter(Boolean).map((d) => <li key={d}>{d}</li>)}
      </ul>
    </div>
  );
}

const { below_minimum: MINIMO, ...BLOQUEOS } = DEFAULT_BILLING_STATUS_BADGE_LABELS.blockedReasons;
const detalles = (...estados: BillingInvoiceStatus[]) => estados.map((status) => billingStatusDetail({ status }));

export const Cobros: Story = {
  name: 'Estados de Cobros',
  parameters: {
    docs: {
      description: {
        story:
          '`BillingStatusBadge` enseña dónde está la factura en seis estados y, en gris, el detalle (`detail`: debajo, al lado o sin él). ' +
          'El cliente ve los mismos, salvo «Por revisar» y los bloqueos, que para él son «Pendiente de cobro». ' +
          '`billingState` y `billingStatusDetail` dan lo mismo sin pintar nada, para ordenar, filtrar o escribirlo en otro sitio.',
      },
    },
  },
  render: () => (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">Factura, con los detalles posibles de cada estado</p>
        <Significado etiqueta={<BillingStatusBadge status="draft" />} detalles={[MINIMO]} />
        <Significado
          etiqueta={<BillingStatusBadge status="issued" detail="none" />}
          detalles={detalles('issuing', 'issued', 'payment_pending', 'awaiting_transfer')}
        />
        <Significado etiqueta={<BillingStatusBadge status="paid" />} detalles={[]} />
        <Significado
          etiqueta={<BillingStatusBadge status="failed" detail="none" />}
          detalles={[...detalles('failed', 'disputed'), ...Object.values(BLOQUEOS)]}
        />
        <Significado etiqueta={<BillingStatusBadge status="refunded" />} detalles={[]} />
        <Significado etiqueta={<BillingStatusBadge status="cancelled" />} detalles={[]} />
      </div>

      <Grupo titulo="Domiciliación">
        <MandateStatus status="active" last4="4821" detail="inline" />
        <MandateStatus status="pending" />
        <MandateStatus status="inactive" detail="inline" />
      </Grupo>
    </div>
  ),
};

export const CobrosEnTabla: Story = {
  name: 'Estados de Cobros en una tabla',
  render: () => (
    <Table className="max-w-2xl">
      <TableHeader>
        <TableRow>
          <TableHead>Cliente</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">Clínica Norte</TableCell>
          <TableCell><BillingStatusBadge status="awaiting_transfer" /></TableCell>
          <TableCell><MoneyCell totalCents={26620} subtotalCents={22000} /></TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">Estudio Sur</TableCell>
          <TableCell><BillingStatusBadge status="issued" blocked="no_mandate" /></TableCell>
          <TableCell><MoneyCell totalCents={18150} subtotalCents={15000} /></TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">Centro Este</TableCell>
          <TableCell><BillingStatusBadge status="paid" /></TableCell>
          <TableCell><MoneyCell totalCents={9680} subtotalCents={8000} /></TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

export const Integraciones: Story = {
  name: 'Estados de integraciones',
  parameters: {
    docs: {
      description: {
        story: '`IntegrationStatusBadge`: tres estados. Quién lo gestiona, la cuenta o el error van en gris al lado o debajo (`detail`).',
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-3">
      <IntegrationStatusBadge state="connected" account="ana@example.com" detail="inline" />
      <IntegrationStatusBadge state="platform" detail="inline" />
      <IntegrationStatusBadge state="disconnected" />
      <IntegrationStatusBadge state="error" error="La sesión ha caducado" detail="inline" />
    </div>
  ),
};

const CANALES = ['voice', 'whatsapp', 'web', 'instagram', 'facebook', 'manual'] as const;

export const Canales: Story = {
  parameters: {
    docs: { description: { story: '`ChannelBadge`: punto del color del canal y su nombre, que se cambia con `labels`. Sin texto se pinta el icono, con el nombre al pasar el ratón.' } },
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
        story: '`ScoreBadge`: desde el 80 % de la escala verde, desde el 60 % ámbar y el resto rojo. Sin nota, un guion. La escala se elige con `scale` (5, 10 o 100).',
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      {[9.2, 6.5, 3.1, null].map((n) => <ScoreBadge key={String(n)} score={n} scale={10} />)}
    </div>
  ),
};

export const Calidad: Story = {
  name: 'Estados de calidad',
  parameters: {
    docs: {
      description: {
        story:
          '`GateBadge`, `RapVerdictBadge` y `SeverityBadge`. Una puerta sin medir va en gris, nunca como cerrada. ' +
          '`rapVerdictState` da el estado que se enseña de un veredicto, para ordenar y filtrar por él.',
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <Grupo titulo="Puertas">
        <GateBadge state={true} />
        <GateBadge state={null} />
        <GateBadge state={false} lowConfidence detail="inline" />
      </Grupo>
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">Veredicto</p>
        {(['pass', 'fail', 'indeterminate', 'no_basis'] as const).map((v) => <RapVerdictBadge key={v} verdict={v} detail="inline" />)}
      </div>
      <Grupo titulo="Gravedad">
        {(['critical', 'high', 'medium', 'low'] as const).map((s) => <SeverityBadge key={s} severity={s} />)}
      </Grupo>
    </div>
  ),
};

export const RevisionDeServicio: Story = {
  name: 'Revisión de un servicio',
  parameters: {
    docs: {
      description: {
        story: '`ServiceReviewBadges`: «Borrador» es el estado del servicio; todos los avisos son una sola etiqueta, con el primero en texto y cuántos quedan.',
      },
    },
  },
  render: () => (
    <ServiceReviewBadges
      issues={[
        { kind: 'borrador', label: 'Borrador' },
        { kind: 'sin-precio', label: 'Sin precio en Serrano' },
        { kind: 'distinto', label: 'Precio distinto en Chamberí' },
        { kind: 'cero', label: '0 € en Retiro' },
      ]}
    />
  ),
};
