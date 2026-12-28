import { useState, type ComponentProps } from "react"
import { Check, Warning } from "@phosphor-icons/react"
import { Alert, AlertDescription, AlertTitle } from "../ui/alert"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import { Input } from "../ui/input"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "../ui/item"
import { Label } from "../ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import { formatMoney, formatNumber, parseNumber } from "../../lib/format"
import { retype } from "../../lib/retype"
import { BadgeWithDetail } from "../molecules/badge-with-detail"
import { TableCard, TableRowHead } from "../molecules/table-card"
import { inheritedPrice, priceKey, type ReviewIssue } from "./service-prices"

// ---------------------------------------------------------- ServicePriceEditor

export interface ServicePriceEditorLabels {
  servedIn: string
  /** aria-label de la casilla "se presta en {centro}". */
  servedInAria: (locationName: string) => string
  /** aria-label del precio cuando hay varias tarifas. */
  priceAria: (tariffName: string, locationName: string) => string
  /** aria-label del precio cuando solo hay una columna. */
  ownPriceAria: (locationName: string) => string
  notServed: string
}

export const DEFAULT_SERVICE_PRICE_EDITOR_LABELS: ServicePriceEditorLabels = {
  servedIn: "Se presta en",
  servedInAria: (loc) => `Se presta en ${loc}`,
  priceAria: (tariff, loc) => `Precio ${tariff} en ${loc}`,
  ownPriceAria: (loc) => `Precio propio en ${loc}`,
  notServed: "No se presta aquí",
}

export interface ServicePriceEditorProps {
  locations: Array<{ id: number; name: string }>
  /** Una columna por tarifa; una org sin tarifas pasa una sola ("Precio"). */
  columns: Array<{ id: number; name: string }>
  /** Casilla "se presta aquí" de cada centro. */
  sePresta: Map<number, boolean>
  /** Texto de cada celda, por `priceKey(centro, tarifa)`. */
  inputs: Map<string, string>
  /** Precio base del servicio: lo que cobra todo lo que no tiene un precio propio. */
  basePrice: number | null
  /** Columna de la tarifa por defecto: las demás heredan de ella antes que del precio base. */
  defaultTariffId: number
  currency: string
  onToggleLocation: (locationId: number, checked: boolean) => void
  onChangePrice: (locationId: number, tariffId: number, value: string) => void
  labels?: Partial<ServicePriceEditorLabels>
}

const fromText = (text: string) => String(parseNumber(text) ?? "")
const toText = (value: string) => {
  const price = Number(value)
  return value === "" || isNaN(price) ? value : formatNumber(price, { minimumFractionDigits: Number.isInteger(price) ? 0 : 2, maximumFractionDigits: 2 })
}

/**
 * Un precio, que la app guarda como «48.5». Es un campo de texto: el de números lee la coma según el idioma del
 * navegador, y en inglés «48,5» serían 485.
 */
function PriceInput({ value, onChange, ...props }: Omit<ComponentProps<typeof Input>, "value" | "onChange"> & { value: string; onChange: (value: string) => void }) {
  const [text, setText] = useState(() => toText(value))
  // Mientras se escribe manda lo escrito: «48,» es 48, pero sin quitarle la coma.
  const shown = fromText(text) === value ? text : toText(value)
  return (
    <Input
      inputMode="decimal"
      value={shown}
      onChange={(e) => {
        const typed = retype(shown, e.target).replace(/[^\d.,\s]/g, "")
        setText(typed)
        onChange(fromText(typed))
      }}
      onBlur={() => fromText(shown) !== "" && setText(toText(value))}
      aria-invalid={(shown.trim() !== "" && fromText(shown) === "") || undefined}
      {...props}
    />
  )
}

/**
 * Editor de los precios de UN servicio: una fila por centro (con la casilla de si
 * se presta ahí) y una columna por tarifa. Controlado y sin datos propios; quien lo
 * usa guarda. Es la otra cara de `ServicePriceMatrix`, que edita una celda suelta de
 * todos los servicios a la vez.
 *
 * Un campo vacío no es "sin precio": hereda. El valor heredado se ve en gris dentro
 * del propio campo (la tarifa por defecto, del precio base; las demás, de la tarifa
 * por defecto del mismo centro y, si no la tiene, del precio base). Escribir un
 * valor lo sustituye; borrarlo vuelve a heredar.
 */
export function ServicePriceEditor({
  locations,
  columns,
  sePresta,
  inputs,
  basePrice,
  defaultTariffId,
  currency,
  onToggleLocation,
  onChangePrice,
  labels,
}: ServicePriceEditorProps) {
  const l = { ...DEFAULT_SERVICE_PRICE_EDITOR_LABELS, ...labels }
  const variasTarifas = columns.length > 1

  return (
    <TableCard>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{l.servedIn}</TableHead>
            {columns.map((c) => (
              <TableHead key={c.id} className="py-2 text-right whitespace-normal">
                {c.name}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {locations.map((loc) => {
            const presta = sePresta.get(loc.id) ?? false
            const textoPorDefecto = inputs.get(priceKey(loc.id, defaultTariffId)) ?? ""
            return (
              <TableRow key={loc.id}>
                <TableRowHead>
                  <Label>
                    <Checkbox
                      checked={presta}
                      onCheckedChange={(checked) => onToggleLocation(loc.id, checked === true)}
                      aria-label={l.servedInAria(loc.name)}
                    />
                    {loc.name}
                  </Label>
                </TableRowHead>
                {presta ? (
                  columns.map((c) => {
                    const heredado = inheritedPrice({ basePrice, tariffId: c.id, defaultTariffId, defaultText: textoPorDefecto })
                    return (
                      <TableCell key={c.id} className="py-1.5 text-right">
                        <PriceInput
                          placeholder={heredado === null ? "—" : formatMoney(heredado, currency)}
                          className="w-28 text-right"
                          value={inputs.get(priceKey(loc.id, c.id)) ?? ""}
                          onChange={(value) => onChangePrice(loc.id, c.id, value)}
                          aria-label={variasTarifas ? l.priceAria(c.name, loc.name) : l.ownPriceAria(loc.name)}
                        />
                      </TableCell>
                    )
                  })
                ) : (
                  <TableCell colSpan={columns.length} className="text-right text-muted-foreground">
                    {l.notServed}
                  </TableCell>
                )}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </TableCard>
  )
}

// --------------------------------------------------------- ServicePriceIssues

export interface PriceIssueRow {
  key: string
  kind: "distinto" | "cero"
  locationName: string
  /** Nombre de la tarifa; se omite si la organización solo tiene una. */
  tariffName: string | null
  price: number
  /** Lo que cobran los demás centros (solo en `distinto`, si hay un precio mayoritario). */
  usual: number | null
}

export interface ServicePriceIssuesLabels {
  /** "1 precio por revisar" / "3 precios por revisar" */
  title: (count: number) => string
  hint: string
  zero: string
  /** «Los demás centros cobran 10,45 €» */
  othersCharge: (amount: string) => string
  different: string
  confirm: string
}

export const DEFAULT_SERVICE_PRICE_ISSUES_LABELS: ServicePriceIssuesLabels = {
  title: (count) => (count === 1 ? "1 precio por revisar" : `${count} precios por revisar`),
  hint: "Si el precio es correcto, márcalo y dejará de avisar. Si no, corrígelo en la tabla de abajo.",
  zero: "¿Es gratis de verdad?",
  othersCharge: (amount) => `Los demás centros cobran ${amount}`,
  different: "Distinto al resto de centros",
  confirm: "Es correcto",
}

export interface ServicePriceIssuesProps {
  issues: PriceIssueRow[]
  currency: string
  /** Da por bueno ese precio; mientras dura, su botón queda bloqueado. */
  onConfirm: (issue: PriceIssueRow) => Promise<void>
  labels?: Partial<ServicePriceIssuesLabels>
}

/**
 * Precios de un servicio que avisan (un centro que cobra distinto que los demás en la
 * misma tarifa, o un precio de 0 €), cada uno con "Es correcto". Darlo por bueno apaga
 * el aviso aquí, en la lista y en la matriz, pero solo para ese precio: si alguien lo
 * cambia, vuelve a avisar. Sin avisos no pinta nada.
 */
export function ServicePriceIssues({ issues, currency, onConfirm, labels }: ServicePriceIssuesProps) {
  const l = { ...DEFAULT_SERVICE_PRICE_ISSUES_LABELS, ...labels }
  const [enCurso, setEnCurso] = useState<string | null>(null)
  if (issues.length === 0) return null

  const confirmar = async (i: PriceIssueRow) => {
    setEnCurso(i.key)
    try {
      await onConfirm(i)
    } finally {
      setEnCurso(null)
    }
  }

  return (
    <Alert variant="warning">
      <Warning weight="fill" />
      <AlertTitle>{l.title(issues.length)}</AlertTitle>
      <AlertDescription>
        <p>{l.hint}</p>
        <ItemGroup className="gap-3">
          {issues.map((i) => (
            <Item key={i.key} role="listitem" size="xs" className="p-0">
              <ItemContent className="tabular-nums">
                <ItemTitle>
                  {i.locationName}
                  {i.tariffName && `, ${i.tariffName}`}: {formatMoney(i.price, currency)}
                </ItemTitle>
                <ItemDescription className="text-foreground">
                  {i.kind === "cero" ? l.zero : i.usual !== null ? l.othersCharge(formatMoney(i.usual, currency)) : l.different}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button size="sm" variant="outline" disabled={enCurso !== null} onClick={() => void confirmar(i)}>
                  <Check data-icon="inline-start" />
                  {l.confirm}
                </Button>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </AlertDescription>
    </Alert>
  )
}

// -------------------------------------------------------- ServiceReviewBadges

export interface ServiceReviewLabels {
  review: string
  /** "0 € en Retiro y 2 avisos más" */
  more: (first: string, rest: number) => string
}

export const DEFAULT_SERVICE_REVIEW_LABELS: ServiceReviewLabels = {
  review: "Por revisar",
  more: (first, rest) => `${first} y ${rest} ${rest === 1 ? "aviso" : "avisos"} más`,
}

export interface ServiceReviewBadgesProps {
  issues: ReviewIssue[]
  labels?: Partial<ServiceReviewLabels>
}

/**
 * Lo que hay que revisar de un servicio, bajo su nombre en el catálogo: así el problema se ve en la lista, sin buscarlo
 * con filtros. "Borrador" es el estado del servicio; los avisos son una sola etiqueta y se dicen en texto, primero el 0 €.
 */
export function ServiceReviewBadges({ issues, labels }: ServiceReviewBadgesProps) {
  const l = { ...DEFAULT_SERVICE_REVIEW_LABELS, ...labels }
  const draft = issues.find((i) => i.kind === "borrador")
  const notices = issues.filter((i) => i !== draft).sort((a, b) => Number(b.kind === "cero") - Number(a.kind === "cero"))
  if (issues.length === 0) return null
  return (
    <div className="mt-1 flex flex-wrap items-center gap-2">
      {draft && <Badge variant="secondary">{draft.label}</Badge>}
      {notices.length > 0 && (
        <BadgeWithDetail
          variant="warning"
          layout="inline"
          detail={notices.length > 1 ? l.more(notices[0].label, notices.length - 1) : notices[0].label}
          title={notices.length > 1 ? notices.map((i) => i.label).join(", ") : undefined}
        >
          {l.review}
        </BadgeWithDetail>
      )}
    </div>
  )
}
