import { Kanban, List } from "@phosphor-icons/react";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";

/** Tablero o lista: el mismo cambio de vista en todas las pantallas que tienen las dos. */
export function ViewToggle({ value, onChange, boardLabel, listLabel, label = "Vista" }: {
  value: "board" | "list";
  onChange: (v: "board" | "list") => void;
  boardLabel: string;
  listLabel: string;
  /** El nombre del grupo para un lector de pantalla. */
  label?: string;
}) {
  return (
    // Volver a pulsar la vista elegida la dejaría vacía: se ignora.
    <ToggleGroup type="single" aria-label={label} variant="outline" spacing={0} value={value} onValueChange={(v) => v && onChange(v as "board" | "list")}>
      <ToggleGroupItem value="board" aria-label={boardLabel}><Kanban /></ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label={listLabel}><List /></ToggleGroupItem>
    </ToggleGroup>
  );
}
