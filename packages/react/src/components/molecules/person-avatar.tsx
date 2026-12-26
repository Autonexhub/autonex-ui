import { initialsFromName } from "../../lib/initials";
import { cn } from "../../lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

/** Lo mínimo para pintar a una persona. Acepta `avatarUrl` o `avatar_url` (lo que devuelva la API). */
export interface PersonAvatarPerson {
  name: string;
  avatarUrl?: string | null;
  avatar_url?: string | null;
}

export interface PersonAvatarProps {
  /** `null` = sin asignar: círculo de línea discontinua. */
  person: PersonAvatarPerson | null | undefined;
  /** Texto del hueco vacío (title + aria-label). Por defecto, "Sin asignar". */
  emptyLabel?: string;
  className?: string;
}

/**
 * El avatar pequeño de una persona (responsable, creador, participante) en filas, tarjetas y menús: su foto o sus
 * iniciales y, sin persona, el hueco. Para uno más grande, `Avatar`.
 */
export function PersonAvatar({ person, emptyLabel = "Sin asignar", className }: PersonAvatarProps) {
  if (!person) {
    return (
      <span
        role="img"
        aria-label={emptyLabel}
        title={emptyLabel}
        className={cn("flex size-6 shrink-0 rounded-full border border-dashed border-muted-foreground/50", className)}
      />
    );
  }
  return (
    <Avatar size="sm" className={className} title={person.name}>
      <AvatarImage src={person.avatarUrl ?? person.avatar_url ?? undefined} alt="" />
      <AvatarFallback>{initialsFromName(person.name)}</AvatarFallback>
    </Avatar>
  );
}
