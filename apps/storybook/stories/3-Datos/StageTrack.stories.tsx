import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ArrowRightIcon, CaretDownIcon } from '@phosphor-icons/react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  StageTrack,
} from '@autonexhub/react';

const meta: Meta<typeof StageTrack> = {
  title: 'Datos/Progress',
  component: StageTrack,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Por qué etapa va un proceso, como una candidatura o un negocio, y qué día entró en cada una. Las hechas, en verde; la actual, en azul y con su nombre; las que faltan, vacías. El nombre de las demás sale al pasar por encima o con el teclado. Si una fecha no se sabe, esa etapa sale sin ella. No cambia nada: para eso, debajo van el botón de la siguiente y el menú de las demás.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof StageTrack>;

const thisYear = (day: number) => new Date(new Date().getFullYear(), 0, day);
const STAGES = [
  { id: 'nueva', name: 'Nueva', date: thisYear(2) },
  { id: 'revision', name: 'En revisión', date: thisYear(5) },
  { id: 'entrevista', name: 'Entrevista', date: thisYear(12) },
  { id: 'prueba', name: 'Prueba técnica' },
  { id: 'final', name: 'Entrevista final' },
  { id: 'oferta', name: 'Oferta' },
  { id: 'contratada', name: 'Contratada' },
];

function Candidate() {
  const [stages, setStages] = useState(STAGES);
  const [current, setCurrent] = useState('entrevista');
  const at = stages.findIndex((s) => s.id === current);
  const next = stages[at + 1];
  const move = (id: string) => {
    setCurrent(id);
    setStages((all) => all.map((s) => (s.id === id ? { ...s, date: new Date() } : s)));
  };
  return (
    <Card size="sm" className="w-[32rem] max-w-full">
      <CardHeader>
        <CardTitle>Etapa del proceso</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <StageTrack stages={stages} current={current} done={!next} />
        <div className="flex flex-wrap items-center gap-2">
          {next && (
            <Button size="sm" onClick={() => move(next.id)}>
              Pasar a {next.name.toLowerCase()} <ArrowRightIcon data-icon="inline-end" />
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline">
                Otra etapa <CaretDownIcon data-icon="inline-end" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuRadioGroup value={current} onValueChange={move}>
                {stages.map((s) => (
                  <DropdownMenuRadioItem key={s.id} value={s.id}>
                    {s.name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}

export const StageTrackConSusBotones: Story = { name: 'StageTrack: con sus botones', render: () => <Candidate /> };

/** En una columna estrecha, el nombre sube encima. Caben siete etapas en 280 px. */
export const StageTrackEstrecho: Story = {
  name: 'StageTrack: en una columna estrecha',
  render: () => (
    <div className="w-[280px]">
      <StageTrack stages={STAGES} current="entrevista" />
    </div>
  ),
};

/** Si se cierra antes de acabar, lo que faltaba ya no sale: en su lugar, cómo se cerró y cuándo. */
export const StageTrackCerrado: Story = {
  name: 'StageTrack: cerrado antes de acabar',
  render: () => (
    <div className="w-[28rem] max-w-full">
      <StageTrack stages={STAGES} current="entrevista" closed={{ name: 'Descartada', date: thisYear(14) }} />
    </div>
  ),
};
