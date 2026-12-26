import type { ComponentProps } from "react";
import { initialsFromName } from "../../lib/initials";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

export interface OrganizationAvatarProps {
  name?: string | null;
  logoUrl?: string | null;
  /** Los tamaños de `Avatar`. */
  size?: ComponentProps<typeof Avatar>["size"];
  className?: string;
}

/** La marca de una organización, cuadrada: su logo entero, sin recortar, o las iniciales de su nombre. */
export function OrganizationAvatar({ name, logoUrl, size, className }: OrganizationAvatarProps) {
  return (
    <Avatar shape="square" size={size} className={className}>
      <AvatarImage src={logoUrl ?? undefined} alt="" className="object-contain" />
      <AvatarFallback>{initialsFromName(name)}</AvatarFallback>
    </Avatar>
  );
}
