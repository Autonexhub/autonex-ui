import { useEffect, useId, useState, type ReactNode } from 'react';
import { TrashIcon } from '@phosphor-icons/react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '../ui/alert-dialog';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty';
import { Field, FieldLabel } from '../ui/field';
import { ResponsiveList } from '../molecules/responsive-list';

export interface NamedItem {
  id: number;
  name: string;
}

export interface EditableNameTableLabels {
  /** Cabecera de la columna del nombre. */
  nameHeader: string;
  /** Botón del vacío y título del diálogo de crear: "Nueva tarifa". */
  newItem: (noun: string) => string;
  /** Título del diálogo de editar: "Editar tarifa". */
  editItem: (noun: string) => string;
  /** aria-label del campo de nombre: "Nombre de la tarifa". */
  nameAria: (noun: string) => string;
  /** Botón de crear del diálogo: "Crear tarifa". */
  createItem: (noun: string) => string;
  /** Nombre de la fila como botón, para lectores de pantalla: "Editar X". */
  editAria: (name: string) => string;
  /** aria-label del botón de papelera de una fila: "Eliminar X". */
  deleteAria: (name: string) => string;
  /** Título de la confirmación: "¿Eliminar esta tarifa?". */
  deleteTitle: (noun: string) => string;
  cancel: string;
  save: string;
  delete: string;
  close: string;
}

export const DEFAULT_EDITABLE_NAME_TABLE_LABELS: EditableNameTableLabels = {
  nameHeader: 'Nombre',
  newItem: (noun) => `Nueva ${noun}`,
  editItem: (noun) => `Editar ${noun}`,
  nameAria: (noun) => `Nombre de la ${noun}`,
  createItem: (noun) => `Crear ${noun}`,
  editAria: (name) => `Editar ${name}`,
  deleteAria: (name) => `Eliminar ${name}`,
  deleteTitle: (noun) => `¿Eliminar esta ${noun}?`,
  cancel: 'Cancelar',
  save: 'Guardar',
  delete: 'Eliminar',
  close: 'Cerrar',
};

export interface EditableNameTableProps<T extends NamedItem> {
  items: T[];
  loading?: boolean;
  /** Cómo se llama una cosa de la lista, en minúscula: "tarifa", "familia". */
  noun: string;
  /** Cabecera y celda de la columna extra (contador, "Por defecto"…). */
  extraHeader?: string;
  renderExtra?: (item: T) => ReactNode;
  /** Sin esta función se puede eliminar todo. */
  canDelete?: (item: T) => boolean;
  deleteDisabledReason?: string;
  deleteDescription: (item: T) => string;
  emptyIcon: ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  namePlaceholder: string;
  /** Diálogo de crear: lo abre el botón de la cabecera de la página. */
  createOpen: boolean;
  onCreateOpenChange: (open: boolean) => void;
  /** Las tres devuelven una promesa; si falla, el diálogo se queda abierto para corregir. */
  onCreate: (name: string) => Promise<unknown>;
  onRename: (item: T, name: string) => Promise<unknown>;
  onDelete: (item: T) => Promise<unknown>;
  labels?: Partial<EditableNameTableLabels>;
}

/**
 * Cosas que solo tienen nombre (tarifas, familias…): al pulsar una se edita en una ventana, «Nueva» abre la misma
 * ventana vacía y la papelera pide confirmación.
 */
export function EditableNameTable<T extends NamedItem>({
  items, loading = false, noun, extraHeader, renderExtra, canDelete, deleteDisabledReason,
  deleteDescription, emptyIcon, emptyTitle, emptyDescription, namePlaceholder,
  createOpen, onCreateOpenChange, onCreate, onRename, onDelete, labels: labelsProp,
}: EditableNameTableProps<T>) {
  const labels = { ...DEFAULT_EDITABLE_NAME_TABLE_LABELS, ...labelsProp };
  const [editando, setEditando] = useState<T | null>(null);
  const [nombre, setNombre] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [borrando, setBorrando] = useState<T | null>(null);
  const inputId = useId();

  const abierto = createOpen || editando !== null;

  useEffect(() => {
    if (createOpen) setNombre('');
  }, [createOpen]);

  const cerrar = () => {
    setEditando(null);
    onCreateOpenChange(false);
  };

  const abrirEdicion = (item: T) => {
    setNombre(item.name);
    setEditando(item);
  };

  const guardar = async () => {
    const name = nombre.trim();
    if (!name) return;
    setGuardando(true);
    try {
      if (editando) {
        if (name !== editando.name) await onRename(editando, name);
      } else {
        await onCreate(name);
      }
      cerrar();
    } catch {
      // Quien llama ya avisa del error; el diálogo se queda abierto.
    } finally {
      setGuardando(false);
    }
  };

  // Lo que se puede pulsar dentro de una fila va por encima de ella y no abre la edición.
  const actions = (item: T) => {
    const borrable = canDelete ? canDelete(item) : true;
    return (
      <div className="relative z-10 -my-1.5 flex justify-end" onClick={(e) => e.stopPropagation()}>
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={!borrable}
          onClick={() => setBorrando(item)}
          aria-label={labels.deleteAria(item.name)}
          title={!borrable ? deleteDisabledReason : undefined}
        >
          <TrashIcon />
        </Button>
      </div>
    );
  };
  const extra = (item: T) => (
    <div className="relative z-10 w-fit" onClick={(e) => e.stopPropagation()}>
      {renderExtra?.(item)}
    </div>
  );

  return (
    <>
      <ResponsiveList
        items={items}
        getKey={(item) => item.id}
        getRowLabel={(item) => item.name}
        labels={{ viewDetailsOf: labels.editAria }}
        onItemClick={abrirEdicion}
        loading={loading}
        skeletonRows={4}
        columns={[
          { key: 'name', header: labels.nameHeader, cell: (item) => <span className="font-medium">{item.name}</span> },
          ...(extraHeader ? [{ key: 'extra', header: extraHeader, className: 'w-48', cell: extra }] : []),
          { key: 'actions', header: <span className="sr-only">{labels.delete}</span>, className: 'w-16', cell: actions },
        ]}
        renderCard={(item) => (
          <div className="flex items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-medium">{item.name}</span>
              {extraHeader && extra(item)}
            </div>
            {actions(item)}
          </div>
        )}
        empty={
          <Empty>
            <EmptyHeader>
              {emptyIcon && <EmptyMedia variant="icon">{emptyIcon}</EmptyMedia>}
              <EmptyTitle>{emptyTitle}</EmptyTitle>
              {emptyDescription && <EmptyDescription>{emptyDescription}</EmptyDescription>}
            </EmptyHeader>
            <EmptyContent>
              <Button onClick={() => onCreateOpenChange(true)}>{labels.newItem(noun)}</Button>
            </EmptyContent>
          </Empty>
        }
      />

      <Dialog open={abierto} onOpenChange={(o) => { if (!o) cerrar(); }}>
        <DialogContent closeLabel={labels.close}>
          <DialogHeader>
            <DialogTitle>{editando ? labels.editItem(noun) : labels.newItem(noun)}</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={inputId}>{labels.nameHeader}</FieldLabel>
            <Input
              id={inputId}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') void guardar(); }}
              placeholder={namePlaceholder}
              aria-label={labels.nameAria(noun)}
              autoFocus
            />
          </Field>
          <DialogFooter>
            <Button variant="outline" onClick={cerrar}>{labels.cancel}</Button>
            <Button onClick={() => void guardar()} disabled={guardando || !nombre.trim()}>
              {editando ? labels.save : labels.createItem(noun)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!borrando} onOpenChange={(o) => { if (!o) setBorrando(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{labels.deleteTitle(noun)}</AlertDialogTitle>
            <AlertDialogDescription>{borrando ? deleteDescription(borrando) : ''}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{labels.cancel}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                const item = borrando;
                setBorrando(null);
                if (item) void onDelete(item).catch(() => {});
              }}
            >
              {labels.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
