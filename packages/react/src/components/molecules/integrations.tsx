import * as React from 'react';
import { ArrowRight, Plugs } from '@phosphor-icons/react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import { BadgeWithDetail, type BadgeDetail } from './badge-with-detail';

/**
 * Integraciones (Marta › Integraciones): una tarjeta por servicio externo, su estado, la cabecera de su página y el
 * aviso «Conecta X» que cualquier pantalla muestra cuando necesita ese servicio. Textos en castellano por defecto,
 * sustituibles por `labels`.
 */

/** Estado que da la API. `platform`: lo configura Autonex. `unconfigured`: falta configurarlo. */
export type IntegrationState = 'connected' | 'disconnected' | 'error' | 'platform' | 'unconfigured';

export interface IntegrationStatusLabels {
  connected: string; disconnected: string; error: string;
  /** Detalle de `platform`. */
  platform: string;
}
export const defaultIntegrationStatusLabels: IntegrationStatusLabels = {
  connected: 'Conectado',
  disconnected: 'Sin conectar',
  error: 'Error',
  platform: 'Lo gestiona Autonex',
};

/** Lo que se enseña: tres estados. */
const SHOWN = {
  connected: 'connected', platform: 'connected', disconnected: 'disconnected', unconfigured: 'disconnected', error: 'error',
} as const satisfies Record<IntegrationState, string>;
const VARIANT = { connected: 'success', disconnected: 'secondary', error: 'destructive' } as const;

interface IntegrationStatusProps {
  state: IntegrationState;
  /** Cuenta conectada (p. ej. un email), si la hay. */
  account?: string | null;
  /** Texto ya formateado: «Última sincronización hace 5 min». */
  meta?: string | null;
  /** Mensaje del error cuando state = 'error'. */
  error?: string | null;
}

/** Lo que va junto al estado: el error o, si no lo hay, quién lo gestiona, la cuenta y la última sincronización. */
function statusDetail({ state, account, meta, error }: IntegrationStatusProps, labels?: Partial<IntegrationStatusLabels>) {
  if (state === 'error' && error) return error;
  const managed = state === 'platform' && (labels?.platform ?? defaultIntegrationStatusLabels.platform);
  const facts = [managed, account, meta].filter(Boolean);
  return facts.length > 0 && <span className="flex flex-wrap gap-x-3">{facts.map((fact) => <span key={String(fact)}>{fact}</span>)}</span>;
}

export function IntegrationStatusBadge({ labels, detail = 'stack', className, ...status }: IntegrationStatusProps & {
  labels?: Partial<IntegrationStatusLabels>;
  /** Dónde va el detalle. */
  detail?: BadgeDetail;
  className?: string;
}) {
  const shown = SHOWN[status.state];
  return (
    <BadgeWithDetail variant={VARIANT[shown]} detail={statusDetail(status, labels)} layout={detail} className={className} data-state={status.state}>
      {{ ...defaultIntegrationStatusLabels, ...labels }[shown]}
    </BadgeWithDetail>
  );
}

/** Cuadro del icono del servicio: mismo tamaño en tarjeta, cabecera y aviso. */
function ServiceIcon({ icon, size = 'md' }: { icon?: React.ReactNode; size?: 'md' | 'lg' }) {
  return (
    <span aria-hidden="true" className={cn(
      'flex shrink-0 items-center justify-center rounded-md border bg-muted text-foreground [&_svg]:shrink-0',
      size === 'lg' ? 'size-12 [&_svg]:size-6' : 'size-10 [&_svg]:size-5',
    )}>
      {icon ?? <Plugs />}
    </span>
  );
}

export interface IntegrationCardProps extends IntegrationStatusProps {
  name: string;
  description: string;
  icon?: React.ReactNode;
  onOpen?: () => void;
  statusLabels?: Partial<IntegrationStatusLabels>;
  className?: string;
}

/** Tarjeta de un servicio en el catálogo. Toda la tarjeta abre su página. */
export function IntegrationCard({ name, description, icon, onOpen, statusLabels, className, ...status }: IntegrationCardProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      data-slot="integration-card"
      className={cn(
        'group flex h-full w-full min-w-0 flex-col gap-3 rounded-lg border bg-card p-4 text-left transition-colors',
        'hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <ServiceIcon icon={icon} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{description}</p>
        </div>
        <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <IntegrationStatusBadge {...status} labels={statusLabels} className="mt-auto" />
    </button>
  );
}

export function IntegrationCardSkeleton() {
  return (
    <div className="flex h-full flex-col gap-3 rounded-lg border bg-card p-4" data-slot="integration-card-skeleton">
      <div className="flex items-start gap-3">
        <Skeleton className="size-10 rounded-md" />
        <div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-full" /></div>
      </div>
      <Skeleton className="h-4 w-24" />
    </div>
  );
}

/** Cabecera de la página de un servicio: icono, nombre, qué hace, estado y acciones. */
export function IntegrationDetailHeader({ name, description, icon, actions, statusLabels, ...status }: IntegrationStatusProps & {
  name: string; description: string; icon?: React.ReactNode; actions?: React.ReactNode; statusLabels?: Partial<IntegrationStatusLabels>;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between" data-slot="integration-detail-header">
      <div className="flex min-w-0 items-start gap-4">
        <ServiceIcon icon={icon} size="lg" />
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-foreground">{name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          <IntegrationStatusBadge {...status} labels={statusLabels} detail="inline" className="mt-2" />
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/**
 * Aviso compacto en cualquier pantalla que necesita un servicio aún sin conectar: lleva a su página con el servicio
 * ya elegido. El enlace lo pone la app (`onAction`), con la ruta de vuelta.
 */
export function IntegrationPrompt({ title, description, actionLabel, onAction, icon, className }: {
  title: string; description?: string; actionLabel: string; onAction: () => void; icon?: React.ReactNode; className?: string;
}) {
  return (
    <div data-slot="integration-prompt" className={cn('flex flex-col gap-3 rounded-lg border border-dashed bg-card p-4 sm:flex-row sm:items-center', className)}>
      <ServiceIcon icon={icon} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      </div>
      <Button size="sm" variant="outline" onClick={onAction} className="shrink-0 self-start sm:self-auto">{actionLabel}</Button>
    </div>
  );
}
