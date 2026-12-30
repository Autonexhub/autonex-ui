import { GLOBALS_UPDATED, SET_GLOBALS } from "storybook/internal/core-events";
import { addons } from "storybook/internal/preview-api";
import { themeCss, THEMES } from "@autonexhub/tokens/brand";
import { OWN, readOwn } from "../stories/0-Normas/own-theme";

/** Las del botón «Marca». La última es la que se está haciendo en «Normas/Temas», que no sale de este navegador. */
export const BRANDS = [...Object.entries(THEMES).map(([value, { name }]) => ({ value, title: `Marca: ${name}` })), { value: OWN, title: "Marca: la tuya" }];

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

/** Las páginas de normas no tienen historias, así que nadie les diría que ha cambiado la marca. */
export function followBrand() {
  const channel = addons.getChannel();
  const follow = ({ globals }: { globals: { brand?: string } }) => showBrand(globals.brand);
  channel.on(SET_GLOBALS, follow);
  channel.on(GLOBALS_UPDATED, follow);
}
