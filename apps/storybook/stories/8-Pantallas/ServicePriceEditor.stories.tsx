import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ServicePriceEditor, priceKey } from '@autonexhub/react';

const meta: Meta<typeof ServicePriceEditor> = {
  title: 'Pantallas de Marta/ServicePriceEditor',
  component: ServicePriceEditor,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Todos los precios de un servicio: una fila por centro, con la casilla de si se presta ahí, y una columna por tarifa. ' +
          'Un campo vacío enseña en gris el precio que se cobrará: el de la tarifa por defecto del centro o, si no lo tiene, el precio base. ' +
          'Para cambiar un precio suelto entre todos los servicios está `ServicePriceMatrix`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ServicePriceEditor>;

const locations = [
  { id: 1, name: 'Serrano' },
  { id: 2, name: 'Retiro' },
  { id: 3, name: 'Chamberí' },
];

function Demo({ columns, prices, active }: { columns: Array<{ id: number; name: string }>; prices: Record<string, string>; active: number[] }) {
  const [inputs, setInputs] = useState(new Map(Object.entries(prices)));
  const [sePresta, setSePresta] = useState(new Map(locations.map((l) => [l.id, active.includes(l.id)])));
  return (
    <ServicePriceEditor
      locations={locations}
      columns={columns}
      sePresta={sePresta}
      inputs={inputs}
      basePrice={35}
      defaultTariffId={columns[columns.length - 1].id}
      currency="EUR"
      onToggleLocation={(id, checked) => setSePresta((m) => new Map(m).set(id, checked))}
      onChangePrice={(location, tariff, value) => setInputs((m) => new Map(m).set(priceKey(location, tariff), value))}
    />
  );
}

export const VariasTarifas: Story = {
  name: 'Varias tarifas',
  render: () => (
    <Demo
      columns={[
        { id: 10, name: 'Abonado' },
        { id: 11, name: 'No abonado' },
        { id: 12, name: 'General' },
      ]}
      active={[1, 2]}
      prices={{ [priceKey(1, 10)]: '27.20', [priceKey(1, 11)]: '41.80', [priceKey(2, 10)]: '27.20', [priceKey(2, 11)]: '41.80' }}
    />
  ),
};

export const UnaTarifa: Story = {
  name: 'Una sola tarifa',
  render: () => <Demo columns={[{ id: 0, name: 'Precio' }]} active={[1, 2, 3]} prices={{ [priceKey(1, 0)]: '20.00' }} />,
};
