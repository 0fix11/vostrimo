// npx tsx pipeline/folge.test.ts   800 Folgen ausrechnen und die Spielregeln prüfen (Sekunden, ohne Ton und Bild)
import assert from "node:assert/strict";
import { aufgabe } from "./folge.ts";
import { auf, zu } from "./geheim.ts";
const arten = ["Katzen", "Pinguine", "Frösche", "Waschbären"], schon = new Set<string>(), wer = [0, 0, 0, 0];
for (let i = 1; i <= 800; i++) {
  const film = `Folge ${String(i).padStart(3, "0")} ${arten[i % 4]}`, a: any = aufgabe(film), s = JSON.stringify([a.huete, a.runden]), takt = a.klang === "trommel", hz = a.hz === true;
  assert.equal(JSON.stringify(aufgabe(film)), JSON.stringify(a), "gleicher Name, gleiche Folge");
  assert(!schon.has(s), "Folge doppelt"); schon.add(s);
  assert.equal(new Set(a.huete).size, 4, "vier verschiedene Hüte"); assert.equal(new Set(a.runden.map((r: any) => r.falsch)).size, 3, "in jeder Runde ein anderer");
  const fehler = a.runden.map((r: any) => Math.abs(r.fehler[0][takt ? 2 : 1])); assert(fehler[0] > fehler[1] && fehler[1] > fehler[2] && fehler[2] >= (takt ? 40 : hz ? 7 : 20), "wird schwerer, bleibt aber hörbar");
  assert(a.runden[0].falsch !== 0, "Runde 1 nie A");
  if (!takt && !hz) { const g = a.akkorde[0][0] + (a.klang === "saxofon" ? 12 : 0), m = a.runden[0].phrase.map((p: any) => p[1] - g); assert(m.every((x: number, k: number) => x >= 0 && x <= 12 && (!k || Math.abs(x - m[k - 1]) <= 5)) && [0, 3, 4, 7, 12].includes(m.at(-1)), "Runde 1 singbar, Ende auf einem Ruheton"); }
  if (hz) { const h = a.runden.map((r: any) => Math.round(440 * (2 ** (r.fehler[0][1] / 1200) - 1))); assert(Math.abs(h[2]) === 2 && Math.abs(h[1]) === 4 && Math.abs(h[0]) >= 7, "Hz: 7 bis 9, dann 4, dann 2"); for (const r of a.runden) { assert(r.phrase.every((p: any) => p[1] === 69) && r.fehler.length === r.phrase.length, "alle zupfen 440 Hz, das ganze Instrument ist verstimmt"); assert(r.fehler[0][0] === r.phrase.length - 1); } }
  for (const r of a.runden) {
    assert(r.phrase.flat().every(Number.isFinite), "Melodie passt zum Rhythmus");
    wer[r.falsch]++;
    for (const [k] of r.fehler) assert(takt ? k > 0 : hz || r.phrase[k][2] >= 0.7, "Fehler gut hörbar");
    r.phrase.forEach((p: any, k: number) => { assert(p[0] + (takt ? 0 : p[2]) <= 4, "passt in vier Schläge"); if (k) assert(p[0] > r.phrase[k - 1][0]); });
  }
}
assert(Math.min(...wer) > 450, `Lösungen ungleich verteilt: ${wer}`);
process.env.VIDEO_KEY ||= "test"; assert.deepEqual(auf(zu({ ä: 1 })), { ä: 1 });
console.log("Alles in Ordnung, Lösungen A bis D:", wer.join(", "));
