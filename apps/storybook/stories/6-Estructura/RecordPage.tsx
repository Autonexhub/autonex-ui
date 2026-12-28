import { useState, type ReactNode } from 'react';
import {
  ArrowRightIcon,
  ArrowsClockwiseIcon,
  CaretDownIcon,
  ChatsIcon,
  DotsThreeIcon,
  EyeIcon,
  GlobeIcon,
  MagicWandIcon,
  PencilSimpleIcon,
  PhoneIcon,
  PlusIcon,
  TrashIcon,
  TrendUpIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  CopyButton,
  DataLink,
  DataList,
  DataRow,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EditableText,
  FilterPopover,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  OrganizationAvatar,
  Page,
  PropSelect,
  RecordColumns,
  RowNav,
  Separator,
  StageTrack,
  StatCard,
  StatCardGrid,
  Tabs,
  TabsList,
  TabsTrigger,
  TagChip,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  formatMoney,
  initialsFromName,
} from '@autonexhub/react';

const PEOPLE = [
  { id: 'lucia', label: 'Lucía Martín' },
  { id: 'marcos', label: 'Marcos Gil' },
];

/** Las acciones de una ficha, en la esquina de su primera tarjeta. */
const RecordMenu = ({ of }: { of: string }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${of}`}>
        <DotsThreeIcon weight="bold" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuGroup>
        <DropdownMenuItem>
          <PencilSimpleIcon /> Editar
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem variant="destructive">
          <TrashIcon /> Eliminar
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>
);

const AddButton = () => (
  <Button variant="outline" size="sm">
    <PlusIcon data-icon="inline-start" /> Añadir
  </Button>
);

/** Lo ha escrito la IA, y cuándo. */
const WrittenByAgent = ({ children }: { children: ReactNode }) => (
  <p className="flex items-center gap-1 text-xs text-muted-foreground">
    <MagicWandIcon className="size-3 shrink-0 text-ai" /> {children}
  </p>
);

const Owner = () => {
  const [owner, setOwner] = useState<string | null>('lucia');
  return (
    <PropSelect
      value={PEOPLE.find((p) => p.id === owner) ?? null}
      options={PEOPLE}
      onChange={setOwner}
      emptyLabel="Sin responsable"
      ariaLabel="Cambiar responsable"
      align="end"
    />
  );
};

const CONVERSATIONS = [
  {
    day: 'Hoy',
    channel: 'voice',
    title: 'Teléfono',
    icon: PhoneIcon,
    details: 'Español, 3 min 12 s',
    text: 'Quiere cambiar la clase del jueves por una de tarde. Se le ofrece la de las 19:00 y la acepta.',
    time: '10:42',
    result: 'Reserva hecha',
  },
  {
    day: 'Ayer',
    channel: 'whatsapp',
    title: 'WhatsApp',
    icon: WhatsappLogoIcon,
    details: 'Español',
    text: 'Pregunta si el bono de diez sesiones caduca en agosto.',
    time: '18:05',
    result: 'Resuelta',
  },
  {
    day: '12 de octubre',
    channel: 'web',
    title: 'Web',
    icon: GlobeIcon,
    details: 'Español',
    text: 'Pide las tarifas de la piscina y si puede ir con un invitado.',
    time: '09:20',
    result: 'Resuelta',
  },
];

/** Todo lo que se ha hablado, por días. Al pulsar una conversación se abre en un panel. */
function Activity() {
  const [channels, setChannels] = useState<string[]>([]);
  const shown = CONVERSATIONS.filter((c) => channels.length === 0 || channels.includes(c.channel));
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Actividad</CardTitle>
        <CardDescription>3 conversaciones</CardDescription>
        <CardAction>
          <FilterPopover
            label="Canal"
            options={CONVERSATIONS.map((c) => ({ id: c.channel, label: c.title }))}
            selected={channels}
            onChange={setChannels}
            align="end"
          />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {shown.map(({ day, title, icon: Icon, details, text, time, result }) => (
          <section key={title} className="flex flex-col gap-3">
            <h3 className="text-xs font-medium text-muted-foreground">{day}</h3>
            <Item variant="outline" size="sm" asChild>
              <button type="button">
                <ItemMedia variant="icon">
                  <Icon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>
                    {title} <span className="text-xs font-normal text-muted-foreground">{details}</span>
                  </ItemTitle>
                  <ItemDescription>{text}</ItemDescription>
                </ItemContent>
                <ItemActions className="self-start text-xs text-muted-foreground tabular-nums">{time}</ItemActions>
                <ItemFooter>
                  <Badge variant="success">{result}</Badge>
                </ItemFooter>
              </button>
            </Item>
          </section>
        ))}
      </CardContent>
    </Card>
  );
}

const TASKS = [
  { id: 'horario', title: 'Mandarle el horario de septiembre', due: 'Vence hoy' },
  { id: 'bono', title: 'Avisarle de que su bono caduca', due: 'Vence el 3 de noviembre' },
];

function Tasks() {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Tareas</CardTitle>
        <CardAction>
          <AddButton />
        </CardAction>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-2">
          {TASKS.map(({ id, title, due }) => (
            <Item key={id} variant="outline" size="sm" role="listitem">
              <ItemMedia>
                <Checkbox aria-label={`Marcar como hecha: ${title}`} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{title}</ItemTitle>
                <ItemDescription>{due}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  );
}

/** Un contacto. Quién es, qué se ha hablado con él y lo que tiene: sus negocios, sus tareas y sus listas. */
export function ContactRecord({ name: start = 'Lucía Ferrer' }: { name?: string }) {
  const [name, setName] = useState(start);
  const [phone, setPhone] = useState<string | null>('600 00 01 12');
  const [email, setEmail] = useState<string | null>('lucia@ejemplo.com');
  return (
    <RecordColumns
      storageKey="demo-contact"
      left={
        <Card size="sm">
          <CardHeader>
            <CardTitle>Contacto</CardTitle>
            <CardAction>
              <RecordMenu of={name} />
            </CardAction>
          </CardHeader>
          <Separator />
          <CardContent className="flex flex-col gap-4">
            <Item className="flex-nowrap p-0">
              <ItemMedia>
                <Avatar size="lg">
                  <AvatarFallback>{initialsFromName(name)}</AvatarFallback>
                </Avatar>
              </ItemMedia>
              <ItemContent className="min-w-0 items-start">
                <h1 className="max-w-full text-lg leading-tight font-semibold">
                  <EditableText value={name} onSave={(next) => setName(next!)} required ariaLabel="Cambiar el nombre" />
                </h1>
                <Badge variant="secondary">Cliente</Badge>
              </ItemContent>
            </Item>
            <Separator />
            <DataList>
              <DataRow label="Teléfono">
                <EditableText value={phone} onSave={setPhone} pencil type="tel" ariaLabel="Cambiar el teléfono">
                  <DataLink href={`tel:${phone}`}>{phone}</DataLink>
                  <CopyButton value={phone ?? ''} label="Copiar el teléfono" />
                </EditableText>
              </DataRow>
              <DataRow label="Correo">
                <EditableText value={email} onSave={setEmail} pencil type="email" ariaLabel="Cambiar el correo">
                  <DataLink href={`mailto:${email}`}>{email}</DataLink>
                  <CopyButton value={email ?? ''} label="Copiar el correo" />
                </EditableText>
              </DataRow>
              <DataRow label="Responsable">
                <Owner />
              </DataRow>
              <DataRow label="Centro">Centro Norte</DataRow>
              <DataRow label="Idioma">Español</DataRow>
              <DataRow label="Alta">12 de marzo de 2025</DataRow>
              <DataRow label="Fecha de nacimiento" />
            </DataList>
          </CardContent>
        </Card>
      }
      center={
        <>
          <Card size="sm">
            <CardHeader>
              <CardTitle>Resumen de conversaciones</CardTitle>
              <CardAction>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label="Volver a hacer el resumen">
                      <ArrowsClockwiseIcon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Volver a hacer el resumen</TooltipContent>
                </Tooltip>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p>Viene por las tardes y suele cambiar de clase la misma semana. Le interesa el bono de diez sesiones.</p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <TrendUpIcon className="size-4 text-success" /> Sentimiento positivo
              </p>
              <div className="flex flex-wrap gap-1">
                {['Clases', 'Bono', 'Piscina'].map((topic) => (
                  <TagChip key={topic} label={topic} />
                ))}
              </div>
              <WrittenByAgent>Escrito hoy, 10:46</WrittenByAgent>
            </CardContent>
          </Card>
          <Activity />
        </>
      }
      right={
        <>
          <Card size="sm">
            <CardHeader>
              <CardTitle>Lo que sabe el agente</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p>Prefiere que le escriban por WhatsApp. No puede los lunes.</p>
              <WrittenByAgent>Escrito hoy, 10:46</WrittenByAgent>
            </CardContent>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>Negocios</CardTitle>
              <CardAction>
                <AddButton />
              </CardAction>
            </CardHeader>
            <CardContent>
              <ItemGroup>
                <Item variant="outline" size="sm" asChild>
                  <button type="button">
                    <ItemContent>
                      <ItemTitle>Bono anual</ItemTitle>
                      <ItemDescription className="tabular-nums">{formatMoney(540, 'EUR')}</ItemDescription>
                    </ItemContent>
                    <Badge variant="info">Propuesta</Badge>
                  </button>
                </Item>
              </ItemGroup>
            </CardContent>
          </Card>
          <Tasks />
          <Card size="sm">
            <CardHeader>
              <CardTitle>Listas</CardTitle>
              <CardAction>
                <AddButton />
              </CardAction>
            </CardHeader>
            <CardContent className="text-muted-foreground">No está en ninguna lista.</CardContent>
          </Card>
        </>
      }
    />
  );
}

const STAGES = [
  { id: 'nuevo', name: 'Nuevo', date: new Date(2026, 9, 5) },
  { id: 'visita', name: 'Visita', date: new Date(2026, 9, 9) },
  { id: 'propuesta', name: 'Propuesta', date: new Date(2026, 9, 20) },
  { id: 'negociacion', name: 'Negociación' },
  { id: 'ganado', name: 'Ganado' },
];

/** La etapa y cómo se pasa a otra: lo primero del centro. Las flechas van a la ficha de al lado, si se entró desde una lista. */
function Stage() {
  const [stages, setStages] = useState(STAGES);
  const [current, setCurrent] = useState('propuesta');
  const next = stages[stages.findIndex((s) => s.id === current) + 1];
  const move = (id: string) => {
    setCurrent(id);
    setStages((all) => all.map((s) => (s.id === id ? { ...s, date: new Date() } : s)));
  };
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Etapa</CardTitle>
        <CardAction>
          <RowNav index={3} total={13} onPrevious={() => {}} onNext={() => {}} />
        </CardAction>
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

const SERVICES = [
  { name: 'Bono anual', price: 480 },
  { name: 'Taquilla', price: 60 },
];

/** Un negocio. En el centro, por qué etapa va; a la derecha, de quién es. */
export function DealRecord({ name: start = 'Bono anual' }: { name?: string }) {
  const [name, setName] = useState(start);
  const [amount, setAmount] = useState<string | null>('540');
  return (
    <RecordColumns
      storageKey="demo-deal"
      left={
        <Card size="sm">
          <CardHeader>
            <CardTitle>Negocio</CardTitle>
            <CardAction>
              <RecordMenu of={name} />
            </CardAction>
          </CardHeader>
          <Separator />
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col items-start gap-1">
              <h1 className="max-w-full text-lg leading-tight font-semibold">
                <EditableText value={name} onSave={(next) => setName(next!)} required ariaLabel="Cambiar el nombre" />
              </h1>
              <Badge variant="info">Propuesta</Badge>
            </div>
            <Separator />
            <DataList>
              <DataRow label="Importe">
                <EditableText value={amount} onSave={setAmount} type="number" ariaLabel="Cambiar el importe">
                  {formatMoney(Number(amount), 'EUR')}
                </EditableText>
              </DataRow>
              <DataRow label="Responsable">
                <Owner />
              </DataRow>
              <DataRow label="Cierre previsto">15 de noviembre</DataRow>
              <DataRow label="Origen">Llamada</DataRow>
            </DataList>
          </CardContent>
        </Card>
      }
      center={
        <>
          <Stage />
          <Activity />
        </>
      }
      right={
        <>
          <Card size="sm">
            <CardHeader>
              <CardTitle>Contacto</CardTitle>
            </CardHeader>
            <CardContent>
              <Item variant="outline" size="sm" asChild>
                <button type="button">
                  <ItemMedia>
                    <Avatar>
                      <AvatarFallback>LF</AvatarFallback>
                    </Avatar>
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>Lucía Ferrer</ItemTitle>
                    <ItemDescription className="tabular-nums">600 00 01 12</ItemDescription>
                  </ItemContent>
                </button>
              </Item>
            </CardContent>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>Servicios</CardTitle>
              <CardAction>
                <AddButton />
              </CardAction>
            </CardHeader>
            <CardContent>
              <DataList>
                {SERVICES.map((s) => (
                  <DataRow key={s.name} label={s.name}>
                    {formatMoney(s.price, 'EUR')}
                  </DataRow>
                ))}
                <DataRow label="Total">
                  <span className="font-medium">{formatMoney(540, 'EUR')}</span>
                </DataRow>
              </DataList>
            </CardContent>
          </Card>
          <Tasks />
        </>
      }
    />
  );
}

/** Un cliente: tiene más apartados de los que caben en tres columnas, así que lleva título, acciones y pestañas. */
export function ClientRecord({ name = 'Gimnasio Norte' }: { name?: string }) {
  return (
    <Page
      title={
        <span className="flex items-center gap-3">
          <OrganizationAvatar name={name} size="lg" /> {name}
        </span>
      }
      actions={
        <>
          <Button variant="outline">
            <ChatsIcon data-icon="inline-start" /> Ver conversaciones
          </Button>
          <Button>
            <EyeIcon data-icon="inline-start" /> Ver como cliente
          </Button>
          <RecordMenu of={name} />
        </>
      }
      tabs={
        <Tabs defaultValue="summary">
          <TabsList>
            <TabsTrigger value="summary">Resumen</TabsTrigger>
            <TabsTrigger value="modules">Módulos</TabsTrigger>
            <TabsTrigger value="users">Usuarios</TabsTrigger>
            <TabsTrigger value="billing">Facturación</TabsTrigger>
            <TabsTrigger value="emails">Correos</TabsTrigger>
          </TabsList>
        </Tabs>
      }
    >
      <StatCardGrid>
        <StatCard label="Usuarios" value="8" hint="Con acceso al panel" />
        <StatCard label="Módulos" value="6" hint="De 9 que hay" />
        <StatCard label="Cliente desde" value="12 mar 2025" hint="Sin fecha de fin" />
      </StatCardGrid>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Datos</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-x-10 md:grid-cols-2">
          <DataList>
            <DataRow label="Estado">
              <Badge variant="success">Activa</Badge>
            </DataRow>
            <DataRow label="Plan">Pack Pro</DataRow>
            <DataRow label="Responsable">
              <Owner />
            </DataRow>
          </DataList>
          <DataList>
            <DataRow label="Zona horaria">Madrid</DataRow>
            <DataRow label="Idioma">Español</DataRow>
            <DataRow label="Número de cuenta" />
          </DataList>
        </CardContent>
      </Card>
    </Page>
  );
}
