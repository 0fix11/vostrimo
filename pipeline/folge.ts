// Baut eine ganze Folge, ohne KI: rechnet die Aufgabe aus (Tierart, Hüte, Melodien, wer falsch liegt und wie weit), spielt und misst den Ton
// (klang.py), rendert das Bild und legt runs/<id>/ an: final.mp4, story.json, ranking.json, slot.json. Gleicher Name + gleiche Saat = gleiche Folge.
// npx tsx pipeline/folge.ts --date 26.12. --slot 1 [--saat x]              Plan-Eintrag aus docs/IDEEN.md
// npx tsx pipeline/folge.ts --film "Folge 001 Katzen" [--saat x] [--run runs/x] [--nur aufgabe|ton]
// npx tsx pipeline/folge.ts --story alt/story.json --run runs/x            dieselbe Folge neu rendern (nach einer Änderung am Bild)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import type { Hut } from "../video/band/Band";
import { ARTEN } from "./arten.ts";
import { lies } from "./geheim.ts";

type Note = [number, number, number, number];
const arg = (n: string) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const HUETE: Hut[] = ["schlafmuetze", "zylinder", "blumentopf", "kopfhoerer", "wikinger", "bommel", "schnorchel", "uschanka", "krone", "koch", "seerose", "kapitaen"];
const FRAGEN = {
  Ton: [["Four {viele}. One can't play.", "Who is it?"], ["Same tune. One wrong note.", "Who is it?"], ["One {eins} is out of tune.", "Which one?"], ["Four {viele}, one bad note.", "Find it!"], ["Can you hear it?", "Who's off-key?"]],
  Takt: [["Four drummers. One is lost.", "Who is it?"], ["Same beat. One is off.", "Who is it?"], ["One {eins} can't keep time.", "Which one?"], ["Four drummers, one mistake.", "Find it!"], ["Can you hear it?", "Who's off beat?"]],
  Hz: [["One ukulele is out of tune.", "Which one?"], ["Same string. One is off.", "Which one?"], ["Four {viele}, one bad string.", "Find it!"], ["All the same note. Almost.", "Who's off?"], ["Can you hear it?", "Who is it?"]],
};
// Hz: alle zupfen dieselbe Saite (440 Hz), nur der Rhythmus wechselt. Der letzte Ton klingt lang, damit man ihn vergleichen kann
const ZUPF = [[[0, 0.9], [1, 0.6], [1.67, 0.3], [2, 1.8]], [[0, 0.6], [0.67, 0.3], [1, 0.9], [2, 1.8]], [[0, 0.3], [0.33, 0.3], [0.67, 0.3], [1, 0.9], [2, 1.8]], [[0, 0.9], [1, 0.3], [1.33, 0.3], [1.67, 0.3], [2, 1.8]], [[0, 1.3], [1.33, 0.3], [1.67, 0.3], [2, 1.8]]], SAITE = 69;
// Töne: [Schlag, Dauer, Stärke], swingend. Der Fehler sitzt immer auf einem langen Ton (ab 0.9)
const RHYTHMUS: Record<string, number[][]> = {
  schaukel: [[0, 0.6, 1], [0.67, 0.3, 0.8], [1, 0.6, 1], [1.67, 0.3, 0.8], [2, 1.6, 1]],
  anlauf: [[0, 0.9, 1], [1, 0.3, 0.9], [1.33, 0.3, 0.8], [1.67, 0.3, 0.8], [2, 1.6, 1]],
  mitte: [[0, 0.6, 1], [0.67, 0.3, 0.8], [1, 1.25, 1], [2.33, 0.3, 0.8], [2.67, 0.3, 0.8], [3, 0.7, 1]],
  hopser: [[0, 0.3, 0.9], [0.67, 0.3, 0.8], [1, 0.9, 1], [2, 0.6, 1], [2.67, 0.3, 0.8], [3, 0.7, 1]],
  schnell: [[0, 0.3, 0.9], [0.33, 0.3, 0.8], [0.67, 0.3, 0.8], [1, 0.6, 1], [1.67, 0.3, 0.8], [2, 1.6, 1]],
  dreher: [[0, 0.6, 1], [0.67, 0.3, 0.8], [1, 0.3, 0.9], [1.33, 0.3, 0.8], [1.67, 0.3, 0.8], [2, 1.6, 1]],
};
// Melodien von Hand, denn ausgewürfelte klangen nicht schön (ofix, 25.12.2026): Halbtöne über dem Grundton, kleine Schritte, Ende auf einem Ruheton.
// Keine bekannten Lieder nachbauen. Runde 1 ist die einfachste und nimmt der Reihe nach eine aus LEICHT, Runde 2 und 3 je eine aus SCHWER
const LEICHT: [string, "dur" | "moll", number[]][] = [
  ["schaukel", "dur", [7, 9, 7, 4, 0]], ["schaukel", "moll", [0, 3, 5, 3, 7]], ["anlauf", "dur", [4, 5, 4, 2, 0]], ["schaukel", "moll", [7, 5, 3, 2, 0]], ["schaukel", "dur", [4, 5, 7, 5, 4]], ["anlauf", "moll", [7, 8, 7, 5, 3]],
  ["schaukel", "dur", [7, 5, 4, 2, 0]], ["schaukel", "moll", [0, 3, 7, 5, 3]], ["anlauf", "dur", [0, 2, 4, 5, 7]], ["schaukel", "moll", [12, 10, 7, 5, 7]], ["schaukel", "dur", [4, 7, 9, 7, 12]], ["anlauf", "moll", [3, 5, 3, 2, 0]],
  ["schaukel", "dur", [0, 2, 4, 7, 4]], ["schaukel", "moll", [3, 5, 7, 5, 3]], ["anlauf", "dur", [7, 9, 7, 5, 4]], ["anlauf", "moll", [0, 2, 3, 5, 7]], ["schaukel", "dur", [12, 9, 7, 4, 0]], ["schaukel", "moll", [7, 8, 7, 5, 3]],
  ["anlauf", "dur", [12, 11, 9, 7, 4]], ["anlauf", "moll", [7, 5, 3, 2, 0]], ["anlauf", "dur", [7, 5, 4, 2, 0]], ["anlauf", "moll", [12, 10, 8, 7, 3]],
];
const SCHWER: Record<"dur" | "moll", Record<string, number[][]>> = {
  dur: {
    mitte: [[4, 5, 7, 4, 2, 0], [7, 9, 12, 9, 7, 4], [0, 2, 4, 7, 5, 4], [12, 11, 9, 7, 5, 4]], hopser: [[7, 9, 7, 4, 2, 0], [4, 5, 7, 12, 9, 7], [12, 9, 7, 4, 5, 7], [0, 4, 7, 9, 7, 4]],
    schnell: [[7, 9, 11, 12, 9, 7], [4, 5, 7, 9, 7, 4], [12, 11, 9, 7, 4, 0], [0, 2, 4, 7, 9, 7]], dreher: [[7, 4, 5, 7, 9, 7], [12, 9, 7, 9, 11, 12], [4, 7, 9, 7, 4, 0], [0, 4, 5, 4, 2, 0]],
  },
  moll: {
    mitte: [[7, 5, 3, 5, 3, 0], [0, 3, 7, 5, 3, 0], [3, 5, 7, 10, 8, 7], [12, 10, 7, 5, 3, 0]], hopser: [[0, 2, 3, 7, 5, 3], [7, 8, 7, 5, 3, 0], [12, 10, 7, 8, 5, 7], [3, 5, 7, 5, 2, 0]],
    schnell: [[12, 10, 7, 10, 7, 5], [0, 3, 5, 7, 5, 3], [7, 5, 3, 5, 2, 0], [7, 8, 10, 12, 10, 7]], dreher: [[7, 3, 5, 7, 10, 7], [0, 3, 5, 3, 2, 0], [12, 7, 8, 7, 5, 3], [3, 7, 5, 3, 2, 0]],
  },
};
// Trommel: [Schläge] und die Stellen (Nummer im Muster), an denen ein Fehler gut zu hören ist (davor und danach mindestens ein halber Schlag Luft)
const MUSTER: [number[], number[]][] = [
  [[0, 0.5, 1, 2, 2.5, 3], [2, 3, 5]], [[0, 1, 1.5, 2, 3], [1, 3, 4]], [[0, 0.5, 1, 1.5, 2, 3], [2, 4, 5]], [[0, 1, 2, 2.5, 3], [1, 2, 4]],
  [[0, 0.5, 1.5, 2, 2.5, 3.5], [2, 3, 5]], [[0, 0.5, 0.75, 1, 2, 2.5, 3], [4, 6]], [[0, 1, 1.25, 1.5, 2.5, 3], [1, 4, 5]], [[0, 0.75, 1.5, 2, 2.75, 3.5], [2, 3, 5]],
];
/** Zufall mit Saat: gleiche Eingabe, gleiche Folge */
function wuerfel(saat: string) {
  let h = createHash("sha256").update(saat).digest().readUInt32LE(0);
  const z = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const zahl = (a: number, b: number) => a + Math.floor(z() * (b - a + 1)), eins = <T,>(l: T[]) => l[zahl(0, l.length - 1)];
  return { zahl, eins, misch: <T,>(l: T[]) => l.map((x) => [z(), x] as [number, T]).sort((a, b) => a[0] - b[0]).map(([, x]) => x) };
}

export function aufgabe(film: string, saat = "") {
  const w = wuerfel(`${film}|${saat}`), name = Object.keys(ARTEN).find((k) => film.toLowerCase().includes(k.toLowerCase())) ?? w.eins(Object.keys(ARTEN)), a = ARTEN[name], nr = +(/\d+/.exec(film)?.[0] ?? w.zahl(0, 99));
  const falsch = w.misch([0, 1, 2, 3]), vor = w.misch([1, -1, w.eins([1, -1])]); // in jeder Runde ein anderer, nicht immer in dieselbe Richtung
  if (!falsch[0]) { const k = w.zahl(1, 3); [falsch[0], falsch[k]] = [falsch[k], 0]; } // Runde 1 nie A: erst einmal richtig hören, sonst versteht man das Prinzip nicht (ofix)
  const basis = { film, titel: FRAGEN[a.art][nr % 5].map((t) => t.replace("{viele}", a.viele).replace("{eins}", a.eins)), tier: a.tier, huete: w.misch(HUETE.filter((h) => !a.ohne.includes(h))).slice(0, 4), klang: a.klang, ...(a.schlusston ? { schlusston: a.schlusston } : {}) };
  if (a.art === "Takt") {
    const st = (b: number) => (b % 2 === 0 ? 1 : b % 1 === 0 ? 0.9 : 0.78), phrase = (m: number[]): Note[] => m.map((b) => [b, 60, 0.4, st(b)]);
    const muster = [...w.misch(MUSTER.slice(0, 4)).slice(0, 2), w.eins(MUSTER.slice(4))], ms = [w.zahl(140, 155), vor[0] * w.zahl(74, 84), w.zahl(46, 52)];
    return { ...basis, tempo: w.eins([112, 116, 120, 124]), akkorde: [[60]], finale: phrase([0, 0.5, 1, 1.5, 1.75, 2, 2.75, 3]),
      runden: muster.map(([m, stellen], i) => ({ phrase: phrase(m), falsch: falsch[i], roulette: i === 2, // Runde 1: ein Schlag, Runde 2: zwei, Runde 3: alles schleppt ein bisschen
        fehler: (i === 2 ? m.map((_, k) => k).slice(1) : w.misch(stellen).slice(0, i + 1).sort((x, y) => x - y)).map((k) => [k, 0, ms[i]]) })) };
  }
  const [r1, art, m1] = LEICHT[(nr + (saat ? w.zahl(1, LEICHT.length - 1) : 0)) % LEICHT.length], dur = art === "dur", g = w.zahl(...a.grund), cent = [w.zahl(58, 68), w.zahl(39, 45), w.zahl(24, 28)];
  const melodien = [[r1, m1] as const, ...w.misch(Object.entries(SCHWER[art])).slice(0, 2).map(([r, l]) => [r, w.eins(l)] as const)], rh = melodien.map(([r]) => RHYTHMUS[r]);
  if (a.art === "Hz") { // das ganze Instrument ist verstimmt, also jeder Ton. 17, 8 und 4 Hz waren ofix zu leicht (02.01.2027), darum überall die Hälfte
    const hz = [w.zahl(7, 9), 4, 2], rhythmen = w.misch(ZUPF), d: Note[] = RHYTHMUS[r1].map(([b, l, st], k) => [b, g + m1[k], l, st]), akkord = [g, g + (dur ? 4 : 3), g + 7, g + 12];
    return { ...basis, hz: true, tempo: w.eins([116, 120, 124]), akkorde: [akkord, [g, g + 5, g + 9, g + 12]], finale: [...d, ...[0, 1, 2, 3].flatMap((b) => akkord.slice(0, 3).map((m): Note => [b, m, b === 3 ? 1 : 0.9, b % 2 ? 0.25 : 0.4]))],
      runden: rhythmen.slice(0, 3).map((r, i) => ({ phrase: r.map(([b, l], k): Note => [b, SAITE, l, k ? 0.9 : 1]), falsch: falsch[i], roulette: i === 2, fehler: [r.length - 1, ...r.keys()].filter((k, j, l) => l.indexOf(k) === j).map((k) => [k, +(1200 * Math.log2(1 + (vor[i] * hz[i]) / 440)).toFixed(3), 0]) })) };
  }
  const phrase = (i: number): Note[] => rh[i].map(([b, d, st], k) => [b, g + melodien[i][1][k], d, st]);
  // zweite Stimme im Schluss: der nächste Dreiklangston mindestens eine Terz tiefer (die Blockflöte kommt nicht unter den Grundton)
  const tiefer = (x: number) => [-5, 0, dur ? 4 : 3, 7].filter((s) => s <= x - 3 && (s >= 0 || a.klang === "saxofon")).at(-1);
  const bass = a.klang === "saxofon" ? g - 12 : g, terz = dur ? 4 : 3;
  return { ...basis, tempo: w.eins([112, 116, 120, 124]),
    akkorde: [[bass, g, g + terz, g + 7, g + (dur ? 9 : 10)], [bass === g ? g : g - 7, g, g + (dur ? 5 : 3), g + (dur ? 9 : 8), g + 12]].map((x) => [...new Set(x)]),
    finale: [...phrase(0).map(([b, m, d, s]) => [b, m, d, 0.9 * s]), ...phrase(0).flatMap(([b, m, d, s]): Note[] => { const x = tiefer(m - g); return x === undefined ? [] : [[b, g + x, d, 0.6 * s]]; }), [0, bass, 1.6, 0.6], [2, bass, 1.7, 0.7]],
    runden: [0, 1, 2].map((i) => { const lang = rh[i].map(([, d], k) => [d, k]).sort((x, y) => y[0] - x[0]).slice(0, i ? 2 : 1).filter(([d]) => d >= 0.9); return { phrase: phrase(i), falsch: falsch[i], fehler: [[w.eins(lang)[1], vor[i] * cent[i], 0]], roulette: i === 2 }; }) };
}

/** Plan-Eintrag: der slot-te des Tages nach Uhrzeit, mit genauer Sendezeit */
function ausPlan(date: string, slot: number) {
  const cfg = JSON.parse(readFileSync("config/schedule.json", "utf8")) as { zeitzone: string; zeiten: string[] };
  const row = readFileSync("docs/IDEEN.md", "utf8").split(/\r?\n/).map((l) => l.split("|").slice(1, -1).map((c) => c.trim())).filter((c) => c.length === 4 && c[0] === date).sort((x, y) => x[1].localeCompare(y[1]))[slot - 1];
  if (!row) throw new Error(`Kein Plan-Eintrag Nr. ${slot} für den ${date} in docs/IDEEN.md.`);
  const [t, m] = date.split(".").map(Number), jetzt = new Date(), jahr = jetzt.getFullYear() + (m - 1 - jetzt.getMonth() < -6 ? 1 : 0), time = row[1] || cfg.zeiten[slot - 1], iso = `${jahr}-${String(m).padStart(2, "0")}-${String(t).padStart(2, "0")}T${time}:00`;
  const off = new Intl.DateTimeFormat("en", { timeZone: cfg.zeitzone, timeZoneName: "longOffset" }).formatToParts(new Date(`${iso}Z`)).find((p) => p.type === "timeZoneName")!.value.replace("GMT", "") || "+00:00";
  return { film: row[2], slot: { date, time, slot, publishAt: new Date(iso + off).toISOString() } };
}

if (process.argv[1]?.endsWith("folge.ts")) {
  const alt = arg("story") ? JSON.parse(readFileSync(arg("story")!, "utf8")) : undefined, plan = arg("date") ? ausPlan(arg("date")!, +(arg("slot") ?? 1)) : undefined, film = alt?.movie ?? plan?.film ?? arg("film");
  if (!film) throw new Error("--date und --slot, --film oder --story angeben");
  let a = alt?.aufgabe ?? aufgabe(film, arg("saat"));
  const dir = arg("run") ?? `runs/${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}`, nr = +(/\d+/.exec(film)?.[0] ?? 0), art = Object.values(ARTEN).find((x) => x.tier === a.tier)!;
  const python = existsSync(".venv-cb/Scripts/python.exe") ? ".venv-cb/Scripts/python.exe" : "python", remotion = (...x: string[]) => execFileSync(process.execPath, ["node_modules/@remotion/cli/remotion-cli.js", ...x], { stdio: "inherit" });
  mkdirSync(dir, { recursive: true });
  const datei = (n: string, o: unknown) => writeFileSync(`${dir}/${n}`, JSON.stringify(o, null, 1));
  datei("aufgabe.json", a);
  if (plan) datei("slot.json", plan.slot);
  if (arg("nur") === "aufgabe") process.exit(0);
  for (let v = 1; ; v++) {
    try { execFileSync(python, ["-I", "pipeline/klang.py", `${dir}/aufgabe.json`, `${dir}/ton.wav`], { stdio: "inherit" }); break; }
    catch (e) { if (alt || v === 3) throw e; a = aufgabe(film, `${arg("saat") ?? ""}+${v}`); datei("aufgabe.json", a); } // ein Ton gemessen unsauber: andere Melodie statt gar keine Folge
  }
  if (arg("nur") === "ton") process.exit(0);
  datei("props.json", { z: JSON.parse(readFileSync(`${dir}/ton.zeiten.json`, "utf8")), aufgabe: a });
  remotion("render", "video/index.ts", "Folge", `${dir}/bild.mp4`, `--props=${dir}/props.json`, "--muted", "--codec=h264", "--crf=18", `--concurrency=${process.env.CI ? "100%" : "50%"}`, "--log=error");
  remotion("ffmpeg", "-v", "error", "-y", "-i", `${dir}/bild.mp4`, "-i", `${dir}/ton.wav`, "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", `${dir}/final.mp4`);
  rmSync(`${dir}/bild.mp4`);
  // YouTube-Texte: verschlüsselt im Repo, offen nur in secrets/texte.json
  const T = lies("config/texte.json")[a.hz ? "Hz" : a.runden[0].fehler[0][2] ? "Takt" : "Ton"], fuell = (s: string) => s.replaceAll("{eins}", art.eins).replaceAll("{viele}", art.viele);
  const youtube = alt?.youtube ?? { title: fuell(T.titel[nr % T.titel.length]), description: fuell(T.text), tags: [...T.tags, art.eins, art.viele] };
  datei("story.json", { movie: film, year: alt?.year ?? new Date().getFullYear(), lang: "en", youtube, sources: [], aufgabe: a });
  datei("ranking.json", { youtube, sources: [] });
  console.log(`Fertig: ${film} → ${dir}/final.mp4`);
}
