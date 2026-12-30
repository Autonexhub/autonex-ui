import type { Meta, StoryObj } from '@storybook/react-vite';
import { PlusIcon } from '@phosphor-icons/react';
import { Button, Card, CardDescription, CardHeader, CardTitle, Page } from '@autonexhub/react';

/**
 * La página que va dentro de `AppShell`: pone los márgenes, el título, su frase y sus acciones. Lo de dentro no pone
 * ningún margen. Con ella están hechas «Estructura/ListPage» y «Estructura/MetricsPage».
 */
const meta: Meta<typeof Page> = {
  title: 'Estructura/AppShell',
  component: Page,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: { actions: { control: false }, children: { control: false } },
};
export default meta;
type Story = StoryObj<typeof Page>;

const LOCATIONS = [
  ['Centro Norte', 'De lunes a viernes, de 7:00 a 22:00'],
  ['Centro Sur', 'Todos los días, de 9:00 a 21:00'],
];

export const PageConAcciones: Story = {
  name: 'Page: con acciones',
  args: {
    title: 'Centros',
    description: 'Dónde estás y a qué hora abres. El agente lo usa para responder.',
    actions: (
      <>
        <Button variant="outline">Importar</Button>
        <Button>
          <PlusIcon data-icon="inline-start" /> Añadir centro
        </Button>
      </>
    ),
    children: (
      <div className="grid gap-4 md:grid-cols-2">
        {LOCATIONS.map(([name, hours]) => (
          <Card key={name} size="sm">
            <CardHeader>
              <CardTitle>{name}</CardTitle>
              <CardDescription>{hours}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    ),
  },
};
