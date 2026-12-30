import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { RichTextEditor, TooltipProvider } from '@autonexhub/react';

const meta: Meta<typeof RichTextEditor> = {
  title: 'Formularios/RichTextEditor',
  component: RichTextEditor,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Escribir con formato y guardar Markdown. Es un `InputGroup` con la barra de formato arriba, igual que un `Textarea` por fuera. Lo que se pega con formato también acaba en Markdown.',
      },
    },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof RichTextEditor>;

const HORARIOS = `## Horarios de atención

**Lunes a viernes:** de 9:00 a 18:00. *Los festivos cerramos.*

### Servicios

1. Consulta general
2. Revisión técnica

- Con cita previa
- [Precios](https://autonexhub.es)

> Fuera de horario, llama al teléfono de urgencias.

Código de la puerta: \`4821\`
`;

function Editor({ inicial = '', disabled }: { inicial?: string; disabled?: boolean }) {
  const [value, setValue] = useState(inicial);
  return <RichTextEditor aria-label="Contenido" value={value} onChange={setValue} disabled={disabled} />;
}

export const Vacio: Story = {
  name: 'Vacío',
  render: () => <Editor />,
};

export const ConContenido: Story = {
  name: 'Con contenido',
  render: () => <Editor inicial={HORARIOS} />,
};

export const Desactivado: Story = {
  render: () => <Editor inicial="Este texto no se puede cambiar." disabled />,
};
