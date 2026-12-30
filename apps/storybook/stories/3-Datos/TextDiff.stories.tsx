import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextDiff } from '@autonexhub/react';

/** Qué ha cambiado en un texto: lo quitado, tachado en rojo; lo nuevo, en verde. */
const meta: Meta<typeof TextDiff> = {
  title: 'Datos/Item',
  component: TextDiff,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="max-w-xl"><Story /></div>],
};
export default meta;
type Story = StoryObj<typeof TextDiff>;

export const TextDiffValor: Story = {
  name: 'TextDiff: un valor',
  args: { before: 'Abierto de lunes a viernes, de 7:00 a 22:00', after: 'Abierto todos los días, de 7:00 a 22:00' },
};

const BEFORE = `Las altas se hacen en la web o en recepción.
Hace falta el DNI y una cuenta bancaria.
La pulsera de acceso cuesta 9,50 € y se paga una vez.
El primer mes se paga la parte que quede.
La valoración inicial es con un técnico.
Los menores necesitan la autorización de su tutor.
La cuota se cobra el día 1 de cada mes.
El carné se puede llevar en el móvil.
Las bajas se piden antes del día 25.`;

const AFTER = BEFORE.replace('9,50 €', '9,99 €').replace('Las bajas se piden antes del día 25.', 'Las bajas se piden antes del día 20.\nTambién se puede pausar la cuota hasta tres meses.');

/** De un texto largo, solo las líneas que cambian. Las iguales se despliegan. */
export const TextDiffTexto: Story = { name: 'TextDiff: un texto largo', args: { before: BEFORE, after: AFTER } };
