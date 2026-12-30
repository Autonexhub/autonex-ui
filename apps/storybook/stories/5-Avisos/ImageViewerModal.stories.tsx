import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ImageViewerModal, Button } from '@autonexhub/react';

const meta: Meta<typeof ImageViewerModal> = {
  title: 'Avisos y ventanas/Dialog',
  component: ImageViewerModal,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Visor de imagen a pantalla completa con descarga. Los textos se pasan con `labels` (por defecto en español).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ImageViewerModal>;

// Imagen de ejemplo dentro de la propia historia, sin red.
const sample =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="#E7DDD5"/><circle cx="580" cy="150" r="60" fill="#CF8057"/><path d="M0 500 260 220 440 400 560 300 800 500Z" fill="#7C8A87"/></svg>',
  );

function Visor({ url }: { url: string }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Ver imagen
      </Button>
      <ImageViewerModal isOpen={open} onClose={() => setOpen(false)} imageUrl={url} imageAlt="Imagen de ejemplo" />
    </>
  );
}

export const ImageViewerModalDefault: Story = {
  name: 'ImageViewerModal: una imagen',
  parameters: { docs: { story: { inline: false, height: '560px' } } },
  render: () => <Visor url={sample} />,
};

export const ImageViewerModalLoadError: Story = {
  name: 'ImageViewerModal: no se puede cargar',
  parameters: { docs: { story: { inline: false, height: '400px' } } },
  render: () => <Visor url="data:image/png;base64,AAAA" />,
};
