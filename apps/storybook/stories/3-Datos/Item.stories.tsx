import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaretRight, Copy, DotsThree, FilePdf, Globe, PencilSimple, Phone, WhatsappLogo } from '@phosphor-icons/react';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemTitle,
  SortableList,
  SortableRow,
} from '@autonexhub/react';

/**
 * Una fila con icono o avatar, título, texto y acciones. Para listas de cosas que no son una tabla. Si lleva un control
 * que se rellena o se enciende, `Field`.
 */
const meta: Meta<typeof Item> = {
  title: 'Datos/Item',
  component: Item,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Item>;

const CONVERSACIONES = [
  { icon: WhatsappLogo, title: 'Reserva de pista de pádel', text: 'Pregunta si hay hueco el sábado por la mañana y reserva a las 10:00.', time: 'hace 5 min' },
  { icon: Phone, title: 'Horario de la piscina en agosto', text: 'Quiere saber a qué hora cierra y si puede ir con un invitado.', time: 'hace 1 h' },
  { icon: Globe, title: 'Precio del bono de diez sesiones', text: 'Pide las tarifas y cuándo caduca el bono.', time: 'ayer' },
];

/** Con `asChild` y un enlace dentro, la fila entera se pulsa. Si no lleva a otra página, un botón. */
export const ParaAbrir: Story = {
  name: 'Lista para abrir',
  render: () => (
    <ItemGroup className="w-[28rem] gap-1">
      {CONVERSACIONES.map(({ icon: Icon, title, text, time }) => (
        <Item key={title} asChild>
          <a href="#conversacion">
            <ItemMedia variant="icon">
              <Icon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
              <ItemDescription>{text}</ItemDescription>
            </ItemContent>
            <ItemActions className="text-xs text-muted-foreground">
              {time}
              <CaretRight className="size-4" />
            </ItemActions>
          </a>
        </Item>
      ))}
    </ItemGroup>
  ),
};

const COMIENZOS = [
  { icon: Copy, title: 'Desde una plantilla', text: 'Con los horarios y las tarifas de otro centro.' },
  { icon: PencilSimple, title: 'Desde cero', text: 'Rellenas tú cada apartado.' },
];

/** Lo mismo con un `<button>` dentro. */
export const ParaElegir: Story = {
  name: 'Lista para elegir',
  render: () => (
    <ItemGroup className="w-96 gap-2">
      {COMIENZOS.map(({ icon: Icon, title, text }) => (
        <Item key={title} variant="outline" asChild>
          <button type="button">
            <ItemMedia variant="icon">
              <Icon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
              <ItemDescription>{text}</ItemDescription>
            </ItemContent>
          </button>
        </Item>
      ))}
    </ItemGroup>
  ),
};

const CAMPOS: Record<string, { name: string; kind: string }> = {
  centro: { name: 'Centro', kind: 'Lista de opciones' },
  alta: { name: 'Fecha de alta', kind: 'Fecha' },
  tutor: { name: 'Nombre del tutor', kind: 'Texto' },
  bono: { name: 'Sesiones del bono', kind: 'Número' },
};

function Fields() {
  const [ids, setIds] = useState(Object.keys(CAMPOS));
  return (
    <SortableList ids={ids} onReorder={setIds} className="w-96">
      {ids.map((id) => (
        <SortableRow key={id} id={id} handleLabel={`Mover «${CAMPOS[id].name}»`}>
          <ItemContent>
            <ItemTitle>{CAMPOS[id].name}</ItemTitle>
            <ItemDescription>{CAMPOS[id].kind}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="ghost" size="icon-sm" aria-label={`Editar «${CAMPOS[id].name}»`}>
              <PencilSimple />
            </Button>
          </ItemActions>
        </SortableRow>
      ))}
    </SortableList>
  );
}

/**
 * Con `SortableList` y un `SortableRow` por fila, para los campos de una ficha o las etapas de un embudo. Con el ratón se coge
 * de cualquier parte; con el dedo y con el teclado, del asa: espacio la coge, las flechas la llevan y espacio la suelta.
 */
export const ParaOrdenar: Story = {
  name: 'Lista para ordenar',
  render: () => <Fields />,
};

const persona = (
  <>
    <ItemMedia>
      <Avatar>
        <AvatarFallback>MG</AvatarFallback>
      </Avatar>
    </ItemMedia>
    <ItemContent>
      <ItemTitle>María García</ItemTitle>
      <ItemDescription>Recepción, turno de tarde</ItemDescription>
    </ItemContent>
    <ItemActions>
      <Button variant="ghost" size="icon-sm" aria-label="Más opciones">
        <DotsThree weight="bold" />
      </Button>
    </ItemActions>
  </>
);

/** Sin marco dentro de una tarjeta, con borde cuando va suelta y con fondo para destacarla. */
export const Variantes: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-3">
      <Item>{persona}</Item>
      <Item variant="outline">{persona}</Item>
      <Item variant="muted">{persona}</Item>
    </div>
  ),
};

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex w-96 flex-col gap-3">
      {(['default', 'sm', 'xs'] as const).map((size) => (
        <Item key={size} variant="outline" size={size}>
          <ItemMedia variant="icon">
            <Phone />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Llamada entrante</ItemTitle>
          </ItemContent>
          <ItemActions className="text-xs text-muted-foreground">14:32</ItemActions>
        </Item>
      ))}
    </div>
  ),
};

const FOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#CFE6F0"/><circle cx="58" cy="22" r="9" fill="#F2B35E"/><path d="M0 44h80v36H0z" fill="#3F93B5"/><path d="M0 56q10-6 20 0t20 0 20 0 20 0M0 68q10-6 20 0t20 0 20 0 20 0" fill="none" stroke="#fff" stroke-width="3"/></svg>')}`;

/** `ItemMedia` con `variant="image"`. Lo que no es una imagen lleva su icono en el mismo hueco, y los nombres quedan en línea. */
export const ConMiniatura: Story = {
  name: 'Con miniatura',
  render: () => (
    <ItemGroup className="w-96 gap-2">
      {[
        { title: 'Piscina exterior', text: 'Cuando pregunten cómo es la piscina', media: <img src={FOTO} alt="" /> },
        { title: 'Plano de las pistas', text: 'Cuando no encuentren su pista', media: <FilePdf className="size-5" /> },
      ].map(({ title, text, media }) => (
        <Item key={title} variant="outline" size="sm">
          <ItemMedia variant="image">{media}</ItemMedia>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{text}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="ghost" size="icon-sm" aria-label={`Opciones de «${title}»`}>
              <DotsThree weight="bold" />
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  ),
};

/** Para algo que espera respuesta. Las dos van en el pie, que en el móvil no le quita sitio al texto. */
export const CabeceraYPie: Story = {
  name: 'Con cabecera y pie, para responder',
  render: () => (
    <Item variant="outline" className="w-full max-w-96">
      <ItemHeader>
        <Badge variant="warning">Sin responder</Badge>
        <span className="text-xs text-muted-foreground">hasta hoy a las 18:00</span>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>¿Puedes cubrir aquagym?</ItemTitle>
        <ItemDescription>Jueves 8 de enero, de 10:00 a 10:45, en la piscina 2.</ItemDescription>
      </ItemContent>
      <ItemFooter className="justify-end">
        <Button variant="ghost" size="sm">
          No puedo
        </Button>
        <Button variant="outline" size="sm">
          Sí, la cubro
        </Button>
      </ItemFooter>
    </Item>
  ),
};
