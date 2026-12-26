import { memo, useMemo, useState, type ReactNode } from "react"
import { Buildings, Check, Tag, Warning } from "@phosphor-icons/react"
import { formatMoney } from "../../lib/format"
import { cn } from "../../lib/utils"
import { RowToggle, TableCard, TableRowHead, stickyCell, stickyRow } from "../molecules/table-card"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty"
import { Input } from "../ui/input"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "../ui/popover"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import {
  cellKey,
  cellOf,
  differsFromMajority,
  indexPrices,
  isConfirmed,
  majorityPrice,
  matrixKey,
  type ConfirmedPrices,
  type PriceCell,
  type PriceIndex,
  type ServicePriceRecord,
} from "./service-prices"

// ------------------------------------------------------------- tipos de datos

/** Servicio del catálogo tal y como lo pintan las matrices. */
export interface MatrixService {
  id: number
  name: string
  family_id: number | null
  is_active: boolean
  /** Precio base: lo que cobra todo lo que no tiene un precio propio. */
  price?: number | null
  currency?: string
}

export interface MatrixFamily {
  id: number
  name: string
}

export interface MatrixWorker {
  id: number
  name: string
}

export interface MatrixLocation {
  id: number
  name: string
}

export interface MatrixTariff {
  id: number
  name: string
  is_default: boolean
}

// --------------------------------------------------- agrupar servicios por familia

/** Id sintético del grupo "Sin familia": todo servicio cuyo `family_id` es null, o apunta a una familia que ya no existe. */
export const SIN_FAMILIA = -1

/**
 * Agrupa `services` por familia exactamente como los va a pintar la matriz:
 * una entrada por familia con al menos un servicio (en el mismo orden que
 * `families`) y, al final, "Sin familia" si queda algún servicio sin una
 * familia válida.
 */
export function groupServicesByFamily<S extends MatrixService>(
  services: S[],
  families: MatrixFamily[],
  noFamilyLabel = "Sin familia",
): Array<{ id: number; name: string; servicios: S[] }> {
  // Un servicio que apunta a una familia que no está en `families` cae en "Sin familia" en vez de desaparecer.
  const idsFamilia = new Set(families.map((f) => f.id))

  const porFamilia = new Map<number, S[]>()
  for (const s of services) {
    const fid = s.family_id != null && idsFamilia.has(s.family_id) ? s.family_id : SIN_FAMILIA
    if (!porFamilia.has(fid)) porFamilia.set(fid, [])
    porFamilia.get(fid)!.push(s)
  }

  return [
    ...families
      .filter((f) => (porFamilia.get(f.id)?.length ?? 0) > 0)
      .map((f) => ({ id: f.id, name: f.name, servicios: porFamilia.get(f.id)! })),
    ...(porFamilia.has(SIN_FAMILIA)
      ? [{ id: SIN_FAMILIA, name: noFamilyLabel, servicios: porFamilia.get(SIN_FAMILIA)! }]
      : []),
  ]
}

/** Ids de los grupos que las matrices van a pintar para este `services`/`families`. */
export function getMatrixGroupIds(services: MatrixService[], families: MatrixFamily[]): number[] {
  return groupServicesByFamily(services, families).map((f) => f.id)
}

/** Fila de una familia: su nombre la pliega y no se va al desplazar la tabla. */
const FamilyHeadRow = ({ name, count, open, onToggle, columns, action }: { name: string; count: number; open: boolean; onToggle: () => void; columns: number; action?: ReactNode }) => (
  <TableRow className="bg-muted hover:bg-muted has-aria-expanded:bg-muted">
    <TableHead scope="rowgroup" className={stickyCell}>
      <div className="flex items-center gap-1">
        <RowToggle open={open} onClick={onToggle}>
          {name}
          <span className="font-normal text-muted-foreground">{count}</span>
        </RowToggle>
        {action}
      </div>
    </TableHead>
    <TableCell colSpan={columns} />
  </TableRow>
)

// --------------------------------------------------------- FamilyServiceMatrix

type EstadoFamilia = "todos" | "ninguno" | "mezcla"

export interface FamilyServiceMatrixLabels {
  service: string
  noFamily: string
  toggleFamily: (familyName: string) => string
  /** aria-label de una celda: "Ahlem presta Sesión de 1 hora". */
  serves: (workerName: string, serviceName: string) => string
}

export const DEFAULT_FAMILY_SERVICE_MATRIX_LABELS: FamilyServiceMatrixLabels = {
  service: "Servicio",
  noFamily: "Sin familia",
  toggleFamily: (name) => `Activar o desactivar toda la familia ${name}`,
  serves: (worker, service) => `${worker} presta ${service}`,
}

interface FamilyRowProps {
  service: MatrixService
  workers: MatrixWorker[]
  /** El Map entero de la matriz — misma clave `${workerId}|${serviceId}` que usa el padre. */
  value: Map<string, boolean>
  defaultEnabled: boolean
  onChange: (workerId: number, serviceId: number, next: boolean) => void
  serves: FamilyServiceMatrixLabels["serves"]
}

function FamilyRowImpl({ service, workers, value, defaultEnabled, onChange, serves }: FamilyRowProps) {
  return (
    <TableRow className={stickyRow}>
      <TableRowHead className={cn(stickyCell, "min-w-64")}>
        <div className="pl-5">{service.name}</div>
      </TableRowHead>
      {workers.map((w) => (
        <TableCell key={w.id} className="[&:has([role=checkbox])]:pr-3">
          <Checkbox
            className="mx-auto"
            checked={value.get(matrixKey(w.id, service.id)) ?? defaultEnabled}
            onCheckedChange={(next) => onChange(w.id, service.id, next === true)}
            aria-label={serves(w.name, service.name)}
          />
        </TableCell>
      ))}
    </TableRow>
  )
}

/**
 * Fila de un servicio, memoizada: a la escala de este módulo (479 servicios,
 * decenas de trabajadores por centro) tocar UNA celda no debe re-renderizar
 * las demás miles de filas. El comparador custom mira solo las celdas de ESTE
 * servicio (una por trabajador) y deja pasar el resto.
 */
const FamilyRow = memo(FamilyRowImpl, (prev, next) => {
  if (
    prev.service !== next.service ||
    prev.workers !== next.workers ||
    prev.defaultEnabled !== next.defaultEnabled ||
    prev.onChange !== next.onChange ||
    prev.serves !== next.serves
  ) {
    return false
  }
  if (prev.value === next.value) return true
  for (const w of next.workers) {
    const key = matrixKey(w.id, next.service.id)
    if ((prev.value.get(key) ?? next.defaultEnabled) !== (next.value.get(key) ?? next.defaultEnabled)) {
      return false
    }
  }
  return true
})

export interface FamilyServiceMatrixProps {
  workers: MatrixWorker[]
  services: MatrixService[]
  families: MatrixFamily[]
  /** Celdas cambiadas o cargadas: clave `${workerId}|${serviceId}` → habilitado. */
  value: Map<string, boolean>
  /** Qué significa una celda sin valor (lo decide la organización). */
  defaultEnabled: boolean
  /** Familias plegadas (ids). */
  collapsed: Set<number>
  onToggleFamily: (familyId: number) => void
  onChange: (workerId: number, serviceId: number, next: boolean) => void
  onChangeMany: (cambios: Array<{ workerId: number; serviceId: number; next: boolean }>) => void
  labels?: Partial<FamilyServiceMatrixLabels>
}

/**
 * Quién presta cada servicio: una fila por servicio, agrupados por familia, y una casilla por persona. La casilla de
 * la familia enciende o apaga todas las suyas. Solo pinta `value` y avisa de cada cambio.
 */
export function FamilyServiceMatrix({
  workers,
  services,
  families,
  value,
  defaultEnabled,
  collapsed,
  onToggleFamily,
  onChange,
  onChangeMany,
  labels,
}: FamilyServiceMatrixProps) {
  const l = useMemo(() => ({ ...DEFAULT_FAMILY_SERVICE_MATRIX_LABELS, ...labels }), [labels])
  const filas = useMemo(() => groupServicesByFamily(services, families, l.noFamily), [services, families, l.noFamily])

  // Estado tri-estado por familia, calculado UNA vez por render (no dentro de cada celda).
  const estadosFamilia = useMemo(() => {
    const mapa = new Map<number, EstadoFamilia>()
    for (const familia of filas) {
      let activos = 0
      let total = 0
      for (const s of familia.servicios) {
        for (const w of workers) {
          total += 1
          if (value.get(matrixKey(w.id, s.id)) ?? defaultEnabled) activos += 1
        }
      }
      mapa.set(familia.id, activos === 0 ? "ninguno" : activos === total ? "todos" : "mezcla")
    }
    return mapa
  }, [filas, workers, value, defaultEnabled])

  const alternarFamilia = (familyServices: MatrixService[], estado: EstadoFamilia) => {
    const next = estado !== "todos"
    onChangeMany(familyServices.flatMap((s) => workers.map((w) => ({ workerId: w.id, serviceId: s.id, next }))))
  }

  return (
    <TableCard>
      <Table>
        <TableHeader>
          <TableRow className="bg-card hover:bg-card">
            <TableHead className={stickyCell}>{l.service}</TableHead>
            {workers.map((w) => (
              <TableHead key={w.id} className="text-center">
                {w.name}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        {filas.map((familia) => {
          const estado = estadosFamilia.get(familia.id) ?? "ninguno"
          const abierta = !collapsed.has(familia.id)
          return (
            <TableBody key={familia.id} className="border-b last:border-b-0">
              <FamilyHeadRow
                name={familia.name}
                count={familia.servicios.length}
                open={abierta}
                onToggle={() => onToggleFamily(familia.id)}
                columns={workers.length}
                action={
                  <Checkbox
                    checked={estado === "todos" ? true : estado === "ninguno" ? false : "indeterminate"}
                    onCheckedChange={() => alternarFamilia(familia.servicios, estado)}
                    aria-label={l.toggleFamily(familia.name)}
                  />
                }
              />
              {abierta &&
                familia.servicios.map((s) => (
                  <FamilyRow
                    key={s.id}
                    service={s}
                    workers={workers}
                    value={value}
                    defaultEnabled={defaultEnabled}
                    onChange={onChange}
                    serves={l.serves}
                  />
                ))}
            </TableBody>
          )
        })}
      </Table>
    </TableCard>
  )
}

// ---------------------------------------------------------- ServicePriceMatrix

export interface PriceEdit {
  serviceId: number
  locationId: number
  tariffId: number
  /** `null` = quitar el precio de esa tarifa en ese centro. */
  price: number | null
}

export interface ServicePriceMatrixLabels {
  service: string
  noPrice: string
  draft: string
  zeroTitle: string
  inheritedTitle: string
  notServedTitle: string
  notServedEditableTitle: string
  /** aria-label de una celda: "Precio de X en Chamberí, Abonado". */
  cellLabel: (serviceName: string, columnLabel: string) => string
  zeroQuestion: string
  /** "Los demás centros cobran 10,45 €." */
  othersCharge: (amount: string) => string
  differentPrices: string
  changePrice: string
  confirm: string
  noFamily: string
  noLocationsTitle: string
  noLocationsDescription: string
  noTariffsTitle: string
  noTariffsDescription: string
}

export const DEFAULT_SERVICE_PRICE_MATRIX_LABELS: ServicePriceMatrixLabels = {
  service: "Servicio",
  noPrice: "Sin precio",
  draft: "Borrador",
  zeroTitle: "Precio a 0 €: conviene revisarlo",
  inheritedTitle: "Precio heredado: no tiene uno propio en esta tarifa",
  notServedTitle: "No se presta en este centro",
  notServedEditableTitle: "No se presta en este centro. Pulsa para añadir un precio.",
  cellLabel: (service, column) => `Precio de ${service} en ${column}`,
  zeroQuestion: "El precio es 0 €. ¿Es gratis de verdad?",
  othersCharge: (amount) => `Los demás centros cobran ${amount}.`,
  differentPrices: "Los centros cobran precios distintos en esta tarifa.",
  changePrice: "Cambiar precio",
  confirm: "Es correcto",
  noFamily: "Sin familia",
  noLocationsTitle: "Todavía no hay centros",
  noLocationsDescription: "Crea un centro para poder poner precios.",
  noTariffsTitle: "Todavía no hay tarifas",
  noTariffsDescription: "Crea una tarifa, o pon el primer precio en la ficha de un servicio y se creará la tarifa «General».",
}

interface Column {
  key: string
  label: string
  locationId: number
  tariffId: number
  /** Primera de las varias tarifas de su centro: lleva la raya que lo separa del anterior. */
  firstOfLocation: boolean
  /** "Chamberí, Abonado" (o solo "Chamberí" con una tarifa), para el recuadro de aviso. */
  place: string
}

export interface ServicePriceMatrixProps {
  services: MatrixService[]
  families: MatrixFamily[]
  locations: MatrixLocation[]
  tariffs: MatrixTariff[]
  /** Todos los precios de la organización (servicio × centro × tarifa). */
  prices: ServicePriceRecord[]
  /** Familias plegadas (ids). */
  collapsed: Set<number>
  onToggleFamily: (familyId: number) => void
  /** Sin esta función la matriz es de solo lectura. */
  onEditPrice?: (edit: PriceEdit) => void | Promise<void>
  /** Acción del vacío sin tarifas (ej: ir a la pestaña Tarifas). */
  emptyAction?: ReactNode
  /** Precios dados por buenos: esas celdas no avisan. */
  confirmed?: ConfirmedPrices
  /** "Es correcto" en el recuadro de una celda que avisa. */
  onConfirmPrice?: (cell: PriceEdit & { price: number }) => Promise<void>
  labels?: Partial<ServicePriceMatrixLabels>
}

interface PriceCellViewProps {
  cell: PriceCell
  currency: string
  labels: ServicePriceMatrixLabels
  /** El precio se aparta de los demás centros en la misma tarifa. */
  differs: boolean
  /** Alguien lo dio por bueno ("Es correcto") con este precio: no avisa. */
  confirmed: boolean
  label: string
  /** "Chamberí, Abonado": título del recuadro de aviso. */
  place: string
  /** Lo que cobran los demás centros en esa tarifa, para explicar el aviso. */
  usual: number | null
  onCommit?: (price: number | null) => void | Promise<void>
  /** Da por bueno el precio de la celda: sin esto, el aviso solo deja cambiar el precio. */
  onConfirm?: () => Promise<void>
}

function PriceCellView({
  cell,
  currency,
  labels: l,
  differs,
  confirmed,
  label,
  place,
  usual,
  onCommit,
  onConfirm,
}: PriceCellViewProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")
  // Una celda que avisa no se edita al pulsarla: primero dice por qué y deja elegir entre darla por buena o cambiarla.
  const [avisoAbierto, setAvisoAbierto] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const gratis = (cell.kind === "precio" || cell.kind === "heredado") && cell.price === 0 && !confirmed
  const avisa = differs || gratis

  const empezar = () => {
    if (!onCommit) return
    setDraft(cell.kind === "precio" && cell.price != null ? String(cell.price) : "")
    setEditing(true)
  }

  const terminar = (guardar: boolean) => {
    setEditing(false)
    if (!guardar || !onCommit) return
    const texto = draft.trim()
    const escrito = texto === "" ? null : Number(texto)
    if (escrito !== null && !Number.isFinite(escrito)) return
    const numero = escrito === null ? null : Math.round(escrito * 100) / 100
    const actual = cell.kind === "precio" ? cell.price : null
    if (numero !== actual) void onCommit(numero)
  }

  if (editing) {
    return (
      <Input
        autoFocus
        type="number"
        inputMode="decimal"
        step="0.05"
        min="0"
        className="w-24 text-right"
        value={draft}
        aria-label={label}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => terminar(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") terminar(true)
          if (e.key === "Escape") terminar(false)
        }}
      />
    )
  }

  const conPrecio = cell.kind === "precio" || cell.kind === "heredado"
  const importe = formatMoney(cell.price ?? 0, currency)
  const contenido = conPrecio ? importe : cell.kind === "sin-precio" ? l.noPrice : "—"
  const titulo = gratis
    ? l.zeroTitle
    : cell.kind === "heredado"
      ? l.inheritedTitle
      : cell.kind === "no-se-presta"
        ? onCommit
          ? l.notServedEditableTitle
          : l.notServedTitle
        : undefined
  const aspecto = cn(
    "tabular-nums",
    cell.kind !== "precio" && "font-normal",
    cell.kind !== "precio" && !gratis && "text-muted-foreground",
    differs && "bg-warning-soft text-warning hover:bg-warning-soft hover:text-warning aria-expanded:bg-warning-soft aria-expanded:text-warning",
  )

  if (!onCommit) {
    return (
      <span title={titulo} className={cn(aspecto, "block rounded-4xl px-3 py-1", gratis && "text-destructive")}>
        {contenido}
      </span>
    )
  }

  const boton = (
    <Button
      type="button"
      variant={gratis ? "destructive" : "ghost"}
      onClick={avisa ? undefined : empezar}
      aria-label={`${label}: ${contenido}`}
      title={titulo}
      className={cn("w-full justify-end", aspecto)}
    >
      {avisa && <Warning data-icon="inline-start" />}
      {contenido}
    </Button>
  )

  if (!avisa) return boton

  const confirmar = async () => {
    if (!onConfirm) return
    setConfirmando(true)
    try {
      await onConfirm()
      setAvisoAbierto(false)
    } finally {
      setConfirmando(false)
    }
  }

  return (
    <Popover open={avisoAbierto} onOpenChange={setAvisoAbierto}>
      <PopoverTrigger asChild>{boton}</PopoverTrigger>
      <PopoverContent align="end">
        <PopoverHeader>
          <PopoverTitle className="tabular-nums">
            {place}: {importe}
          </PopoverTitle>
          <PopoverDescription>
            {gratis ? l.zeroQuestion : usual !== null ? l.othersCharge(formatMoney(usual, currency)) : l.differentPrices}
          </PopoverDescription>
        </PopoverHeader>
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setAvisoAbierto(false)
              empezar()
            }}
          >
            {l.changePrice}
          </Button>
          {onConfirm && (
            <Button size="sm" disabled={confirmando} onClick={() => void confirmar()}>
              <Check data-icon="inline-start" />
              {l.confirm}
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

interface PriceRowProps {
  service: MatrixService
  columnas: Column[]
  index: PriceIndex
  defaultTariffId: number | null
  confirmed?: ConfirmedPrices
  labels: ServicePriceMatrixLabels
  onEditPrice?: (edit: PriceEdit) => void | Promise<void>
  onConfirmPrice?: (cell: PriceEdit & { price: number }) => Promise<void>
}

function PriceRow({ service, columnas, index, defaultTariffId, confirmed, labels, onEditPrice, onConfirmPrice }: PriceRowProps) {
  const celdas = columnas.map((c) =>
    cellOf(index, service.id, c.locationId, c.tariffId, { basePrice: service.price ?? null, defaultTariffId }),
  )
  // En una misma tarifa, avisa el centro que cobra distinto que la mayoría.
  const marcas = celdas.map(() => false)
  const habituales: Array<number | null> = celdas.map(() => null)
  const porTarifa = new Map<number, number[]>()
  columnas.forEach((c, i) => porTarifa.set(c.tariffId, [...(porTarifa.get(c.tariffId) ?? []), i]))
  for (const posiciones of porTarifa.values()) {
    const precios = posiciones.map((i) => celdas[i].price)
    const difiere = differsFromMajority(precios)
    const habitual = majorityPrice(precios)
    posiciones.forEach((i, k) => {
      marcas[i] = difiere[k]
      habituales[i] = habitual
    })
  }
  const confirmadas = columnas.map((c, i) => isConfirmed(confirmed, cellKey(service.id, c.locationId, c.tariffId), celdas[i].price))

  return (
    <TableRow className={stickyRow}>
      <TableRowHead className={cn(stickyCell, "min-w-64")}>
        <div className="flex items-center gap-2 pl-5">
          {service.name}
          {!service.is_active && <Badge variant="outline">{labels.draft}</Badge>}
        </div>
      </TableRowHead>
      {columnas.map((c, i) => (
        <TableCell key={c.key} className={cn("p-1 text-right", c.firstOfLocation && "border-l")}>
          <PriceCellView
            cell={celdas[i]}
            currency={service.currency || "EUR"}
            labels={labels}
            differs={marcas[i] && !confirmadas[i]}
            confirmed={confirmadas[i]}
            place={c.place}
            usual={habituales[i]}
            label={labels.cellLabel(service.name, c.label)}
            onCommit={
              onEditPrice
                ? (price) => onEditPrice({ serviceId: service.id, locationId: c.locationId, tariffId: c.tariffId, price })
                : undefined
            }
            onConfirm={
              onConfirmPrice && celdas[i].price !== null
                ? () =>
                    onConfirmPrice({
                      serviceId: service.id,
                      locationId: c.locationId,
                      tariffId: c.tariffId,
                      price: celdas[i].price as number,
                    })
                : undefined
            }
          />
        </TableCell>
      ))}
    </TableRow>
  )
}

/**
 * Todos los precios de un catálogo: los servicios en filas, agrupados por familia, y cada centro en columnas (una por
 * tarifa). Pulsar un precio lo edita y `onEditPrice` avisa; sin esa función es de solo lectura.
 *
 * Un precio en gris es heredado: la tarifa no tiene uno propio. «Sin precio» se presta pero ninguna tarifa lo tiene, y
 * «—» es que no se presta en ese centro. Con el triángulo avisan los 0 € y el centro que cobra distinto que los demás
 * en la misma tarifa: al pulsarlos se dice por qué y se elige entre «Es correcto» y «Cambiar precio».
 */
export function ServicePriceMatrix({
  services,
  families,
  locations,
  tariffs,
  prices,
  collapsed,
  onToggleFamily,
  onEditPrice,
  emptyAction,
  confirmed,
  onConfirmPrice,
  labels,
}: ServicePriceMatrixProps) {
  const l = useMemo(() => ({ ...DEFAULT_SERVICE_PRICE_MATRIX_LABELS, ...labels }), [labels])
  const index = useMemo(() => indexPrices(prices), [prices])
  const defaultTariffId = useMemo(() => tariffs.find((t) => t.is_default)?.id ?? null, [tariffs])
  const grupos = useMemo(() => groupServicesByFamily(services, families, l.noFamily), [services, families, l.noFamily])
  const variasTarifas = tariffs.length > 1

  const columnas: Column[] = useMemo(
    () =>
      locations.flatMap((loc) =>
        tariffs.map((t, j) => ({
          key: `${loc.id}|${t.id}`,
          label: variasTarifas ? `${loc.name}, ${t.name}` : loc.name,
          locationId: loc.id,
          tariffId: t.id,
          firstOfLocation: variasTarifas && j === 0,
          place: variasTarifas ? `${loc.name}, ${t.name}` : loc.name,
        })),
      ),
    [locations, tariffs, variasTarifas],
  )

  if (locations.length === 0 || tariffs.length === 0) {
    const noLocations = locations.length === 0
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">{noLocations ? <Buildings /> : <Tag />}</EmptyMedia>
          <EmptyTitle>{noLocations ? l.noLocationsTitle : l.noTariffsTitle}</EmptyTitle>
          <EmptyDescription>{noLocations ? l.noLocationsDescription : l.noTariffsDescription}</EmptyDescription>
        </EmptyHeader>
        {!noLocations && emptyAction && <EmptyContent>{emptyAction}</EmptyContent>}
      </Empty>
    )
  }

  return (
    <TableCard>
      <Table>
        <TableHeader>
          <TableRow className="bg-card hover:bg-card">
            <TableHead rowSpan={variasTarifas ? 2 : 1} className={stickyCell}>
              {l.service}
            </TableHead>
            {locations.map((loc) => (
              <TableHead key={loc.id} colSpan={tariffs.length} className={variasTarifas ? "border-l text-center" : "text-right"}>
                {loc.name}
              </TableHead>
            ))}
          </TableRow>
          {variasTarifas && (
            <TableRow className="hover:bg-transparent">
              {columnas.map((c) => (
                // La primera columna es la del servicio, que ocupa las dos filas.
                <TableHead key={c.key} className={cn("pl-3! text-right font-normal text-muted-foreground", c.firstOfLocation && "border-l")}>
                  {tariffs.find((t) => t.id === c.tariffId)?.name}
                </TableHead>
              ))}
            </TableRow>
          )}
        </TableHeader>
        {grupos.map((grupo) => {
          const abierta = !collapsed.has(grupo.id)
          return (
            <TableBody key={grupo.id} className="border-b last:border-b-0">
              <FamilyHeadRow name={grupo.name} count={grupo.servicios.length} open={abierta} onToggle={() => onToggleFamily(grupo.id)} columns={columnas.length} />
              {abierta &&
                grupo.servicios.map((s) => (
                  <PriceRow
                    key={s.id}
                    service={s}
                    columnas={columnas}
                    index={index}
                    defaultTariffId={defaultTariffId}
                    confirmed={confirmed}
                    labels={l}
                    onEditPrice={onEditPrice}
                    onConfirmPrice={onConfirmPrice}
                  />
                ))}
            </TableBody>
          )
        })}
      </Table>
    </TableCard>
  )
}
