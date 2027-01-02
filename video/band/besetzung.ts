import type { Hut, Musiker, Tier } from "./Band";
export const BESETZUNG: Record<Tier, Musiker[]> = {
  katze: [
    { hut: "schlafmuetze", kleid: ["#e6dfd0", "#c3b8a2"], streifen: "#5b83a6", lid: [0, 0], mund: "laecheln" },
    { hut: "zylinder", kleid: ["#3d3a52", "#2b283d"], fliege: "#b5483f", lid: [0, 0.26], mund: "grinsen" },
    { hut: "blumentopf", kleid: ["#5f7f6b", "#476150"], schal: ["#d9b25a", "#ad8534"], lid: [1, 1], mund: "laecheln" },
    { hut: "kopfhoerer", kleid: ["#6b5b8c", "#4f4269"], lid: [0, 0], mund: "grinsen" },
  ],
  pinguin: [
    { hut: "wikinger", kleid: ["#8a6a4a", "#674d34"], lid: [0, 0], mund: "lachen" },
    { hut: "bommel", kleid: ["#343b58", "#262c45"], schal: ["#c9803a", "#a26228"], lid: [0.1, 0.1], mund: "laecheln" },
    { hut: "schnorchel", kleid: ["#e6dfd0", "#c3b8a2"], streifen: "#b5483f", lid: [0.1, 0.1], mund: "grinsen" },
    { hut: "uschanka", kleid: ["#343b58", "#262c45"], schal: ["#5d6b52", "#475340"], lid: [1, 1], mund: "laecheln" },
  ],
  frosch: [
    { hut: "krone", kleid: ["#8c3f4c", "#6a2c38"], fliege: "#dcae4a", lid: [0, 0], mund: "grinsen" },
    { hut: "koch", kleid: ["#f4efe4", "#d3cab8"], schal: ["#b5483f", "#8b372d"], lid: [1, 1], mund: "laecheln" },
    { hut: "seerose", kleid: ["#88a255", "#69833d"], lid: [0.1, 0.1], mund: "laecheln" },
    { hut: "kapitaen", kleid: ["#e6dfd0", "#c3b8a2"], streifen: "#2f3f5e", lid: [0.1, 0.1], mund: "laecheln" },
  ],
  waschbaer: [], // trägt die Hüte der anderen
};
/** Jeder Hut kommt mit seiner Kleidung und passt auf jede Tierart (so ist jede Folge anders besetzt) */
export const mitHut = (h: Hut): Musiker => Object.values(BESETZUNG).flat().find((m) => m.hut === h)!;
