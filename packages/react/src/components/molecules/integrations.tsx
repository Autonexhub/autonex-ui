import type { ReactNode } from 'react';
import { cover } from '../../lib/cover';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemMedia, ItemTitle } from '../ui/item';
import { Skeleton } from '../ui/skeleton';
import { BadgeWithDetail, type BadgeDetail } from './badge-with-detail';
import { ServiceIcon, type ServiceName } from './service-icon';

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

interface IntegrationIconProps {
  /** El servicio, si `ServiceIcon` tiene su logotipo. */
  service?: ServiceName;
  /** Su icono, si no lo tiene. */
  icon?: ReactNode;
}

function IntegrationIcon({ service, icon }: IntegrationIconProps) {
  return <ItemMedia><ServiceIcon service={service}>{icon}</ServiceIcon></ItemMedia>;
}

export interface IntegrationCardProps extends IntegrationStatusProps, IntegrationIconProps {
  name: string;
  description: string;
  onOpen?: () => void;
  statusLabels?: Partial<IntegrationStatusLabels>;
  className?: string;
}

/** Tarjeta de un servicio en el catálogo. Toda la tarjeta abre su página. */
export function IntegrationCard({ name, description, service, icon, onOpen, statusLabels, className, ...status }: IntegrationCardProps) {
  return (
    <Item variant="outline" className={cn('relative content-between hover:bg-muted', className)}>
      <IntegrationIcon service={service} icon={icon} />
      <ItemContent>
        <ItemTitle>
          <button type="button" className={cn(cover, 'after:rounded-2xl')} onClick={onOpen}>{name}</button>
        </ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>
      <ItemFooter>
        <IntegrationStatusBadge {...status} labels={statusLabels} />
      </ItemFooter>
    </Item>
  );
}

export function IntegrationCardSkeleton() {
  return (
    <Item variant="outline">
      <ItemMedia className="translate-y-0.5 self-start"><Skeleton className="size-10 rounded-xl" /></ItemMedia>
      <ItemContent>
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-10 w-full" />
      </ItemContent>
      <ItemFooter><Skeleton className="h-5 w-24" /></ItemFooter>
    </Item>
  );
}

/** Cabecera de la página de un servicio: icono, nombre, qué hace, estado y acciones. */
export function IntegrationDetailHeader({ name, description, service, icon, actions, statusLabels, ...status }: IntegrationStatusProps & IntegrationIconProps & {
  name: string; description: string; actions?: ReactNode; statusLabels?: Partial<IntegrationStatusLabels>;
}) {
  return (
    <Item className="p-0">
      <IntegrationIcon service={service} icon={icon} />
      {/* Si no caben 14 rem de texto, los botones bajan en lugar de estrecharlo. */}
      <ItemContent className="basis-56">
        <h1 className="text-lg leading-tight font-semibold">{name}</h1>
        <ItemDescription className="line-clamp-none">{description}</ItemDescription>
        <IntegrationStatusBadge {...status} labels={statusLabels} detail="inline" className="mt-1" />
      </ItemContent>
      {actions && <ItemActions>{actions}</ItemActions>}
    </Item>
  );
}

/**
 * Aviso compacto en cualquier pantalla que necesita un servicio aún sin conectar: lleva a su página con el servicio
 * ya elegido. El enlace lo pone la app (`onAction`), con la ruta de vuelta.
 */
export function IntegrationPrompt({ title, description, actionLabel, onAction, service, icon, className }: IntegrationIconProps & {
  title: string; description?: string; actionLabel: string; onAction: () => void; className?: string;
}) {
  return (
    <Item variant="outline" className={className}>
      <IntegrationIcon service={service} icon={icon} />
      {/* Si no caben 12 rem de texto, el botón baja en lugar de estrecharlo. */}
      <ItemContent className="basis-48">
        <ItemTitle>{title}</ItemTitle>
        {description && <ItemDescription>{description}</ItemDescription>}
      </ItemContent>
      <ItemActions><Button size="sm" variant="outline" onClick={onAction}>{actionLabel}</Button></ItemActions>
    </Item>
  );
}
