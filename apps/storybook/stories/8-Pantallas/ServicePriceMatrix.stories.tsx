import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ServicePriceMatrix, type PriceEdit, type MatrixLocation, type MatrixTariff, type MatrixFamily, type MatrixService, type ServicePriceRecord } from '@autonexhub/react';

// Los datos de ejemplo llevan los mismos campos que la API; la matriz solo lee los que declaran estos tipos.
type Location = MatrixLocation & Record<string, unknown>;
type PriceTariff = MatrixTariff & Record<string, unknown>;
type ServiceFamily = MatrixFamily & Record<string, unknown>;
type CatalogService = MatrixService & Record<string, unknown>;
type ServicePrice = ServicePriceRecord & Record<string, unknown>;

const meta: Meta<typeof ServicePriceMatrix> = {
  title: 'Pantallas de Marta/ServicePriceEditor',
  component: ServicePriceMatrix,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Los precios de todos los servicios, agrupados por familia, en cada centro y cada tarifa. Una celda es un precio propio, uno heredado en gris (el de la tarifa por defecto o el precio base), «Sin precio» o una raya si ahí no se presta. ' +
          'En ámbar, el centro que cobra distinto que los demás; en rojo, un precio de 0 €: al pulsarlos se explica el aviso y se puede dar por bueno o cambiar. ' +
          'Cualquier otra celda se edita al pulsarla: Intro guarda, Escape cancela y vaciarla quita el precio. Para ver menos, se le pasan menos centros.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ServicePriceMatrix>;

const locations: Location[] = [
  { id: 1, organization_id: 9, name: 'Serrano', is_active: true, sort_order: 0, external_source: null, external_id: null, external_meta: null },
  { id: 2, organization_id: 9, name: 'Retiro', is_active: true, sort_order: 10, external_source: null, external_id: null, external_meta: null },
  { id: 3, organization_id: 9, name: 'Chamberí', is_active: true, sort_order: 20, external_source: null, external_id: null, external_meta: null },
];

const tariffs: PriceTariff[] = [
  { id: 10, organization_id: 9, name: 'Abonado', sort_order: 10, is_default: false, is_active: true },
  { id: 11, organization_id: 9, name: 'No abonado', sort_order: 20, is_default: false, is_active: true },
  { id: 12, organization_id: 9, name: 'General', sort_order: 30, is_default: true, is_active: true },
];

const families: ServiceFamily[] = [
  { id: 1, organization_id: 9, name: 'Clases en piscina', sort_order: 0, is_active: true, service_count: 2 },
  { id: 2, organization_id: 9, name: 'Entrenamiento personal', sort_order: 10, is_active: true, service_count: 3 },
];

const svc = (id: number, familyId: number, name: string, isActive = true): CatalogService => ({
  id, family_id: familyId, name, is_active: isActive,
  organization_id: 9, description: null, price: null, currency: 'EUR', billing: 'monthly', payment_link: null,
  kind: 'service', vat: null, duration_minutes: null, is_bookable: true, sort_order: id,
  external_source: null, external_id: null, synced_at: null, created_at: '2026-10-14',
});

const services: CatalogService[] = [
  svc(100, 1, 'Natación adultos, 1 día a la semana'),
  svc(101, 1, 'Aquagym, 2 días a la semana'),
  svc(200, 2, 'Sesión de 1 hora'),
  svc(201, 2, 'Bono de 5 horas'),
  svc(202, 2, 'Valoración funcional', false),
];

let nextId = 1;
const p = (service: number, location: number, tariff: number, price: number): ServicePrice => ({
  id: nextId++, service_id: service, location_id: location, tariff_id: tariff,
  price, vat: null, currency: null, effective_price: price, effective_vat: null, effective_currency: 'EUR', price_source: 'tarifa',
});

const initialPrices: ServicePrice[] = [
  // Natación: Chamberí cobra distinto al resto (se marca al comparar).
  p(100, 1, 10, 10.45), p(100, 1, 11, 20.9), p(100, 2, 10, 10.45), p(100, 2, 11, 20.9), p(100, 3, 10, 10.4), p(100, 3, 11, 20.8),
  // Aquagym: solo se presta en Serrano y Retiro.
  p(101, 1, 10, 14), p(101, 1, 11, 28), p(101, 2, 10, 14), p(101, 2, 11, 28),
  // Entrenamiento: solo tarifa general en los tres centros; Abonado y No abonado heredan ese precio (en gris).
  p(200, 1, 12, 34.8), p(200, 2, 12, 34.8), p(200, 3, 12, 34.8),
  p(201, 1, 12, 161.6), p(201, 2, 12, 161.6), p(201, 3, 12, 161.6),
  // Un 0 € en el borrador: se resalta para que alguien lo revise.
  p(202, 2, 12, 0),
];

/** Aplica una edición como lo haría el backend: sustituye, añade o quita la fila de esa celda. */
function applyEdit(prev: ServicePrice[], e: PriceEdit): ServicePrice[] {
  const sin = prev.filter((x) => !(x.service_id === e.serviceId && x.location_id === e.locationId && x.tariff_id === e.tariffId));
  return e.price === null ? sin : [...sin, p(e.serviceId, e.locationId, e.tariffId, e.price)];
}

function Interactive(args: Story['args']) {
  const [prices, setPrices] = useState(initialPrices);
  // "Es correcto" del recuadro de aviso: la celda deja de avisar con ese precio.
  const [confirmed, setConfirmed] = useState<Map<string, number>>(new Map());
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  return (
    <ServicePriceMatrix
      {...(args as React.ComponentProps<typeof ServicePriceMatrix>)}
      prices={prices}
      collapsed={collapsed}
      onToggleFamily={(id) =>
        setCollapsed((c) => {
          const n = new Set(c);
          if (n.has(id)) n.delete(id); else n.add(id);
          return n;
        })
      }
      onEditPrice={(e) => setPrices((prev) => applyEdit(prev, e))}
      confirmed={confirmed}
      onConfirmPrice={async (c) => setConfirmed((m) => new Map(m).set(`${c.serviceId}|${c.locationId}|${c.tariffId}`, c.price))}
    />
  );
}

const base = { services, families, locations, tariffs, prices: initialPrices, collapsed: new Set<number>(), onToggleFamily: () => {} };

export const ServicePriceMatrixTodosLosCentros: Story = {
  name: 'ServicePriceMatrix: todos los centros y tarifas',
  args: base,
  render: (args) => <Interactive {...args} />,
};

export const ServicePriceMatrixSoloLectura: Story = {
  name: 'ServicePriceMatrix: una sola tarifa, sin poder editar',
  args: { ...base, tariffs: [tariffs[2]] },
};
