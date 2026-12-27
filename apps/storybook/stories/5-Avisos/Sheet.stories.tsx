import { Fragment, useState, type ComponentProps, type FormEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, DotsThree, DownloadSimple, Link, PhoneDisconnectIcon, PhoneIcon, Plus, Star, Trash, WrenchIcon } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Badge,
  Bubble,
  BubbleContent,
  Button,
  ChannelBadge,
  DatePicker,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  Input,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  LocationMultiSelect,
  Marker,
  MarkerContent,
  MarkerIcon,
  Message,
  MessageContent,
  MessageFooter,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  Page,
  PersonAvatar,
  PropSelect,
  ReplyComposer,
  ResponsiveList,
  ScoreBadge,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Skeleton,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  formatTime,
  type ChannelType,
  type ReplyMode,
} from '@autonexhub/react';
import { useUnsavedChanges } from '../unsaved-changes';

const meta: Meta<typeof Sheet> = {
  title: 'Avisos y ventanas/Sheet',
  component: Sheet,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, height: '760px' },
      description: {
        component:
          'El panel de la derecha: `<Sheet modal={false}>` y `<SheetContent inline>`. Flota sobre la página sin taparla, para ver el detalle de una fila o rellenar algo de más de 4 campos con la lista a la vista. Mide 440 px para rellenar y 560 px (`size="lg"`) para leer; en el móvil ocupa toda la pantalla. Se amplía hasta 960 px con el botón de al lado de la equis, arrastrando su borde o con las flechas, y recuerda el último ancho; un doble clic en el borde lo devuelve al suyo. La cabecera, las pestañas y los botones no se mueven y acaban en una línea: lo del medio se desplaza hasta ella, con `min-h-0 flex-1 overflow-y-auto` y su margen dentro. **¿Ventana o panel?** Está en [Ventanas y menús](?path=/docs/normas-ventanas-y-menús--docs). Sin `inline` es el menú de la aplicación en el móvil.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Sheet>;

/** La página de detrás. `AppShell` ya marca su tarjeta con `data-shell-panel-host`: aquí se hace a mano. */
const Behind = (page: ComponentProps<typeof Page>) => (
  <div className="h-svh bg-sidebar p-2">
    <div data-shell-panel-host className="relative h-full overflow-hidden rounded-2xl bg-background shadow-sm">
      <div className="h-full overflow-y-auto">
        <Page {...page} />
      </div>
    </div>
  </div>
);

const TwoLines = ({ title, detail }: { title: string; detail: string }) => (
  <>
    <p className="font-medium">{title}</p>
    <p className="text-muted-foreground">{detail}</p>
  </>
);

const TEAM = [
  { id: 1, name: 'Lucía Martín', email: 'lucia@gimnasio-ejemplo.es', role: 'Dirección' },
  { id: 2, name: 'Marc Roca', email: 'marc@gimnasio-ejemplo.es', role: 'Coordinación' },
  { id: 3, name: 'Nora Gil', email: 'nora@gimnasio-ejemplo.es', role: 'Técnica' },
  { id: 4, name: 'Pol Serra', email: 'pol@gimnasio-ejemplo.es', role: 'Técnico' },
];
const LOCATIONS = [
  { id: 1, name: 'Centro Norte' },
  { id: 2, name: 'Centro Sur' },
  { id: 3, name: 'Piscina' },
];
const ROLES = {
  direccion: { label: 'Dirección', can: 'Lo ve y lo cambia todo, también las facturas.' },
  coordinacion: { label: 'Coordinación', can: 'Organiza los horarios y al equipo de sus centros.' },
  tecnico: { label: 'Técnico', can: 'Ve su calendario y pide sustituciones.' },
};

function AddPerson() {
  const [open, setOpen] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<keyof typeof ROLES>('coordinacion');
  const [locations, setLocations] = useState([1, 3]);
  const [missing, setMissing] = useState(false);
  const close = () => {
    setOpen(false);
    setEmail('');
    setName('');
    setMissing(false);
  };
  const { asking, tryClose, question } = useUnsavedChanges(email !== '' || name !== '', close);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (email.includes('@')) close();
    else setMissing(true);
  };

  return (
    <Behind
      title="Equipo"
      description="Quién trabaja aquí y qué puede hacer."
      actions={
        <Button onClick={() => setOpen(true)}>
          <Plus data-icon="inline-start" /> Añadir
        </Button>
      }
    >
      <ResponsiveList
        ariaLabel="Equipo"
        items={TEAM}
        getKey={(p) => p.id}
        columns={[
          {
            key: 'name',
            header: 'Persona',
            cell: (p) => (
              <div className="flex items-center gap-3">
                <PersonAvatar person={p} />
                <div>
                  <TwoLines title={p.name} detail={p.email} />
                </div>
              </div>
            ),
          },
          { key: 'role', header: 'Rol', cell: (p) => p.role },
        ]}
        renderCard={(p) => <TwoLines title={p.name} detail={p.role} />}
      />
      <Sheet open={open} onOpenChange={(next) => !next && tryClose()} modal={false}>
        <SheetContent
          inline
          // Sin esto, en Docs el foco movería la página.
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => asking && e.preventDefault()}
        >
          <SheetHeader>
            <SheetTitle>Añadir a alguien</SheetTitle>
            <SheetDescription>Le llega un correo para entrar.</SheetDescription>
          </SheetHeader>
          <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <FieldGroup className="min-h-0 flex-1 overflow-y-auto p-6">
              <FieldSet>
                <FieldLegend>Quién es</FieldLegend>
                <FieldGroup>
                  <Field data-invalid={missing || undefined}>
                    <FieldLabel htmlFor="persona-correo">Correo electrónico</FieldLabel>
                    <Input
                      id="persona-correo"
                      type="email"
                      placeholder="Ej.: nora@tuempresa.es"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setMissing(false);
                      }}
                      aria-invalid={missing || undefined}
                      aria-describedby={missing ? 'persona-correo-error' : undefined}
                    />
                    {missing && <FieldError id="persona-correo-error">Escribe un correo completo, con su @.</FieldError>}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="persona-nombre">Nombre</FieldLabel>
                    <Input id="persona-nombre" placeholder="Ej.: Nora Gil" value={name} onChange={(e) => setName(e.target.value)} />
                    <FieldDescription>Si lo dejas vacío, lo pone al entrar.</FieldDescription>
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              <FieldSet>
                <FieldLegend>Qué puede hacer</FieldLegend>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="persona-rol">Rol</FieldLabel>
                    <Select value={role} onValueChange={(next) => setRole(next as keyof typeof ROLES)}>
                      <SelectTrigger id="persona-rol" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {Object.entries(ROLES).map(([value, { label }]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldDescription>{ROLES[role].can}</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="persona-centros">Centros</FieldLabel>
                    <LocationMultiSelect id="persona-centros" locations={LOCATIONS} value={locations} onChange={setLocations} />
                  </Field>
                  {locations.length > 0 && (
                    <ItemGroup>
                      {LOCATIONS.filter((l) => locations.includes(l.id)).map((l) => (
                        <Item key={l.id} role="listitem" variant="outline" size="xs">
                          <ItemContent>
                            <ItemTitle>{l.name}</ItemTitle>
                          </ItemContent>
                          <ItemActions>
                            <Select defaultValue={l.id === 1 ? 'editar' : 'ver'}>
                              <SelectTrigger size="sm" aria-label={`Permiso en ${l.name}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectItem value="ver">Solo ver</SelectItem>
                                  <SelectItem value="editar">Ver y cambiar</SelectItem>
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </ItemActions>
                        </Item>
                      ))}
                    </ItemGroup>
                  )}
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="persona-avisos">Avisarle por correo</FieldLabel>
                  <FieldDescription>Cuando cambie el horario de sus centros.</FieldDescription>
                </FieldContent>
                <Switch id="persona-avisos" defaultChecked />
              </Field>
            </FieldGroup>
            <SheetFooter>
              <p className="mr-auto text-muted-foreground tabular-nums">
                {locations.length === 1 ? '1 centro' : `${locations.length} centros`}
              </p>
              <Button type="button" variant="outline" onClick={tryClose}>
                Cancelar
              </Button>
              <Button type="submit">Enviar invitación</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
      {question}
    </Behind>
  );
}

/**
 * Los campos van por secciones, y los botones siempre a la vista. Al enviar sin correo, el error sale en su campo. Si hay
 * algo escrito, la equis, Esc, Cancelar y el clic fuera preguntan antes de perderlo.
 */
export const Formulario: Story = { render: () => <AddPerson /> };

interface Conversation {
  id: number;
  name: string;
  topic: string;
  channel: ChannelType;
  done: boolean;
  score: number;
  start: string;
  length: string;
  /** Lo que ha hecho el agente. */
  step: string;
  /** Lo que alguien del equipo dejó apuntado. */
  note?: { text: string; at: string };
}
const CONVERSATIONS: Conversation[] = [
  { id: 1, name: 'Anna Puig', topic: 'Quiere cambiar la clase del jueves', channel: 'whatsapp', done: false, score: 72, start: '10:42', length: '4:10', step: 'Ha mirado los huecos libres', note: { text: 'Prefiere el turno de tarde.', at: '10:50' } },
  { id: 2, name: 'Marc Vidal', topic: 'Pregunta el precio del bono', channel: 'voice', done: true, score: 90, start: '10:15', length: '1:30', step: 'Ha consultado los precios', note: { text: 'Le mando las tarifas por correo.', at: '11:20' } },
  { id: 3, name: 'Laia Serra', topic: 'Confirma la reserva de las 18:00', channel: 'instagram', done: true, score: 85, start: '9:58', length: '0:52', step: 'Ha consultado la reserva' },
];

const Status = ({ done }: { done: boolean }) => <Badge variant={done ? 'success' : 'warning'}>{done ? 'Resuelta' : 'Pendiente'}</Badge>;

function Conversations({ selected, onSelect }: { selected: number | null; onSelect: (id: number) => void }) {
  return (
    <div data-list>
      <ResponsiveList
        ariaLabel="Conversaciones"
        items={CONVERSATIONS}
        getKey={(c) => c.id}
        getRowLabel={(c) => c.name}
        activeKey={selected}
        onItemClick={(c) => onSelect(c.id)}
        columns={[
          { key: 'name', header: 'Conversación', cell: (c) => <TwoLines title={c.name} detail={c.topic} /> },
          { key: 'status', header: 'Estado', cell: (c) => <Status done={c.done} /> },
          { key: 'channel', header: 'Canal', cell: (c) => <ChannelBadge channel={c.channel} /> },
        ]}
        renderCard={(c) => (
          <div className="flex items-start justify-between gap-4">
            <div>
              <TwoLines title={c.name} detail={c.topic} />
            </div>
            <Status done={c.done} />
          </div>
        )}
      />
    </div>
  );
}

/** Pulsar otra fila cambia el panel: sin esto, el clic lo cerraría. */
const keepOnList = (e: { target: EventTarget | null; preventDefault: () => void }) => {
  if ((e.target as HTMLElement).closest('[data-list]')) e.preventDefault();
};

const DEPARTMENTS = [
  { id: 'recepcion', label: 'Recepción' },
  { id: 'administracion', label: 'Administración' },
];

/** Lo dicho, con las notas del equipo entre medias, y la caja para seguir. En una llamada, solo se deja una nota. */
function Messages({ conversation: c }: { conversation: Conversation }) {
  const call = c.channel === 'voice';
  const [mode, setMode] = useState<ReplyMode>(call ? 'note' : 'reply');
  const [text, setText] = useState('');
  const [ours, setOurs] = useState(c.note ? [{ ...c.note, mode: 'note' as ReplyMode }] : []);
  const talk = [
    { us: true, text: 'Hola, soy el agente de Gimnasio Norte. ¿En qué te ayudo?' },
    { us: false, text: `${c.topic}. ¿Me lo miras?` },
    { us: true, text: 'Claro, lo miro ahora mismo.' },
    { us: false, text: 'Gracias. Si hace falta, llamadme por la tarde.' },
    { us: true, text: 'Apuntado. ¿Necesitas algo más?' },
  ];
  return (
    <>
      <MessageScrollerProvider autoScroll defaultScrollPosition={call ? 'start' : 'end'}>
        <MessageScroller className="h-auto flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="gap-5 p-6">
              <MessageScrollerItem messageId="inicio">
                <Marker variant="separator">
                  {call && (
                    <MarkerIcon>
                      <PhoneIcon />
                    </MarkerIcon>
                  )}
                  <MarkerContent>{call ? `Inicio de la llamada, hoy a las ${c.start}` : `Hoy, ${c.start}`}</MarkerContent>
                </Marker>
              </MessageScrollerItem>
              {talk.map(({ us, text }, i) => (
                <Fragment key={text}>
                  <MessageScrollerItem messageId={`dicho-${i}`}>
                    <Message align={us ? 'end' : 'start'}>
                      <MessageContent>
                        <Bubble variant={us ? 'agent' : 'muted'}>
                          <BubbleContent>{text}</BubbleContent>
                        </Bubble>
                        {(i === 0 || i === 1) && <MessageFooter>{us ? 'Agente IA' : c.name}</MessageFooter>}
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                  {i === 2 && (
                    <MessageScrollerItem messageId="hecho">
                      <Marker className="justify-end">
                        <Badge variant="outline">
                          <WrenchIcon data-icon="inline-start" /> {c.step}
                        </Badge>
                      </Marker>
                    </MessageScrollerItem>
                  )}
                </Fragment>
              ))}
              <MessageScrollerItem messageId="fin">
                <Marker variant="separator">
                  {call && (
                    <MarkerIcon>
                      <PhoneDisconnectIcon />
                    </MarkerIcon>
                  )}
                  <MarkerContent>{call ? `Fin de la llamada, ${c.length}` : c.done ? 'Conversación terminada' : 'Espera a una persona'}</MarkerContent>
                </Marker>
              </MessageScrollerItem>
              {ours.map((m, i) => (
                <MessageScrollerItem key={i} messageId={`equipo-${i}`}>
                  <Message align="end">
                    <MessageContent>
                      <Bubble variant={m.mode === 'note' ? 'note' : 'tinted'}>
                        <BubbleContent>{m.text}</BubbleContent>
                      </Bubble>
                      <MessageFooter>{m.mode === 'note' ? `Nota de Lucía, ${m.at}` : `Lucía, ${m.at}`}</MessageFooter>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      <div className="border-t px-6 py-4">
        <ReplyComposer
          value={text}
          onValueChange={setText}
          mode={mode}
          onModeChange={call ? undefined : setMode}
          onSend={(sent) => {
            setOurs((all) => [...all, { text: sent, mode, at: formatTime(new Date()) }]);
            setText('');
          }}
          hint={`Le llega a ${c.name.split(' ')[0]} por ${c.channel === 'whatsapp' ? 'WhatsApp' : 'Instagram'}`}
        />
      </div>
    </>
  );
}

function Detail({ conversation: c }: { conversation: Conversation }) {
  const [department, setDepartment] = useState<(typeof DEPARTMENTS)[number] | null>(null);
  const [callback, setCallback] = useState<string | null>(null);
  const data: [string, ReactNode][] = [
    ['Canal', <ChannelBadge channel={c.channel} />],
    ['Empezó', c.start],
    ['Duró', c.length],
    ['RAP Score', <ScoreBadge score={c.score} />],
    ['Centro', 'Centro Norte'],
    ['Departamento', <PropSelect value={department} options={DEPARTMENTS} emptyLabel="Sin departamento" ariaLabel="Cambiar departamento" onChange={(id) => setDepartment(DEPARTMENTS.find((d) => d.id === id) ?? null)} align="end" />],
    ['Volver a llamar', <DatePicker value={callback} onChange={setCallback} placeholder="Sin fecha" aria-label="Cambiar el día de volver a llamar" align="end" />],
  ];
  return (
    <Tabs defaultValue="mensajes" className="min-h-0 flex-1 gap-0">
      <div className="flex items-center justify-between gap-2 border-b px-6 py-4">
        <TabsList>
          <TabsTrigger value="mensajes">Mensajes</TabsTrigger>
          <TabsTrigger value="resumen">Resumen</TabsTrigger>
          <TabsTrigger value="datos">Datos</TabsTrigger>
        </TabsList>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Acciones de la conversación de ${c.name}`}>
              <DotsThree weight="bold" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <Star /> Destacar
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Link /> Copiar enlace
              </DropdownMenuItem>
              <DropdownMenuItem>
                <DownloadSimple /> Descargar
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive">
                <Trash /> Borrar
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <TabsContent value="mensajes" className="flex min-h-0 flex-col">
        <Messages conversation={c} />
      </TabsContent>
      <TabsContent value="resumen" className="overflow-y-auto p-6">
        <p>{c.topic}. El agente lo ha mirado y le ha preguntado si necesita algo más.</p>
      </TabsContent>
      <TabsContent value="datos" className="overflow-y-auto px-3 py-4">
        <ItemGroup className="gap-0">
          {data.map(([label, value]) => (
            <Item key={label} role="listitem" size="xs">
              <ItemContent>
                <ItemDescription>{label}</ItemDescription>
              </ItemContent>
              <ItemActions>{value}</ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </TabsContent>
    </Tabs>
  );
}

function ConversationDetail() {
  const [selected, setSelected] = useState<number | null>(1);
  const index = CONVERSATIONS.findIndex((c) => c.id === selected);
  const c = CONVERSATIONS[index];
  return (
    <Behind title="Conversaciones" description="Lo que han hablado hoy tus clientes con el agente.">
      <Conversations selected={selected} onSelect={setSelected} />
      <Sheet open={c !== undefined} onOpenChange={(open) => !open && setSelected(null)} modal={false}>
        <SheetContent inline size="lg" onOpenAutoFocus={(e) => e.preventDefault()} onPointerDownOutside={keepOnList}>
          {c && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <SheetTitle>{c.name}</SheetTitle>
                  <Status done={c.done} />
                </div>
                <SheetDescription>{c.topic}</SheetDescription>
              </SheetHeader>
              <Detail key={c.id} conversation={c} />
              <SheetFooter>
                <div className="mr-auto flex items-center gap-1">
                  <Button variant="ghost" size="icon-sm" aria-label="Anterior" disabled={index === 0} onClick={() => setSelected(CONVERSATIONS[index - 1].id)}>
                    <ArrowUp />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Siguiente"
                    disabled={index === CONVERSATIONS.length - 1}
                    onClick={() => setSelected(CONVERSATIONS[index + 1].id)}
                  >
                    <ArrowDown />
                  </Button>
                  <span className="hidden text-muted-foreground tabular-nums sm:inline">
                    {index + 1} de {CONVERSATIONS.length}
                  </span>
                </div>
                <Button variant="outline">Ver el contacto</Button>
                {!c.done && <Button>Resolver</Button>}
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </Behind>
  );
}

/**
 * La fila abierta queda marcada. Pulsar otra, o las flechas de abajo, cambia el panel sin cerrarlo. Debajo de los mensajes
 * se responde o se deja una nota; en la llamada de Marc, solo una nota.
 */
export const Detalle: Story = { name: 'Detalle de una fila', render: () => <ConversationDetail /> };

/** El panel se abre al momento con lo que ya sabe la fila; lo demás llega después, con su misma forma. */
export const Cargando: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    const c = CONVERSATIONS[0];
    return (
      <Behind title="Conversaciones" description="Lo que han hablado hoy tus clientes con el agente.">
        <Conversations selected={open ? c.id : null} onSelect={() => setOpen(true)} />
        <Sheet open={open} onOpenChange={setOpen} modal={false}>
          <SheetContent inline size="lg" onOpenAutoFocus={(e) => e.preventDefault()} onPointerDownOutside={keepOnList}>
            <SheetHeader>
              <SheetTitle>{c.name}</SheetTitle>
              <SheetDescription>{c.topic}</SheetDescription>
            </SheetHeader>
            <div role="status" aria-label="Cargando la conversación" className="flex flex-col gap-5 p-6">
              <Skeleton className="h-9 w-64" />
              <Skeleton className="ml-auto h-14 w-3/4" />
              <Skeleton className="h-10 w-1/2" />
              <Skeleton className="ml-auto h-10 w-2/3" />
              <Skeleton className="h-14 w-3/5" />
            </div>
          </SheetContent>
        </Sheet>
      </Behind>
    );
  },
};
