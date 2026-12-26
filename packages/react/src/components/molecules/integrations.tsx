import * as React from 'react';
import { ArrowRight, Plugs } from '@phosphor-icons/react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import { StatusDot, type StatusDotVariant } from './status-dot';

/**
 * Integraciones (Marta › Integraciones): una tarjeta por servicio externo, su estado, la cabecera de su página y el
 * aviso «Conecta X» que cualquier pantalla muestra cuando necesita ese servicio. Textos en castellano por defecto,
 * sustituibles por `labels`.
 */

export type IntegrationState = 'connected' | 'disconnected' | 'error' | 'platform' | 'unconfigured';

export interface IntegrationStatusLabels { connected: string; disconnected: string; error: string; platform: string; unconfigured: string }
export const defaultIntegrationStatusLabels: IntegrationStatusLabels = {
  connected: 'Conectado',
  disconnected: 'Sin conectar',
  error: 'Error',
  platform: 'Configurado por Autonex',
  unconfigured: 'Sin configurar',
};
const VARIANT: Record<IntegrationState, StatusDotVariant> = {
  connected: 'success', disconnected: 'secondary', error: 'destructive', platform: 'info', unconfigured: 'warning',
};

export function IntegrationStatusBadge({ state, labels, className }: {
  state: IntegrationState; labels?: Partial<IntegrationStatusLabels>; className?: string;
}) {
  const l = { ...defaultIntegrationStatusLabels, ...labels };
  return <StatusDot variant={VARIANT[state]} className={className} data-state={state}>{l[state]}</StatusDot>;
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

export interface IntegrationCardProps {
  name: string;
  description: string;
  icon?: React.ReactNode;
  state: IntegrationState;
  /** Cuenta conectada (p. ej. un email), si la hay. */
  account?: string | null;
  /** Texto ya formateado: «Última sincronización hace 5 min». */
  meta?: string | null;
  /** Mensaje del error cuando state = 'error'. */
  error?: string | null;
  onOpen?: () => void;
  statusLabels?: Partial<IntegrationStatusLabels>;
  className?: string;
}

/** Tarjeta de un servicio en el catálogo. Toda la tarjeta abre su página. */
export function IntegrationCard({ name, description, icon, state, account, meta, error, onOpen, statusLabels, className }: IntegrationCardProps) {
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
      <div className="mt-auto flex min-w-0 flex-col gap-0.5">
        <IntegrationStatusBadge state={state} labels={statusLabels} />
        {state === 'error' && error ? <p className="line-clamp-2 text-xs text-destructive">{error}</p>
          : (account || meta) ? <p className="truncate text-xs text-muted-foreground">{[account, meta].filter(Boolean).join(' · ')}</p> : null}
      </div>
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
export function IntegrationDetailHeader({ name, description, icon, state, account, actions, statusLabels }: {
  name: string; description: string; icon?: React.ReactNode; state: IntegrationState; account?: string | null;
  actions?: React.ReactNode; statusLabels?: Partial<IntegrationStatusLabels>;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between" data-slot="integration-detail-header">
      <div className="flex min-w-0 items-start gap-4">
        <ServiceIcon icon={icon} size="lg" />
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-foreground">{name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <IntegrationStatusBadge state={state} labels={statusLabels} />
            {account && <span className="truncate text-sm text-muted-foreground">{account}</span>}
          </div>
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
