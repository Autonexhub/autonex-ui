import { Kanban, List } from "@phosphor-icons/react";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";

/** Tablero o lista: el mismo cambio de vista en todas las pantallas que tienen las dos. */
export function ViewToggle({ value, onChange, boardLabel, listLabel }: {
  value: "board" | "list";
  onChange: (v: "board" | "list") => void;
  boardLabel: string;
  listLabel: string;
}) {
  return (
    // Volver a pulsar la vista elegida la dejaría vacía: se ignora.
    <ToggleGroup type="single" variant="outline" spacing={0} value={value} onValueChange={(v) => v && onChange(v as "board" | "list")}>
      <ToggleGroupItem value="board" aria-label={boardLabel}><Kanban /></ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label={listLabel}><List /></ToggleGroupItem>
    </ToggleGroup>
  );
}
