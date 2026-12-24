// npx tsx pipeline/folge.test.ts   600 Folgen ausrechnen und die Spielregeln prüfen (Sekunden, ohne Ton und Bild)
import assert from "node:assert/strict";
import { aufgabe } from "./folge.ts";
import { auf, zu } from "./geheim.ts";
const arten = ["Katzen", "Pinguine", "Frösche"], schon = new Set<string>(), wer = [0, 0, 0, 0];
for (let i = 1; i <= 600; i++) {
  const film = `Folge ${String(i).padStart(3, "0")} ${arten[i % 3]}`, a: any = aufgabe(film), s = JSON.stringify([a.huete, a.runden]), takt = a.klang === "trommel";
  assert.equal(JSON.stringify(aufgabe(film)), JSON.stringify(a), "gleicher Name, gleiche Folge");
  assert(!schon.has(s), "Folge doppelt"); schon.add(s);
  assert.equal(new Set(a.huete).size, 4, "vier verschiedene Hüte"); assert.equal(new Set(a.runden.map((r: any) => r.falsch)).size, 3, "in jeder Runde ein anderer");
  const fehler = a.runden.map((r: any) => Math.abs(r.fehler[0][takt ? 2 : 1])); assert(fehler[0] > fehler[1] && fehler[1] > fehler[2] && fehler[2] >= (takt ? 40 : 20), "wird schwerer, bleibt aber hörbar");
  for (const r of a.runden) {
    wer[r.falsch]++;
    for (const [k] of r.fehler) assert(takt ? k > 0 : r.phrase[k][2] >= 0.7, "Fehler gut hörbar");
    r.phrase.forEach((p: any, k: number) => { assert(p[0] + (takt ? 0 : p[2]) <= 4, "passt in vier Schläge"); if (k) assert(p[0] > r.phrase[k - 1][0]); });
  }
}
assert(Math.min(...wer) > 380, `Lösungen ungleich verteilt: ${wer}`);
process.env.VIDEO_KEY ||= "test"; assert.deepEqual(auf(zu({ ä: 1 })), { ä: 1 });
console.log("Alles in Ordnung, Lösungen A bis D:", wer.join(", "));
