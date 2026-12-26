import type { Meta, StoryObj } from '@storybook/react';
import { LanguageDistributionChart } from '@autonexhub/react';
import { inCard } from '../in-card';

const meta: Meta<typeof LanguageDistributionChart> = {
  title: '3-Organisms/Charts/LanguageDistributionChart',
  component: LanguageDistributionChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'En qué idiomas se habla, del más usado al que menos. Salen los cinco primeros y el resto va junto en «Otros».',
      },
    },
  },
  decorators: [inCard('Reparto por idioma', { width: 'max-w-lg' })],
};
export default meta;
type Story = StoryObj<typeof LanguageDistributionChart>;

export const Idiomas: Story = {
  args: {
    data: [
      { lang: 'es', cnt: 820 },
      { lang: 'ca', cnt: 245 },
      { lang: 'en', cnt: 137 },
      { lang: 'fr', cnt: 42 },
      { lang: 'de', cnt: 21 },
      { lang: 'it', cnt: 9 },
      { lang: 'pt', cnt: 6 },
    ],
  },
};

export const SoloEspanol: Story = { name: 'Solo español', args: { data: [{ lang: 'es', cnt: 200 }] } };
