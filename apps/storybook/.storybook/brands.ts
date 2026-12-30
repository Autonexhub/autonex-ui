import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "storybook/internal/preview-api";
import { themeCss, THEMES } from "@autonexhub/tokens/brand";
import { OWN, readOwn } from "../stories/0-Normas/own-theme";

/** Las del botón «Marca». La última es la que se está haciendo en «Normas/Temas», que no sale de este navegador. */
export const BRANDS = [...Object.entries(THEMES).map(([value, { name }]) => ({ value, title: `Marca: ${name}` })), { value: OWN, title: "Marca: la tuya" }];

/**
 * Con qué empieza la barra de arriba. En una página de Docs, un ejemplo con su propio marco no se entera de lo que se ha
 * elegido: se vuelve a cargar y empieza de cero. Por eso empieza como la página en la que está.
 */
export function startingGlobals() {
  const page = window.parent === window ? undefined : window.parent.document.documentElement;
  // El propio Storybook, con su menú, también tiene la muestra en un marco, pero no lleva marca.
  if (!page?.dataset.brand) return { brand: "autonex" };
  return { brand: page.dataset.brand, theme: page.dataset.theme ?? "" };
}

/** Pone una marca en toda la página, como lo hará la app: su CSS en un `<style>` y su nombre en `<html>`. */
export function showBrand(id = "autonex") {
  const theme = id === OWN ? readOwn() : THEMES[id as keyof typeof THEMES];
  let style = document.getElementById("brand");
  if (!style) {
    style = document.createElement("style");
    style.id = "brand";
    document.head.append(style);
  }
  // Autonex es el tema de serie: no necesita nada.
  style.textContent = theme && id !== "autonex" ? themeCss(theme, id) : "";
  document.documentElement.dataset.brand = id;
}

/** Las páginas de normas, y las de Docs con todos sus ejemplos en marcos, no tienen quien les diga lo que se ha elegido. */
export function followBrand() {
  const channel = addons.getChannel();
  const follow = ({ globals }: { globals: { brand?: string; theme?: string } }) => {
    showBrand(globals.brand);
    // Solo se apunta, para sus ejemplos: el fondo de estas páginas es siempre blanco, y en oscuro no se leerían.
    document.documentElement.dataset.theme = globals.theme ?? "";
  };
  // Solo la primera vez, que es la suya: los ejemplos con su marco avisan de lo mismo al cargar, y no mandan en la página.
  if (!document.documentElement.dataset.brand) channel.once(SET_GLOBALS, follow);
  channel.on(GLOBALS_UPDATED, follow);
}
