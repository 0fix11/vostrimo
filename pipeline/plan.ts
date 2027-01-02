// Füllt den Plan in docs/IDEEN.md auf, ohne KI: für jede Sendezeit der nächsten 8 Tage eine Folge. Vorhandene Einträge bleiben, alte verschwinden.
// Nie zweimal hintereinander dieselbe Tierart. Was laut Analyst besser läuft, kommt öfter (höchstens doppelt so oft).
// npx tsx pipeline/plan.ts
import { readFileSync, writeFileSync } from "node:fs";
import { ARTEN } from "./arten.ts";
import { lies } from "./geheim.ts";

const FILE = "docs/IDEEN.md", TAGE = 8, namen = Object.keys(ARTEN);
const cfg = JSON.parse(readFileSync("config/schedule.json", "utf8")) as { zeitzone: string; zeiten: string[] };
const md = readFileSync(FILE, "utf8"), L = md.split(/\r?\n/), kopf = L.findIndex((l) => /^\| Datum \|/.test(l));
if (kopf < 0) throw new Error(`Plan-Tabelle in ${FILE} nicht gefunden`);
let ende = kopf + 2; while (L[ende]?.startsWith("|")) ende++;
const ort = (t: number) => new Date(t).toLocaleString("sv-SE", { timeZone: cfg.zeitzone }), jetzt = Date.now(), heute = ort(jetzt).slice(0, 10);
const tag = (d: string) => { const [t, m] = d.split(".").map(Number), j = +heute.slice(0, 4), hm = +heute.slice(5, 7); return `${m - hm < -6 ? j + 1 : m - hm > 6 ? j - 1 : j}-${String(m).padStart(2, "0")}-${String(t).padStart(2, "0")}`; };
type Zeile = { iso: string; time: string; film: string; why: string };
const rows: Zeile[] = L.slice(kopf + 2, ende).map((l) => l.split("|").slice(1, -1).map((c) => c.trim())).map(([d, time, film, why]) => ({ iso: tag(d), time, film, why })).filter((r) => r.iso >= ort(jetzt - 3 * 864e5).slice(0, 10));
let nr = Math.max(0, ...[...md.matchAll(/Folge (\d+)/g)].map((m) => +m[1]));

// Gewicht je Tierart: erst wenn jede mindestens 3 ausgewertete Folgen hat
const zahlen = (lies("data/analyst.json")?.arten ?? {}) as Record<string, { n: number; punkte: number }>, reif = namen.every((k) => zahlen[k]?.n >= 3), schnitt = reif ? namen.reduce((s, k) => s + zahlen[k].punkte, 0) / namen.length : 1;
const gewicht = (k: string) => (reif && schnitt ? Math.min(1.5, Math.max(0.75, zahlen[k].punkte / schnitt)) : 1);
for (let i = 1; i <= TAGE; i++) for (const time of cfg.zeiten) {
  const iso = ort(jetzt + i * 864e5).slice(0, 10);
  if (rows.some((r) => r.iso === iso && r.time === time) || md.includes(`- ${iso.slice(8, 10)}.${iso.slice(5, 7)}. ${time}: `)) continue; // auch belegt: eine hochgeladene Folge unter „Erledigt“
  const vorher = rows.filter((r) => r.iso + r.time < iso + time).sort((a, b) => (a.iso + a.time).localeCompare(b.iso + b.time)), abstand = (k: string) => { const j = vorher.map((r) => r.film.includes(k)).lastIndexOf(true); return j < 0 ? 99 : vorher.length - j; };
  const k = namen.filter((x) => abstand(x) > 1).sort((a, b) => abstand(b) * gewicht(b) - abstand(a) * gewicht(a))[0];
  rows.push({ iso, time, film: `Folge ${String(++nr).padStart(3, "0")} ${k}`, why: ARTEN[k].wort });
}
rows.sort((a, b) => (a.iso + a.time).localeCompare(b.iso + b.time));
L.splice(kopf + 2, ende - kopf - 2, ...rows.map((r) => `| ${r.iso.slice(8, 10)}.${r.iso.slice(5, 7)}. | ${r.time} | ${r.film} | ${r.why || "–"} |`));
writeFileSync(FILE, L.join("\n"));
console.log(`Plan: ${rows.filter((r) => r.iso > heute).length} Folgen ab morgen${reif ? `, Gewichte ${namen.map((k) => `${k} ${gewicht(k).toFixed(2)}`).join(", ")}` : ""}`);
