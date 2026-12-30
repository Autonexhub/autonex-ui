import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChannelBadge, CopyButton, DataLink, DataList, DataRow, PropSelect } from '@autonexhub/react';

const meta: Meta<typeof DataList> = { title: 'Datos/Item', component: DataList, tags: ['autodocs'] };
export default meta;
type Story = StoryObj<typeof DataList>;

const PEOPLE = [
  { id: 'lucia', label: 'Lucía Ferrer' },
  { id: 'marc', label: 'Marc Vidal' },
];

/**
 * Los datos de algo, uno por línea: en un panel, en una ficha o en una factura. El valor es un texto, una etiqueta o un
 * `PropSelect` para cambiarlo ahí mismo. Si lleva a otro sitio, va en un `DataLink`. Si no cabe a la derecha, baja y se lee
 * entero; si no se sabe, una raya.
 */
export const LosDatosDeAlgo: Story = {
  name: 'DataList: los datos de algo',
  render: function Render() {
    const [owner, setOwner] = useState<string | null>('lucia');
    return (
      <DataList className="w-full max-w-96">
        <DataRow label="Canal">
          <ChannelBadge channel="whatsapp" />
        </DataRow>
        <DataRow label="Empezó">hoy, 10:42</DataRow>
        <DataRow label="Correo">
          <DataLink href="mailto:anna.puig@ejemplo.com">anna.puig@ejemplo.com</DataLink>
          <CopyButton value="anna.puig@ejemplo.com" label="Copiar el correo" />
        </DataRow>
        <DataRow label="Teléfono">
          <DataLink href="tel:+34600111222">600 111 222</DataLink>
        </DataRow>
        <DataRow label="Cumpleaños" />
        <DataRow label="Responsable">
          <PropSelect
            value={PEOPLE.find((p) => p.id === owner) ?? null}
            options={PEOPLE}
            onChange={setOwner}
            emptyLabel="Sin responsable"
            ariaLabel="Cambiar responsable"
            align="end"
          />
        </DataRow>
        <DataRow label="Motivo">Quiere cambiar la clase del jueves por una de tarde y saber si pierde el bono si esta semana no puede venir.</DataRow>
      </DataList>
    );
  },
};
