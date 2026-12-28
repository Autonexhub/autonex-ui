# Componentes base frente a shadcn/ui

Generado por `pnpm --filter @autonexhub/react shadcn:check`. No editar a mano.

28 idénticos, 24 con cambios y 0 sin original.

| Componente | Estado | Qué cambia |
|---|---|---|
| accordion | Con cambios | con el teclado se ve dónde estás, con el anillo de un botón. Por dentro, que el recuadro lo cortaría; la flecha gira. El original la cambia de golpe por otra; el `div` de dentro, sin `h-(--radix-accordion-content-height)`: Radix lo mide cerrado, 0, y al abrirse con ese alto se quedaba en el relleno, con el texto cortado |
| alert-dialog | Con cambios | al cerrar, el foco vuelve a donde estaba aunque se abra desde el código; desde un menú, tampoco se le escapa |
| alert | Con cambios | el botón va en su propia columna (en el original flota sobre 72 px reservados, y «Reintentar», que mide más, tapaba el final del texto); entero de color suave y sin borde, con el icono y el título en el color y el texto en tinta (el original es una caja blanca con borde). Añadidas `warning` y `success`; la variante, escrita en el HTML como en `Badge` o `Button` |
| attachment | Idéntico |  |
| avatar | Con cambios | `xl` (64 px) y `2xl` (96 px), para la foto y el logo en su propia ficha; cuadrado para organizaciones, círculo para personas |
| badge | Con cambios | en una fila elegida y en la de un grupo, que son del mismo gris, `secondary` va en blanco; variantes añadidas `success`, `warning` e `info`, para los estados, y `critical`, el rojo lleno: lo que no puede esperar, por encima de `destructive` |
| breadcrumb | Idéntico |  |
| bubble | Con cambios | variante añadida `agent`, para el agente de IA; variante añadida `note`, para una nota del equipo, que el cliente no ve; `active`, el borde de la que se está oyendo en el audio de la llamada, o la de la cita elegida |
| button-group | Idéntico |  |
| button | Idéntico |  |
| calendar | Con cambios | meses y días en el idioma de `setLocale`; sin los días de al lado (`showOutsideDays={false}`), el rango también acaba redondo en el último día del mes y empieza redondo en el primero, igual que en el borde de la semana; la unión del primer y del último día de un rango con los del medio no se pinta en el borde de la semana ni en un rango de un solo día: asomaba recta detrás del círculo; hoy sigue redondo al elegirlo y en medio de un rango no se pinta (el original lo deja cuadrado, y asoma detrás del círculo) |
| card | Idéntico |  |
| checkbox | Con cambios | sin marcar, con borde en lugar de fondo gris, para que se vea; a medias, con el fondo de marcada y un guion (el original pinta la misma marca, sin fondo) |
| code-block | Idéntico |  |
| collapsible | Con cambios | se abre y se cierra con el movimiento de `AccordionContent`. El original lo hace de golpe |
| combobox | Con cambios | el aspa y la flecha dicen qué hacen; en el original, un lector de pantalla solo lee «botón»; dentro de un Dialog o un Sheet la lista se monta en él; fuera, Radix no la deja pulsar ni desplazar; con la lista abierta, Escape cierra la lista y no el diálogo; el menú y su lista se llaman como su campo; en el original no tienen nombre para un lector de pantalla; dice qué quita; en el original, un lector de pantalla solo lee «botón»; el texto de ejemplo, en el gris de los demás campos; en el original toma el del navegador |
| command | Con cambios | se busca sin tildes, «malaga» encuentra «Málaga»; el original las distingue; su buscador se llama así para un lector de pantalla; en el original no tiene nombre; añadido `CommandDescription`: en gris, al lado de un resultado, de quién es o dónde está |
| context-menu | Idéntico |  |
| dialog | Con cambios | `closeLabel`, el texto del botón de cerrar, el de la equis y el del pie; al cerrar, el foco vuelve a donde estaba aunque se abra desde el código; desde un menú, tampoco se le escapa |
| dropdown-menu | Idéntico |  |
| empty | Idéntico |  |
| field | Con cambios | dentro de un `FieldLabel`, que es una tarjeta que se pulsa entera, no es un grupo: con ese papel Chrome no lee lo que hay en él, y su `RadioGroupItem` o su `Checkbox` se quedan sin nombre |
| input-group | Idéntico |  |
| input | Idéntico |  |
| item | Con cambios | se nota al pasar por encima también cuando es un botón, y no solo un enlace. Su texto sigue a la izquierda |
| kbd | Idéntico |  |
| label | Idéntico |  |
| marker | Idéntico |  |
| message-scroller | Idéntico |  |
| message | Idéntico |  |
| pagination | Idéntico |  |
| popover | Con cambios | se llama como su botón o su título; en el original, un lector de pantalla solo lee «diálogo» |
| progress | Con cambios | pasa `value`, que el original se deja, para que un lector de pantalla diga por dónde va; con `mark`, de 0 a 100, una raya en ese punto: lo que tocaría llevar hoy, el mínimo… Qué es se escribe al lado |
| radio-group | Con cambios | sin marcar, con borde en lugar de fondo gris, igual que `Checkbox` |
| resizable | Idéntico |  |
| scroll-area | Idéntico |  |
| select | Con cambios | un valor de solo texto que no cabe acaba en puntos suspensivos; el original lo corta a secas, por ser `flex`; la lista se llama como su campo; en el original no tiene nombre para un lector de pantalla |
| separator | Idéntico |  |
| sheet | Con cambios | `closeLabel`, el texto accesible del botón de cerrar; `inline`, un panel que no tapa la página, para ver un elemento con su lista viva detrás. Va con `<Sheet modal={false}>` y se cierra con la equis, Esc o un clic fuera. Se monta en la tarjeta de `AppShell`, o en `container`. La cabecera y los botones quedan fijos, y en el móvil ocupa toda la pantalla; `size`, el ancho con `inline`: 440 px para rellenar, 560 con `lg` para leer y 900 con `xl` para dos columnas; `expandLabel`, `collapseLabel` y `resizeLabel`, los textos para ampliar un panel con `inline`: con el botón de al lado de la equis, arrastrando su borde o con las flechas, hasta 960 px. Se recuerda el último ancho; al cerrar, el foco vuelve a donde estaba aunque se abra desde el código; desde un menú, tampoco se le escapa |
| sidebar | Con cambios | `mobileTitle` y `mobileDescription`, los textos accesibles del panel del móvil; `label`, el texto accesible del botón que pliega el menú y el de su borde (`SidebarRail`); el hueco de carga va en `bg-sidebar-accent`, porque nuestra barra es del mismo gris que `Skeleton` |
| skeleton | Idéntico |  |
| slider | Con cambios | `aria-label` nombra lo que se arrastra, con «mínimo» y «máximo» si son dos (el original lo deja en la caja, donde no se lee) |
| sonner | Con cambios | cómo se llama su zona para quien no ve la pantalla (el original dice «Notifications»); el recuadro es el de `Alert`: sus esquinas, entero de su color suave y sin borde, con el icono relleno y el título en el color y el texto en tinta (el original es una caja blanca con borde y las esquinas a 7 px); los botones, como `Button` en `xs`: `outline` el que hace algo y `ghost` el que lo deja; se reexporta `toast` para que la app y el Toaster usen la misma copia de sonner |
| spinner | Idéntico |  |
| switch | Idéntico |  |
| table | Con cambios | cabeceras y filas más bajas, `h-11` y `py-2.5`, para que quepan más |
| tabs | Con cambios | una sola forma, la redondeada (`default`); fuera la variante `line` y `tabsListVariants` |
| textarea | Idéntico |  |
| toggle-group | Idéntico |  |
| toggle | Idéntico |  |
| tooltip | Idéntico |  |
| trace | Idéntico |  |

Están en shadcn/ui y no aquí: aspect-ratio, carousel, chart, direction, drawer, hover-card, input-otp, menubar, native-select, navigation-menu, questionnaire.
