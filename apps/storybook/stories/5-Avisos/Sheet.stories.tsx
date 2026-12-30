import { Fragment, useState, type FormEvent, type ReactNode } from 'react';
import { DotsThree, DownloadSimple, Link, PhoneDisconnectIcon, PhoneIcon, Plus, Star, Trash, WrenchIcon } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Avatar,
  AvatarFallback,
  Badge,
  Bubble,
  BubbleContent,
  Button,
  ChannelBadge,
  DataList,
  DataRow,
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
  ItemMedia,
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
  PersonAvatar,
  PropSelect,
  ReplyComposer,
  ResponsiveList,
  RowNav,
  ScoreBadge,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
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
  initialsFromName,
  useUnsavedChanges,
  useWideEnough,
  type ChannelType,
  type ReplyMode,
} from '@autonexhub/react';
import { Behind } from '../behind';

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
          'El panel de la derecha: `<Sheet modal={false}>` y `<SheetContent inline>`. Flota sobre la página sin taparla, para ver el detalle de una fila o rellenar algo de más de 4 campos con la lista a la vista. Mide 440 px para rellenar, 560 px (`size="lg"`) para leer y 900 px (`size="xl"`) si al lado de lo que se lee van sus datos; en el móvil ocupa toda la pantalla. Se amplía con el botón de al lado de la equis, arrastrando su borde o con las flechas, y recuerda el último ancho; un doble clic en el borde lo devuelve al suyo. La cabecera, las pestañas y los botones no se mueven y acaban en una línea: lo del medio se desplaza hasta ella, con `relative min-h-0 flex-1 overflow-y-auto` y su margen dentro. **¿Ventana o panel?** Está en [Ventanas y menús](?path=/docs/normas-ventanas-y-menús--docs). Sin `inline` es el menú de la aplicación en el móvil.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Sheet>;

const TwoLines = ({ title, detail }: { title: string; detail: string }) => (
  <>
    <p className="font-medium">{title}</p>
    <p className="text-muted-foreground">{detail}</p>
  </>
);

const LOCATIONS = [
  { id: 1, name: 'Centro Norte' },
  { id: 2, name: 'Centro Sur' },
  { id: 3, name: 'Piscina' },
];
const ROLES = {
  direccion: { label: 'Dirección', can: 'Lo ve y lo cambia todo, también las facturas.' },
  coordinacion: { label: 'Coordinación', can: 'Organiza los horarios y al equipo de sus centros.' },
  tecnico: { label: 'Equipo técnico', can: 'Ve su calendario y pide sustituciones.' },
};
interface Person {
  id: number;
  name: string;
  email: string;
  role: keyof typeof ROLES;
}
const TEAM: Person[] = [
  { id: 1, name: 'Lucía Martín', email: 'lucia@gimnasio-ejemplo.es', role: 'direccion' },
  { id: 2, name: 'Marc Roca', email: 'marc@gimnasio-ejemplo.es', role: 'coordinacion' },
  { id: 3, name: 'Nora Gil', email: 'nora@gimnasio-ejemplo.es', role: 'tecnico' },
  { id: 4, name: 'Pol Serra', email: 'pol@gimnasio-ejemplo.es', role: 'tecnico' },
];
const SOMEONE: Person = { id: 0, name: '', email: '', role: 'coordinacion' };

/** El equipo, con el panel para añadir a alguien o, al pulsar su fila, para cambiar lo suyo. */
function Team({ initial = SOMEONE }: { initial?: Person }) {
  const [team, setTeam] = useState(TEAM);
  const [open, setOpen] = useState(true);
  const [saved, setSaved] = useState(initial);
  const [person, setPerson] = useState(initial);
  const [locations, setLocations] = useState([1, 3]);
  const [missing, setMissing] = useState(false);
  const { email, name, role } = person;
  const editing = saved.id > 0;
  const start = (next: Person) => {
    setSaved(next);
    setPerson(next);
    setMissing(false);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setPerson(saved);
    setMissing(false);
  };
  const { asking, tryClose, question } = useUnsavedChanges(email !== saved.email || name !== saved.name || role !== saved.role, close);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return setMissing(true);
    setTeam(team.map((p) => (p.id === saved.id ? person : p)));
    setSaved(person);
    setOpen(false);
  };

  return (
    <Behind
      title="Equipo"
      description="Quién trabaja aquí y qué puede hacer."
      actions={
        <Button onClick={() => start(SOMEONE)}>
          <Plus data-icon="inline-start" /> Añadir
        </Button>
      }
    >
      <div data-list>
        <ResponsiveList
          ariaLabel="Equipo"
          items={team}
          getKey={(p) => p.id}
          getRowLabel={(p) => p.name}
          activeKey={open ? saved.id : null}
          onItemClick={start}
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
            { key: 'role', header: 'Rol', cell: (p) => ROLES[p.role].label },
          ]}
          renderCard={(p) => <TwoLines title={p.name} detail={ROLES[p.role].label} />}
        />
      </div>
      <Sheet open={open} onOpenChange={(next) => !next && tryClose()} modal={false}>
        <SheetContent
          inline
          // Sin esto, en Docs el foco movería la página.
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => (asking ? e.preventDefault() : keepOnList(e))}
        >
          <SheetHeader>
            <SheetTitle>{editing ? saved.name : 'Añadir a alguien'}</SheetTitle>
            <SheetDescription>{editing ? 'Lo que cambies lo verá al volver a entrar.' : 'Le llega un correo para entrar.'}</SheetDescription>
          </SheetHeader>
          <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <FieldGroup className="relative min-h-0 flex-1 overflow-y-auto p-6">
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
                        setPerson({ ...person, email: e.target.value });
                        setMissing(false);
                      }}
                      aria-invalid={missing || undefined}
                      aria-describedby={missing ? 'persona-correo-error' : undefined}
                    />
                    {missing && <FieldError id="persona-correo-error">Escribe un correo completo, con su @.</FieldError>}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="persona-nombre">Nombre</FieldLabel>
                    <Input id="persona-nombre" placeholder="Ej.: Nora Gil" value={name} onChange={(e) => setPerson({ ...person, name: e.target.value })} />
                    {!editing && <FieldDescription>Si lo dejas vacío, lo pone al entrar.</FieldDescription>}
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              <FieldSet>
                <FieldLegend>Qué puede hacer</FieldLegend>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="persona-rol">Rol</FieldLabel>
                    <Select value={role} onValueChange={(next) => setPerson({ ...person, role: next as keyof typeof ROLES })}>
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
              {editing ? (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive" className="mr-auto">
                      Eliminar
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Eliminar a {saved.name} del equipo?</AlertDialogTitle>
                      <AlertDialogDescription>Deja de poder entrar, y sus turnos se quedan sin nadie. No se puede deshacer.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        onClick={() => {
                          setTeam(team.filter((p) => p.id !== saved.id));
                          close();
                        }}
                      >
                        Eliminar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ) : (
                <p className="mr-auto text-muted-foreground tabular-nums">
                  {locations.length === 1 ? '1 centro' : `${locations.length} centros`}
                </p>
              )}
              <Button type="button" variant="outline" onClick={tryClose}>
                Cancelar
              </Button>
              <Button type="submit">{editing ? 'Guardar' : 'Enviar invitación'}</Button>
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
export const Formulario: Story = { render: () => <Team /> };

/**
 * «Eliminar» va abajo a la izquierda, lejos de «Guardar», y pregunta antes. Pulsar otra fila cambia de persona; con algo
 * escrito, la fila no actúa hasta que se contesta, y tampoco la barra lateral ni nada de la página (`useUnsavedChanges`).
 */
export const FormularioParaCambiar: Story = { name: 'Formulario para cambiar', render: () => <Team initial={TEAM[1]} /> };

interface Conversation {
  id: number;
  name: string;
  phone: string;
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
  { id: 1, name: 'Anna Puig', phone: '600 00 01 12', topic: 'Quiere cambiar la clase del jueves', channel: 'whatsapp', done: false, score: 72, start: '10:42', length: '4:10', step: 'Ha mirado los huecos libres', note: { text: 'Prefiere el turno de tarde.', at: '10:50' } },
  { id: 2, name: 'Marc Vidal', phone: '600 00 01 48', topic: 'Pregunta el precio del bono', channel: 'voice', done: true, score: 90, start: '10:15', length: '1:30', step: 'Ha consultado los precios', note: { text: 'Le mando las tarifas por correo.', at: '11:20' } },
  { id: 3, name: 'Laia Serra', phone: '600 00 01 73', topic: 'Confirma la reserva de las 18:00', channel: 'instagram', done: true, score: 85, start: '9:58', length: '0:52', step: 'Ha consultado la reserva' },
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
          to={{ name: c.name, channel: c.channel }}
        />
      </div>
    </>
  );
}

/** Lo que hace falta, en rem, para poner los datos al lado: 26 de conversación y 20 de datos. */
const TWO_COLUMNS = 46;

function Detail({ conversation: c }: { conversation: Conversation }) {
  const [department, setDepartment] = useState<(typeof DEPARTMENTS)[number] | null>(null);
  const [callback, setCallback] = useState<string | null>(null);
  const [body, wide] = useWideEnough(TWO_COLUMNS);
  const [picked, setPicked] = useState('mensajes');
  const rows = (data: [string, ReactNode][]) => (
    <DataList>
      {data.map(([label, value]) => (
        <DataRow key={label} label={label}>
          {value}
        </DataRow>
      ))}
    </DataList>
  );
  const details = (
    <>
      <Item className="flex-nowrap p-0">
        <ItemMedia>
          <Avatar size="lg">
            <AvatarFallback>{initialsFromName(c.name)}</AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="text-base">{c.name}</ItemTitle>
          <ItemDescription className="tabular-nums">{c.phone}</ItemDescription>
        </ItemContent>
      </Item>
      <Separator />
      {rows([
        ['Centro', 'Centro Norte'],
        ['Departamento', <PropSelect value={department} options={DEPARTMENTS} emptyLabel="Sin departamento" ariaLabel="Cambiar departamento" onChange={(id) => setDepartment(DEPARTMENTS.find((d) => d.id === id) ?? null)} align="end" />],
        ['Volver a llamar', <DatePicker value={callback} onChange={setCallback} placeholder="Sin fecha" aria-label="Cambiar el día de volver a llamar" align="end" />],
      ])}
      <Separator />
      {rows([
        ['Canal', <ChannelBadge channel={c.channel} />],
        ['Duró', c.length],
        ['RAP Score', <ScoreBadge score={c.score} />],
      ])}
    </>
  );
  return (
    <div ref={body} className="flex min-h-0 flex-1">
      {/* Con los datos al lado no hace falta su pestaña. */}
      <Tabs value={wide && picked === 'datos' ? 'mensajes' : picked} onValueChange={setPicked} className="min-h-0 min-w-0 flex-1 gap-0">
        <div className="flex items-center justify-between gap-2 border-b px-6 py-4">
          <TabsList>
            <TabsTrigger value="mensajes">Mensajes</TabsTrigger>
            <TabsTrigger value="resumen">Resumen</TabsTrigger>
            {!wide && <TabsTrigger value="datos">Datos</TabsTrigger>}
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
                  <Trash /> Eliminar
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <TabsContent value="mensajes" className="flex min-h-0 flex-col">
          <Messages conversation={c} />
        </TabsContent>
        <TabsContent value="resumen" className="relative overflow-y-auto p-6">
          <p>{c.topic}. El agente lo ha mirado y le ha preguntado si necesita algo más.</p>
        </TabsContent>
        {!wide && (
          <TabsContent value="datos" className="relative flex flex-col gap-3 overflow-y-auto p-6">
            {details}
          </TabsContent>
        )}
      </Tabs>
      {wide && (
        <aside aria-label="Datos" className="relative flex w-80 shrink-0 flex-col gap-3 overflow-y-auto border-l p-6">
          {details}
        </aside>
      )}
    </div>
  );
}

function ConversationDetail() {
  const [selected, setSelected] = useState<number | null>(1);
  const index = CONVERSATIONS.findIndex((c) => c.id === selected);
  const c = CONVERSATIONS[index];
  const beside = (step: number) => {
    const row = CONVERSATIONS[index + step];
    return row && (() => setSelected(row.id));
  };
  return (
    <Behind title="Conversaciones" description="Lo que han hablado hoy tus clientes con el agente.">
      <Conversations selected={selected} onSelect={setSelected} />
      <Sheet open={c !== undefined} onOpenChange={(open) => !open && setSelected(null)} modal={false}>
        <SheetContent inline size="xl" onOpenAutoFocus={(e) => e.preventDefault()} onPointerDownOutside={keepOnList}>
          {c && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <SheetTitle>{c.topic}</SheetTitle>
                  <Status done={c.done} />
                </div>
                <SheetDescription>Hoy a las {c.start}</SheetDescription>
              </SheetHeader>
              <Detail key={c.id} conversation={c} />
              <SheetFooter>
                <RowNav
                  index={index + 1}
                  total={CONVERSATIONS.length}
                  onPrevious={beside(-1)}
                  onNext={beside(1)}
                  className="mr-auto"
                />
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
 * Con `size="xl"`, la conversación a la izquierda y sus datos a la derecha. Si no caben las dos, como al estrecharlo o en
 * el móvil, los datos son otra pestaña (`useWideEnough`). Pulsar otra fila, las flechas de abajo (`RowNav`) o las teclas J y
 * K cambia el panel sin cerrarlo. En la llamada de Marc solo se puede dejar una nota.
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
          <SheetContent inline size="xl" onOpenAutoFocus={(e) => e.preventDefault()} onPointerDownOutside={keepOnList}>
            <SheetHeader>
              <SheetTitle>{c.topic}</SheetTitle>
              <SheetDescription>Hoy a las {c.start}</SheetDescription>
            </SheetHeader>
            <div role="status" aria-label="Cargando la conversación" className="@container flex min-h-0 flex-1">
              <div className="flex min-w-0 flex-1 flex-col gap-5 p-6">
                <Skeleton className="h-9 w-64" />
                <Skeleton className="ml-auto h-14 w-3/4" />
                <Skeleton className="h-10 w-1/2" />
                <Skeleton className="ml-auto h-10 w-2/3" />
                <Skeleton className="h-14 w-3/5" />
              </div>
              <div className="hidden w-80 shrink-0 flex-col gap-3 border-l p-6 @min-[46rem]:flex">
                <Skeleton className="h-10 w-44" />
                <Separator />
                {[1, 2, 3, 4].map((row) => (
                  <Skeleton key={row} className="my-1.5 h-5" />
                ))}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </Behind>
    );
  },
};
