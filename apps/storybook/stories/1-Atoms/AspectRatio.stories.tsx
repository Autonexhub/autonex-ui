import type { Meta, StoryObj } from '@storybook/react';
import { AspectRatio } from '@autonexhub/react';

const meta: Meta<typeof AspectRatio> = {
  title: '1-Atoms/AspectRatio',
  component: AspectRatio,
  tags: ['autodocs'],
  argTypes: {
    ratio: {
      control: 'number',
      description: 'Proporción (ancho / alto)',
      table: { defaultValue: { summary: '1' } },
    },
  },
  parameters: {
    docs: {
      description: {
        component: 'Mantiene una proporción fija para el contenido. Úsalo para imágenes y vídeos.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AspectRatio>;

export const Default: Story = {
  name: 'Por defecto',
  args: { ratio: 16 / 9 },
  render: (args) => (
    <div className="w-96">
      <AspectRatio {...args} className="flex items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
        16:9
      </AspectRatio>
    </div>
  ),
};
