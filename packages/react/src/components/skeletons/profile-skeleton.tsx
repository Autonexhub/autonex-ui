import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { FieldGroup } from "../ui/field";
import { Item, ItemActions, ItemContent } from "../ui/item";
import { Skeleton } from "../ui/skeleton";

const Section = ({ children, button }: { children: ReactNode; button?: string }) => (
  <Card>
    <CardHeader>
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-4 w-64" />
    </CardHeader>
    <CardContent>
      <FieldGroup>{children}</FieldGroup>
    </CardContent>
    {button && (
      <CardFooter className="justify-end">
        <Skeleton className={cn("h-9 rounded-4xl", button)} />
      </CardFooter>
    )}
  </Card>
);

const Line = ({ label }: { label: string }) => (
  <div className="flex w-full flex-col gap-3">
    <Skeleton className={cn("h-4", label)} />
    <Skeleton className="h-9 w-full rounded-3xl" />
  </div>
);

/** El perfil mientras carga: foto, datos personales, logotipo de la organización, preferencias, contraseña y sesión. */
export const ProfileSkeleton = ({ className }: { className?: string }) => (
  <div className={cn("flex flex-col gap-6", className)} aria-busy="true">
    <Section>
      <div className="flex items-center gap-6">
        <Skeleton className="size-24 shrink-0 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-44 rounded-4xl" />
          <Skeleton className="h-4 w-56" />
        </div>
      </div>
    </Section>

    <Section button="w-28">
      <div className="grid grid-cols-2 gap-4">
        <Line label="w-20" />
        <Line label="w-20" />
      </div>
      <Line label="w-16" />
      <Line label="w-20" />
    </Section>

    <Section button="w-28">
      <div className="flex items-center gap-4">
        <Skeleton className="size-16 shrink-0" />
        <Skeleton className="h-9 w-40 rounded-4xl" />
      </div>
      <Line label="w-32" />
      <Item variant="outline">
        <ItemContent>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-56" />
        </ItemContent>
        <ItemActions>
          <Skeleton className="h-5 w-9 rounded-full" />
        </ItemActions>
      </Item>
    </Section>

    <Section>
      <Line label="w-36" />
    </Section>

    <Section button="w-44">
      <Line label="w-32" />
      <Line label="w-32" />
      <Line label="w-40" />
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-4 w-32" />
        ))}
      </div>
    </Section>

    <Section>
      <Skeleton className="h-9 w-36 rounded-4xl" />
    </Section>
  </div>
);
