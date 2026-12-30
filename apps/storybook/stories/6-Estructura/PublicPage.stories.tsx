import type { Meta, StoryObj } from '@storybook/react-vite';
import { DownloadSimpleIcon, FilePdfIcon, LinkBreakIcon, SunIcon } from '@phosphor-icons/react';
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  Input,
  PublicPage,
  ServiceIcon,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@autonexhub/react';
import { COVER_ART } from '../cover-art';

/** Lo que ve quien aún no ha entrado o alguien de fuera: no lleva `AppShell`. */
const meta: Meta<typeof PublicPage> = {
  title: 'Estructura/AppShell',
  component: PublicPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true }, docs: { story: { inline: false, height: '720px' } } },
};
export default meta;
type Story = StoryObj<typeof PublicPage>;

/** Con `image`, una foto a la derecha. Igual para cambiar la contraseña y para aceptar una invitación. */
export const PublicPageEntrar: Story = {
  name: 'PublicPage: entrar',
  args: {
    image: COVER_ART,
    title: 'Hola de nuevo',
    description: 'Entra con tu correo y tu contraseña.',
    footer: '© 2026 Autonex',
    children: (
      <form onSubmit={(e) => e.preventDefault()}>
        <FieldGroup>
          <Field>
            <Button type="button" variant="outline">
              <ServiceIcon service="google" size="sm" data-icon="inline-start" /> Continuar con Google
            </Button>
          </Field>
          <FieldSeparator>o con tu correo</FieldSeparator>
          <Field>
            <FieldLabel htmlFor="correo">Correo</FieldLabel>
            <Input id="correo" type="email" autoComplete="username" placeholder="Ej.: nombre@empresa.com" />
          </Field>
          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="clave">Contraseña</FieldLabel>
              <FieldDescription><a href="#olvidada">¿La has olvidado?</a></FieldDescription>
            </div>
            <Input id="clave" type="password" autoComplete="current-password" placeholder="Tu contraseña" />
          </Field>
          <Field>
            <Button type="submit">Entrar</Button>
          </Field>
        </FieldGroup>
      </form>
    ),
  },
};

/** Sin `title`, el centro es de lo que se le ponga: una reserva, una prueba, un archivo compartido. Los botones de la página, en `actions`. */
export const PublicPageDentro: Story = {
  name: 'PublicPage: con un archivo compartido',
  decorators: [(Story) => <TooltipProvider><Story /></TooltipProvider>],
  args: {
    actions: (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Pasar a claro u oscuro"><SunIcon /></Button>
        </TooltipTrigger>
        <TooltipContent>Pasar a claro u oscuro</TooltipContent>
      </Tooltip>
    ),
    children: (
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle><h1>Horario de verano.pdf</h1></CardTitle>
          <CardDescription>1,2 MB</CardDescription>
          <CardAction>
            <Button><DownloadSimpleIcon data-icon="inline-start" /> Descargar</Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <EmptyState icon={<FilePdfIcon />} title="No se puede ver aquí" description="Descárgalo para abrirlo." />
        </CardContent>
      </Card>
    ),
  },
};

/** Si solo hay algo que decir, un icono, el título y qué hacer. */
export const PublicPageCaducado: Story = {
  name: 'PublicPage: un enlace caducado',
  args: {
    icon: <LinkBreakIcon />,
    title: 'Este enlace ya no vale',
    description: 'Los enlaces para cambiar la contraseña duran una hora. Pide otro y ábrelo desde tu correo.',
    footer: '© 2026 Autonex',
    children: <Button className="self-center">Pedir otro enlace</Button>,
  },
};
