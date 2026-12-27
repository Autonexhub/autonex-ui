import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { CaretRight, Copy, DotsThree, Globe, PencilSimple, Phone, WhatsappLogo } from '@phosphor-icons/react';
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

export const CabeceraYPie: Story = {
  name: 'Con cabecera y pie',
  render: () => (
    <Item variant="outline" className="w-96">
      <ItemHeader>
        <Badge variant="warning">Pendiente</Badge>
        <span className="text-xs text-muted-foreground">hace 5 min</span>
      </ItemHeader>
      <ItemContent>
        <ItemTitle>Cambio de cita</ItemTitle>
        <ItemDescription>Lucía Martín quiere pasar la del jueves al viernes por la tarde.</ItemDescription>
      </ItemContent>
      <ItemFooter>
        <span className="text-xs text-muted-foreground">7 mensajes</span>
        <Button variant="outline" size="sm">
          Abrir
        </Button>
      </ItemFooter>
    </Item>
  ),
};
