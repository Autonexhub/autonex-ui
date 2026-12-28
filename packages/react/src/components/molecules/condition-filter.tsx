import { Fragment, useId, useState, type FormEvent, type ReactElement } from "react"
import { PencilSimpleIcon, PlusIcon, XIcon } from "@phosphor-icons/react"
import {
  DEFAULT_CONDITION_LABELS, describeCondition, isComplete, needsValue, operatorLabel, operatorsOf,
  type Condition, type ConditionField, type ConditionGroup, type ConditionLabels, type ConditionOperator,
} from "../../lib/conditions"
import { capFirst } from "../../lib/format"
import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import {
  Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList, ComboboxValue, useComboboxAnchor,
} from "../ui/combobox"
import { Field, FieldGroup, FieldLabel, FieldSeparator } from "../ui/field"
import { Input } from "../ui/input"
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from "../ui/item"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "../ui/popover"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { DatePicker } from "./date-picker"
import { FILTER_MENU } from "./filter-popover"
import { SearchField } from "./search-field"

interface OptionsProps {
  id: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

function Options({ id, options, value, onChange, placeholder }: OptionsProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

interface TagsProps {
  id: string
  known: string[]
  value: string[]
  onChange: (tags: string[]) => void
  labels: ConditionLabels
}

function Tags({ id, known, value, onChange, labels }: TagsProps) {
  const anchor = useComboboxAnchor()
  return (
    <Combobox multiple autoHighlight items={[...new Set([...known, ...value])]} value={value} onValueChange={onChange}>
      <ComboboxChips ref={anchor}>
        <ComboboxValue>
          {(chosen: string[]) => (
            <Fragment>
              {chosen.map((tag) => <ComboboxChip key={tag} removeLabel={labels.removeTag}>{tag}</ComboboxChip>)}
              <ComboboxChipsInput id={id} placeholder={chosen.length ? undefined : labels.tagsHint} />
            </Fragment>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>{labels.noTags}</ComboboxEmpty>
        <ComboboxList>{(tag: string) => <ComboboxItem key={tag} value={tag}>{tag}</ComboboxItem>}</ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

/** Con cuántas opciones se busca en vez de desplegarlas, como en `FilterPopover`. */
const MANY = 7

interface ValueProps {
  id: string
  field: ConditionField
  condition: Condition
  onChange: (value: Condition["value"]) => void
  labels: ConditionLabels
}

/** Con qué se compara: cada dato, con su campo. */
function Value({ id, field, condition, onChange, labels }: ValueProps) {
  if (condition.op === "tags_any") {
    return <Tags id={id} known={field.values ?? []} value={Array.isArray(condition.value) ? condition.value : []} onChange={onChange} labels={labels} />
  }
  const text = Array.isArray(condition.value) ? "" : String(condition.value ?? "")
  if (field.kind === "date") return <DatePicker id={id} size="field" value={text || null} onChange={onChange} placeholder={labels.choose} />
  const options = field.kind === "boolean" ? [{ value: "true", label: labels.yes }, { value: "false", label: labels.no }] : field.options
  if (options?.length) {
    const Control = options.length > MANY ? SearchField : Options
    return <Control id={id} options={options} value={text} onChange={onChange} placeholder={labels.choose} />
  }
  const number = field.kind === "number"
  return (
    <Input
      id={id}
      type={number ? "number" : "text"}
      step={number ? "any" : undefined}
      value={text}
      onChange={(e) => onChange(e.target.value)}
      placeholder={number ? labels.numberHint : labels.textHint}
    />
  )
}

interface ConditionFormProps {
  fields: ConditionField[]
  initial?: Condition
  onSave: (condition: Condition) => void
  labels: ConditionLabels
}

function ConditionForm({ fields, initial, onSave, labels }: ConditionFormProps) {
  const id = useId()
  const [draft, setDraft] = useState(initial)
  const field = fields.find((f) => f.key === draft?.field)

  const pickField = (key: string) => {
    const next = fields.find((f) => f.key === key)
    setDraft(next && { field: key, op: operatorsOf(next)[0] })
  }
  // Lo escrito vale para otra condición del mismo dato, salvo entre una lista de etiquetas y un texto.
  const pickOperator = (op: ConditionOperator, { field: key, value }: Condition) =>
    setDraft({ field: key, op, value: Array.isArray(value) === (op === "tags_any") ? value : undefined })
  const save = (e: FormEvent) => {
    e.preventDefault()
    // Puede estar dentro de otro formulario: en React, su envío también llegaría a ese.
    e.stopPropagation()
    if (!draft || !isComplete(draft)) return
    onSave(needsValue(draft.op) ? draft : { field: draft.field, op: draft.op })
  }

  return (
    <form noValidate onSubmit={save}>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor={`${id}-field`}>{labels.field}</FieldLabel>
          <SearchField
            id={`${id}-field`}
            options={fields.filter((f) => f.filterable !== false || f.key === draft?.field).map((f) => ({ value: f.key, label: f.label }))}
            value={draft?.field ?? null}
            onChange={pickField}
            placeholder={labels.fieldHint}
            emptyText={labels.noFields}
          />
        </Field>
        {draft && field && (
          <Field>
            <FieldLabel htmlFor={`${id}-operator`}>{labels.operator}</FieldLabel>
            <Options
              id={`${id}-operator`}
              options={operatorsOf(field, initial?.field === draft.field ? initial.op : undefined)
                .map((op) => ({ value: op, label: capFirst(operatorLabel(op, field.kind, labels)) }))}
              value={draft.op}
              onChange={(op) => pickOperator(op as ConditionOperator, draft)}
            />
          </Field>
        )}
        {draft && field && needsValue(draft.op) && (
          <Field>
            <FieldLabel htmlFor={`${id}-value`}>{labels.value}</FieldLabel>
            <Value key={draft.field} id={`${id}-value`} field={field} condition={draft} onChange={(value) => setDraft({ ...draft, value })} labels={labels} />
          </Field>
        )}
        {draft?.op === "tags_any" && (
          <Field orientation="horizontal">
            <Checkbox id={`${id}-all`} checked={draft.all === true} onCheckedChange={(all) => setDraft({ ...draft, all: all === true || undefined })} />
            <FieldLabel htmlFor={`${id}-all`} className="font-normal">{labels.all}</FieldLabel>
          </Field>
        )}
        <Field orientation="horizontal" className="justify-end">
          <Button type="submit" disabled={!draft || !field || !isComplete(draft)}>{initial ? labels.save : labels.add}</Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

export interface ConditionPopoverProps {
  fields: ConditionField[]
  /** La que se cambia. Sin ella, una nueva. */
  condition?: Condition
  onSave: (condition: Condition) => void
  labels: ConditionLabels
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** El botón que lo abre. */
  children: ReactElement
}

/** Escribir una condición junto al botón que la abre: el dato, qué se le pide y con qué se compara. */
export function ConditionPopover({ fields, condition, onSave, labels, open: openProp, onOpenChange, children }: ConditionPopoverProps) {
  const [ownOpen, setOwnOpen] = useState(false)
  const open = openProp ?? ownOpen
  const setOpen = onOpenChange ?? setOwnOpen
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent {...FILTER_MENU} align="start" className="w-80">
        <PopoverHeader>
          <PopoverTitle>{condition ? labels.editTitle : labels.addTitle}</PopoverTitle>
          {!condition && <PopoverDescription>{labels.description}</PopoverDescription>}
        </PopoverHeader>
        {/* Con la ventana abierta se puede pulsar otra píldora: se empieza de nuevo con esa condición. */}
        <ConditionForm key={JSON.stringify(condition)} fields={fields} initial={condition} onSave={(next) => { onSave(next); setOpen(false) }} labels={labels} />
      </PopoverContent>
    </Popover>
  )
}

export interface ConditionGroupsProps {
  /** Los datos por los que se puede filtrar. */
  fields: ConditionField[]
  groups: ConditionGroup[]
  onChange: (groups: ConditionGroup[]) => void
  labels?: Partial<ConditionLabels>
}

/** Quién entra solo en una lista o en una campaña. Hay que cumplir cada bloque, y dentro de un bloque basta con una condición. */
export function ConditionGroups({ fields, groups, onChange, labels: labelsProp }: ConditionGroupsProps) {
  const labels = { ...DEFAULT_CONDITION_LABELS, ...labelsProp }
  const setGroup = (at: number, any_of: Condition[]) =>
    onChange(groups.map((group, i) => (i === at ? { any_of } : group)).filter((group) => group.any_of.length > 0))

  return (
    <div className="flex flex-col gap-4">
      {groups.map(({ any_of: conditions }, at) => (
        <Fragment key={at}>
          {at > 0 && <FieldSeparator>{labels.and}</FieldSeparator>}
          <div className="flex flex-col items-start gap-2">
            <ItemGroup>
              {conditions.map((condition, i) => {
                const said = describeCondition(condition, fields, labels)
                return (
                  <Item key={i} role="listitem" variant="muted" size="xs">
                    <ItemContent>
                      <ItemTitle className="line-clamp-none">
                        {i > 0 && <span className="text-muted-foreground">{labels.or}</span>} {said}
                      </ItemTitle>
                    </ItemContent>
                    <ItemActions>
                      <ConditionPopover fields={fields} condition={condition} onSave={(next) => setGroup(at, conditions.map((c, j) => (j === i ? next : c)))} labels={labels}>
                        <Button type="button" variant="ghost" size="icon-sm" aria-label={labels.edit(said)}><PencilSimpleIcon /></Button>
                      </ConditionPopover>
                      <Button type="button" variant="ghost" size="icon-sm" aria-label={labels.remove(said)} onClick={() => setGroup(at, conditions.filter((_, j) => j !== i))}>
                        <XIcon />
                      </Button>
                    </ItemActions>
                  </Item>
                )
              })}
            </ItemGroup>
            <ConditionPopover fields={fields} onSave={(next) => setGroup(at, [...conditions, next])} labels={labels}>
              <Button type="button" variant="ghost" size="sm"><PlusIcon data-icon="inline-start" />{labels.addOr}</Button>
            </ConditionPopover>
          </div>
        </Fragment>
      ))}
      <ConditionPopover fields={fields} onSave={(next) => onChange([...groups, { any_of: [next] }])} labels={labels}>
        <Button type="button" variant="outline" className="self-start"><PlusIcon data-icon="inline-start" />{groups.length ? labels.addAnd : labels.add}</Button>
      </ConditionPopover>
    </div>
  )
}
