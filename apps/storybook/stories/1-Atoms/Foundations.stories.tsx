import type { Meta, StoryObj } from '@storybook/react';
import { Separator } from '@autonexhub/react';

// Section wrapper
function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-medium tracking-tight">{title}</h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

// Color swatch
function Swatch({
  name,
  varName,
  className,
  border,
}: {
  name: string;
  varName: string;
  className: string;
  border?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <div
        className={`h-16 w-full rounded-lg ${className} ${
          border ? 'border border-border' : ''
        }`}
      />
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="font-mono text-xs text-muted-foreground">{varName}</p>
      </div>
    </div>
  );
}

const semantic = [
  { name: 'Background', varName: '--background', className: 'bg-background', border: true },
  { name: 'Foreground', varName: '--foreground', className: 'bg-foreground' },
  { name: 'Card', varName: '--card', className: 'bg-card', border: true },
  { name: 'Primary', varName: '--primary', className: 'bg-primary' },
  { name: 'Secondary', varName: '--secondary', className: 'bg-secondary', border: true },
  { name: 'Muted', varName: '--muted', className: 'bg-muted', border: true },
  { name: 'Accent', varName: '--accent', className: 'bg-accent', border: true },
  { name: 'Border', varName: '--border', className: 'bg-border' },
  { name: 'Destructive', varName: '--destructive', className: 'bg-destructive' },
  { name: 'Success', varName: '--success', className: 'bg-success' },
  { name: 'Ring', varName: '--ring', className: 'bg-ring' },
];

const charts = [
  { name: 'Blue', varName: '--chart-1', className: 'bg-chart-1' },
  { name: 'Mint', varName: '--chart-2', className: 'bg-chart-2' },
  { name: 'Lilac', varName: '--chart-3', className: 'bg-chart-3' },
  { name: 'Sky', varName: '--chart-4', className: 'bg-chart-4' },
  { name: 'Coral', varName: '--chart-5', className: 'bg-chart-5' },
  { name: 'Periwinkle', varName: '--chart-6', className: 'bg-chart-6' },
];

const radii = [
  { name: 'sm', className: 'rounded-sm' },
  { name: 'md', className: 'rounded-md' },
  { name: 'lg', className: 'rounded-lg' },
  { name: 'xl', className: 'rounded-xl' },
  { name: '2xl', className: 'rounded-2xl' },
  { name: '3xl', className: 'rounded-3xl' },
];

const meta: Meta = {
  title: '1-Atoms/Foundations',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: `
Design system foundations: colors, typography, and radii.

## Colors
All colors are CSS custom properties that automatically adapt to light/dark mode.

### Semantic Colors
Base colors for UI elements: backgrounds, text, borders, and states.

### Chart Colors
6-color palette for data visualization: blue, mint, lilac, sky, coral, periwinkle.

## Typography
Inter Variable font with consistent scale:
- Display: 36px medium
- Heading: 24px medium
- Subtitle: 18px medium
- Body: 14px regular
- Muted: 14px muted-foreground

## Radii
Consistent border-radius scale from sm to 3xl.
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const SemanticColors: Story = {
  render: () => (
    <Section
      title="Colores semánticos"
      description="Base neutra estilo Linear/Vercel. Primary negro para botones principales."
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {semantic.map((s) => (
          <Swatch key={s.varName} {...s} />
        ))}
      </div>
    </Section>
  ),
};

export const ChartColors: Story = {
  render: () => (
    <Section
      title="Colores de gráficas"
      description="Paleta de 6 colores reutilizables en cualquier visualización de datos."
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
        {charts.map((s) => (
          <Swatch key={s.varName} {...s} />
        ))}
      </div>
    </Section>
  ),
};

const letters = [
  { name: 'Título de página', use: '24 px, 600', className: 'text-2xl font-semibold tracking-tight' },
  { name: 'Título de tarjeta o ventana', use: '16 px, 500', className: 'text-base font-medium' },
  { name: 'Nombre de la fila, botón o etiqueta', use: '14 px, 500', className: 'text-sm font-medium' },
  { name: 'Texto', use: '14 px, 400', className: 'text-sm' },
  { name: 'Texto secundario', use: '14 px, 400 en gris', className: 'text-sm text-muted-foreground' },
  { name: 'Detalle', use: '12 px, 400 en gris', className: 'text-xs text-muted-foreground' },
  { name: 'Código e identificadores', use: '14 px, letra de código', className: 'font-mono text-sm' },
];

export const Typography: Story = {
  render: () => (
    <Section title="Tipografía" description="Inter Variable, con tres pesos: 600 solo en el título de la página y la cifra grande, 500 en títulos y nombres, 400 en el resto. Nada por debajo de 12 px.">
      <div className="flex flex-col">
        {letters.map(({ name, use, className }) => (
          <div key={name} className="flex items-baseline justify-between gap-4 border-b border-border py-3 last:border-0">
            <span className={className}>{name}</span>
            <span className="text-xs text-muted-foreground">{use}</span>
          </div>
        ))}
      </div>
    </Section>
  ),
};

export const BorderRadii: Story = {
  render: () => (
    <Section title="Radios de borde" description="Escala consistente de border-radius.">
      <div className="flex flex-wrap gap-6">
        {radii.map((r) => (
          <div key={r.name} className="space-y-2 text-center">
            <div
              className={`size-20 border border-border bg-muted ${r.className}`}
            />
            <p className="font-mono text-xs text-muted-foreground">{r.name}</p>
          </div>
        ))}
      </div>
    </Section>
  ),
};
