import { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Toaster, toast } from '@autonexhub/react';

const meta: Meta = {
  title: 'Avisos y ventanas/Alert',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, height: '460px' },
      description: {
        component: `
El aviso que confirma algo y se va solo. Es un \`Alert\` que flota abajo a la derecha: los mismos colores, iconos y esquinas. Lo que impide seguir no va aquí: va en la página, con \`Alert\`.

\`<Toaster />\` se monta una vez en la raíz de la aplicación y se llama desde cualquier sitio:

\`\`\`tsx
import { toast } from '@autonexhub/react';

toast.success('Cambios guardados');
toast.error('No se ha podido conectar', { action: { label: 'Reintentar', onClick: retry } });

// Se mueve solo de «Guardando…» a guardado o a error
toast.promise(save(), { loading: 'Guardando…', success: 'Cambios guardados', error: 'No se ha podido guardar' });
\`\`\`

Sale en claro o en oscuro según el \`ThemeProvider\` de \`next-themes\`. Si la aplicación no lo usa, se le dice con \`theme\`; si no, sigue al ordenador.
`,
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/** Los avisos de una historia, fijos y desplegados para verlos todos a la vez. */
function Avisos({ show, dark }: { show: () => void; dark: boolean }) {
  useEffect(() => {
    show();
    return () => {
      toast.dismiss();
    };
  }, [show]);
  return (
    <div className="h-110">
      <Toaster theme={dark ? 'dark' : 'light'} expand visibleToasts={9} duration={Infinity} />
    </div>
  );
}

const tipos = () => {
  toast('Sincronización programada');
  toast.info('Hay una versión nueva');
  toast.loading('Guardando…');
  toast.success('Cambios guardados');
  toast.warning('El teléfono ya lo tiene otro contacto');
  toast.error('No se ha podido conectar');
};

const acciones = () => {
  toast('Contacto eliminado', { action: { label: 'Deshacer', onClick: () => toast.success('Contacto recuperado') } });
  toast.error('No se ha podido conectar', {
    description: 'HubSpot no responde.',
    action: { label: 'Reintentar', onClick: () => toast.success('Conectado') },
  });
};

export const SonnerTipos: Story = { name: 'Sonner: tipos', render: (_, { globals }) => <Avisos show={tipos} dark={globals.theme === 'Oscuro'} /> };

export const SonnerConAccion: Story = {
  name: 'Sonner: con texto y acción',
  parameters: { docs: { story: { height: '220px' } } },
  render: (_, { globals }) => <Avisos show={acciones} dark={globals.theme === 'Oscuro'} />,
};
