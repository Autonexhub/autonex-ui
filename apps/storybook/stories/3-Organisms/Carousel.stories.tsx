import type { Meta, StoryObj } from '@storybook/react';
import {
  Card,
  CardContent,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@autonexhub/react';

/** Varias tarjetas o fotos que se pasan de una en una, con las flechas, arrastrando o con el teclado. */
const meta: Meta<typeof Carousel> = {
  title: '3-Organisms/Carousel',
  component: Carousel,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Carousel>;

const FOTOS = ['Recepción', 'Piscina', 'Sala', 'Pádel', 'Sauna'];

/** Cuántas se ven a la vez lo dice el ancho de cada una, con `basis-*`. Sin él, una. */
export const Horizontal: Story = {
  render: () => (
    <Carousel opts={{ align: 'start' }} className="mx-12 w-64 sm:w-80">
      <CarouselContent>
        {FOTOS.map((foto) => (
          <CarouselItem key={foto} className="basis-1/2">
            <Card className="m-1">
              <CardContent className="flex aspect-square items-center justify-center">{foto}</CardContent>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
};

/** En vertical hay que darle un alto. */
export const Vertical: Story = {
  render: () => (
    <Carousel opts={{ align: 'start' }} orientation="vertical" className="my-12 w-64">
      <CarouselContent className="h-56">
        {FOTOS.map((foto) => (
          <CarouselItem key={foto} className="basis-1/2">
            <Card className="m-1">
              <CardContent className="flex items-center justify-center">{foto}</CardContent>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
};
