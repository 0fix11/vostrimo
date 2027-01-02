// Die Tierarten: Instrument, Art der Challenge und Eigenheiten. Der Name steht so im Plan („Folge 012 Katzen“).
import type { Hut, Tier } from "../video/band/Band";

export type Art = { tier: Tier; /** Ton: einer spielt schief, Takt: einer ist neben dem Schlag, Hz: alle zupfen dieselbe Saite, ein Instrument ist verstimmt */ art: "Ton" | "Takt" | "Hz"; klang: "saxofon" | "floete" | "trommel" | "ukulele"; wort: string; eins: string; viele: string; /** tiefster und höchster Grundton (MIDI) */ grund: [number, number]; /** Hüte, die Augen verdecken oder nicht sitzen */ ohne: Hut[]; /** letztes Geräusch, muss zum Bild passen */ schlusston?: string };
export const ARTEN: Record<string, Art> = {
  Katzen: { tier: "katze", art: "Ton", klang: "saxofon", wort: "Saxofon, einer spielt schief", eins: "cat", viele: "cats", grund: [60, 65], ohne: [] },
  Pinguine: { tier: "pinguin", art: "Takt", klang: "trommel", wort: "Trommel, einer ist neben dem Takt", eins: "penguin", viele: "penguins", grund: [60, 60], ohne: ["kopfhoerer"], schlusston: "datei:bubbles.wav" },
  Frösche: { tier: "frosch", art: "Ton", klang: "floete", wort: "Blockflöte, einer spielt schief", eins: "frog", viele: "frogs", grund: [72, 77], ohne: ["kopfhoerer", "uschanka"], schlusston: "trommel:sidestick_Main_vl2_rr1" },
  Waschbären: { tier: "waschbaer", art: "Hz", klang: "ukulele", wort: "Ukulele, eine ist verstimmt", eins: "raccoon", viele: "raccoons", grund: [62, 67], ohne: [], schlusston: "trommel:low_sn_Main_vl2" },
};
