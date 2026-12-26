import type { Meta, StoryObj } from '@storybook/react';
import { AspectRatio } from '@autonexhub/react';

/** Guarda la proporción de una imagen o un vídeo cuando cambia el ancho. */
const meta: Meta<typeof AspectRatio> = {
  title: '1-Atoms/AspectRatio',
  component: AspectRatio,
  tags: ['autodocs'],
  args: { ratio: 16 / 9 },
};
export default meta;
type Story = StoryObj<typeof AspectRatio>;

export const Video: Story = {
  name: 'De vídeo, 16 a 9',
  render: (args) => (
    <div className="w-96">
      <AspectRatio {...args} className="flex items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
        16:9
      </AspectRatio>
    </div>
  ),
};
