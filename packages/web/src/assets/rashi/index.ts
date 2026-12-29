// Rashi artwork from astro-icons (https://github.com/Sudhakar77777/astro-icons), MIT licensed. See LICENSE.
import mesha from "./mesha.svg";
import rishabha from "./rishabha.svg";
import mithuna from "./mithuna.svg";
import kataka from "./kataka.svg";
import simha from "./simha.svg";
import kanya from "./kanya.svg";
import thula from "./thula.svg";
import vrischika from "./vrischika.svg";
import dhanus from "./dhanus.svg";
import makara from "./makara.svg";
import kumbha from "./kumbha.svg";
import meena from "./meena.svg";

/** The twelve rashis in zodiac order, starting with Mesha (Aries). */
export const RASHI_ICONS = [
  { id: "mesha", src: mesha },
  { id: "rishabha", src: rishabha },
  { id: "mithuna", src: mithuna },
  { id: "kataka", src: kataka },
  { id: "simha", src: simha },
  { id: "kanya", src: kanya },
  { id: "thula", src: thula },
  { id: "vrischika", src: vrischika },
  { id: "dhanus", src: dhanus },
  { id: "makara", src: makara },
  { id: "kumbha", src: kumbha },
  { id: "meena", src: meena },
] as const;
