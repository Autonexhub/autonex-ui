import type { Meta, StoryObj } from '@storybook/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@autonexhub/react';

const meta: Meta<typeof Tabs> = {
  title: '2-Molecules/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  argTypes: {
    defaultValue: {
      control: 'text',
      description: 'Pestaña activa inicial (no controlado)',
    },
    value: {
      control: 'text',
      description: 'Pestaña activa (controlado)',
    },
    orientation: {
      control: 'radio',
      options: ['horizontal', 'vertical'],
      description: 'Orientación de las pestañas',
      table: {
        defaultValue: { summary: 'horizontal' },
      },
    },
    onValueChange: {
      action: 'valueChange',
      description: 'Se llama cuando cambia la pestaña activa',
    },
  },
  parameters: {
    docs: {
      description: {
        component: 'Navegación por pestañas. Por defecto van en una píldora gris; con `variant="line"`, subrayadas. En pantallas por canal, el orden es siempre Todas, Teléfono, Web, WhatsApp, Instagram y Manual.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Tabs>;

const secciones = [
  ['comportamiento', 'Comportamiento'],
  ['idioma', 'Idioma'],
  ['reglas', 'Reglas'],
];

function Ejemplo({ variant }: { variant?: 'line' }) {
  return (
    <Tabs defaultValue="comportamiento" className="w-96">
      <TabsList variant={variant}>
        {secciones.map(([value, label]) => <TabsTrigger key={value} value={value}>{label}</TabsTrigger>)}
      </TabsList>
      {secciones.map(([value, label]) => (
        <TabsContent key={value} value={value} className="pt-4">Ajustes de {label.toLowerCase()} del agente</TabsContent>
      ))}
    </Tabs>
  );
}

export const Default: Story = {
  name: 'Por defecto',
  render: () => <Ejemplo />,
};

export const Line: Story = {
  name: 'Con línea',
  parameters: { docs: { description: { story: '`variant="line"` en `TabsList`.' } } },
  render: () => <Ejemplo variant="line" />,
};
