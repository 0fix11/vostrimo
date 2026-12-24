// Ganzes Video: Runden mit Vorspielen, Raten und Auflösung, dann der Schluss. Alles läuft im Takt der Tondatei (pipeline/klang.py liefert die Zeiten in Schlägen).
// shortcut: Dach und Katzen sind fest eingebaut, für die nächste Tierart Bühne und Texte auslagern (Schritt 9).
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { Figur, Z, type Pose } from "./Band";
import { BESETZUNG } from "./besetzung";
import { Dachfenster, Dachhimmel, Dachkante, FONT, Nachbar, Pantoffel, Ziegel } from "./Szenen";

export type Zeiten = { dauer: number; tempo: number; schluss: number; finale: number[][]; /** jeder Schlag des Taktgebers */ klopf: number[]; runden: { start: number; raten: number; aufloesung: number; ende: number; spieler: number[][]; falsch: number; phrase: number[][]; fehler: number[][] }[] };
type Note = { t: number; d: number; midi: number; st: number };
const k01 = (x: number) => Math.min(1, Math.max(0, x)), weich = (x: number) => Easing.inOut(Easing.cubic)(k01(x)), raus = (x: number) => Easing.out(Easing.cubic)(k01(x)), feder = (x: number) => Easing.out(Easing.back(1.7))(k01(x));
const PLAETZE = [[330, 872, 1], [770, 872, 1], [205, 1445, 1.14], [655, 1445, 1.14]], SCHILD = [[330, 938], [770, 938], [205, 1516], [655, 1516]];

/** Wie stark eine Figur gerade spielt (0..1): schneller Anschlag, klingt etwas ab, weicher Schluss */
const huelle = (n: Note[], s: number) => n.reduce((m, { t, d, st }) => { const x = s - t; return x < -0.05 || x > d + 0.2 ? m : Math.max(m, st * k01((x + 0.05) / 0.07) * (x < d ? 1 - 0.35 * k01(x / d) : 0.65 * (1 - k01((x - d) / 0.18)))); }, 0);
const letzte = (n: Note[], s: number) => n.filter((x) => x.t - 0.12 <= s).at(-1);

/** Bewegung aus der Musik. Alle Figuren bekommen dieselbe, damit das Bild die Lösung nicht verrät. */
const pose = (i: number, n: Note[], s: number, tempo: number): Pose => {
  const b = (s * tempo) / 60, h = huelle(n, s), l = letzte(n, s), x = l ? s - l.t : 9, takt = (0.5 + 0.5 * Math.cos(2 * Math.PI * b)) ** 2;
  const kopf = (q: number) => -6 * huelle(n, q) + 2.4 * Math.sin((Math.PI * q * tempo) / 60 + 0.6);
  const nach = x - 0.05, blinz = ((s + 0.9 + i * 0.83) % (2.5 + i * 0.31)) / 0.15;
  return {
    stauch: 0.024 * takt * (1 - h) + (x < 0 ? 0.05 * Math.sin((-x / 0.12) * Math.PI) : -0.055 * Math.exp(-9 * x) * Math.cos(26 * x)),
    neig: (1.1 + 1.6 * h) * Math.sin(Math.PI * b), kopf: kopf(s), instrument: -(4 + Math.min(9, (l?.midi ?? 62) - 62) * 1.3) * h,
    schwanz: 7 * Math.sin((Math.PI * b) / 2 + i * 1.4), hutHoch: nach > 0 ? 13 * Math.exp(-8 * nach) * Math.abs(Math.sin(15 * nach)) : 0, hutDreh: 0.9 * (kopf(s - 0.1) - kopf(s)),
    puste: huelle(n, s - 0.03), lid: blinz < 1 ? 0.95 * Math.sin(Math.PI * blinz) : 0,
  };
};
const LACHT = (s: number, i: number): Pose => ({ lacht: true, lid: 1, ab: 1, stauch: 0.03 * Math.sin(2 * Math.PI * 4.4 * s + i), kopf: (i ? 5 : -5) + 2.5 * Math.sin(2 * Math.PI * 2.2 * s + i), neig: 2 * Math.sin(2 * Math.PI * 1.1 * s + i), schwanz: 9 * Math.sin(5 * s + i), hutHoch: 4 * Math.abs(Math.sin(2 * Math.PI * 2.2 * s + i)), puste: 0.4 });

/** Noten, die aus dem Trichter steigen (Trichter in der Figur bei 262,236) */
const Noten: React.FC<{ n: Note[]; s: number }> = ({ n, s }) => <>{n.map((q, i) => { const u = (s - q.t - 0.02) / 1.05; if (u <= 0 || u >= 1) return null; const gr = 0.55 + 0.6 * feder(u * 4);
  return <g key={i} transform={`translate(${268 + 46 * u + 13 * Math.sin(u * 7 + i * 2)} ${228 - 165 * raus(u)}) rotate(${10 * Math.sin(u * 6 + i)}) scale(${gr})`} opacity={k01((1 - u) / 0.4)} fill="#ffe08a" stroke="#3b2f5e" strokeWidth={6} strokeLinejoin="round" paintOrder="stroke"><ellipse cx={-7} cy={14} rx={11} ry={8.5} transform="rotate(-18 -7 14)" /><path d={i % 2 ? "M1 14 V-24 q20 4 17 24 q-4 -11 -12 -11 V14Z" : "M1 14 V-24 h5 V14Z"} /></g>; })}</>;
const Schall: React.FC<{ h: number; s: number }> = ({ h, s }) => <g transform="translate(305 208) rotate(-52)" fill="none" stroke="#fff1c9" strokeWidth={8} strokeLinecap="round" opacity={k01(h * 1.6)}>{[22, 44, 66].map((r0, i) => { const r = r0 + 5 * Math.sin(s * 22 - i * 1.3); return <path key={i} d={`M${r * 0.72} ${-r * 0.72} A${r} ${r} 0 0 1 ${r * 0.72} ${r * 0.72}`} opacity={1 - i * 0.28} />; })}</g>;
const Platz: React.FC<{ i: number; x: number; y: number; g: number; p: Pose; n?: Note[]; s: number; a?: number; schein?: number; /** ohne Schallbögen */ still?: boolean }> = ({ i, x, y, g, p, n = [], s, a = 1, schein = 0, still }) => <g>{schein > 0 && <ellipse cx={x} cy={y - 190 * g} rx={290 * g} ry={290 * g} fill="url(#schein)" opacity={schein} />}<g transform={`translate(${x - 150 * g} ${y - 370 * g}) scale(${g})`}><Figur tier="katze" m={BESETZUNG.katze[i]} aktiv={a} p={p} />{!still && <Schall h={huelle(n, s)} s={s} />}<Noten n={n} s={s} /></g></g>;

const Schild: React.FC<{ i: number; a: number; hopp?: number }> = ({ i, a, hopp = 0 }) => <g transform={`translate(${SCHILD[i][0]} ${SCHILD[i][1] - 16 * hopp}) scale(${1 + 0.12 * a})`}><circle cy={5} r={39} fill="#1a1428" opacity={0.3} /><circle r={38} fill="#f6efdf" /><circle r={38} fill="#ffd267" opacity={a} /><text y={17} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#2a2645">{"ABCD"[i]}</text></g>;
const Titel: React.FC<{ klein: string; gross: string; seit: number }> = ({ klein, gross, seit }) => { const g = 0.92 + 0.08 * feder(seit / 0.28); return <g transform={`translate(540 300) scale(${g}) translate(-540 -300)`} textAnchor="middle" fontFamily={FONT} fontWeight={900}>{[[0, 5], [1, 0]].map(([v, y]) => <g key={v} opacity={v ? 1 : 0.35}><text x={540} y={244 + y} fontSize={60} fill={v ? "#f4ead8" : "#1a1428"}>{klein}</text><text x={540} y={361 + y} fontSize={118} fill={v ? "#ffd267" : "#1a1428"}>{gross}</text></g>)}</g>; };

/** Nahaufnahme: der Draht ist der richtige Ton, der Vogel zeigt, wo die Katze wirklich ist. Der Abstand ist echt: 3,3 Pixel pro Cent */
const drahtY = (x: number) => { const t = (x + 20) / 1005; return (1 - t) ** 2 * 770 + 2 * t * (1 - t) * 935 + t * t * 850; }, WO = 800;
const Vogel: React.FC<{ s: number; tief: number }> = ({ s, tief }) => { const weg = Math.abs(tief) > 4, y = drahtY(WO) + tief, fl = weg ? Math.sin(s * 34) : -0.85;
  return <g transform={`translate(${WO} ${y})`}><g transform={`rotate(${weg ? -8 : 0}) scale(1.35)`}><path d="M-8 -6 v10 M8 -6 v10" stroke="#d98a3a" strokeWidth={5} strokeLinecap="round" /><Z f="#7f8cc4" s="#5f6ba3" dx={-4} dy={-5}><path d="M-88 -26 L-46 -44 C-34 -82 22 -96 46 -62 C58 -44 50 -4 6 -4 C-24 -4 -40 -14 -48 -26Z" /></Z><path d="M50 -62 l28 8 -26 12Z" fill="#e39a45" /><circle cx={30} cy={-60} r={6.5} fill="#1a1428" /><circle cx={32} cy={-62} r={2.2} fill="#fff" /><ellipse cx={20} cy={-44} rx={9} ry={5.5} fill="#ef9a86" opacity={0.7} /><g transform={`translate(-10 -46) scale(1 ${fl})`}><Z f="#98a4d6" s="#6d79b3" dx={-3} dy={-4}><path d="M-22 0 C-30 -44 -8 -62 6 -58 C16 -40 20 -14 14 0Z" /></Z></g></g></g>; };
const DACH: [string, string, string, string] = ["#444a72", "#3d4269", "#373b60", "#565c87"];
const Dachstueck: React.FC<{ y: number; h?: number; nacht: number }> = ({ y, h = 420, nacht }) => <g style={nacht ? { filter: `brightness(${1 - 0.3 * nacht})` } : undefined} transform={`translate(-60 ${y}) scale(1.5)`}><Ziegel n={3} x={-40} y={0} w={880} h={h} f={DACH} /></g>;
const Nah: React.FC<{ i: number; s: number; b: number; n: Note[]; tempo: number; cent: number; weg: number; gag: Pose; gut: boolean; z: number; nacht: number }> = ({ i, s, b, n, tempo, cent, weg, gag, gut, z, nacht }) => { const p = pose(i, n, s, tempo), y = drahtY(WO), tief = -3.3 * cent * weg, hoch = cent > 0, text = (Math.abs(cent) < 30 ? "a hair " : "too ") + (hoch ? "high" : "low"), breit = 70 + 29 * text.length;
  return <g transform={`translate(350 1000) scale(${z}) translate(-350 -1000)`}><g transform="translate(-691 -286) scale(1.9)"><Dachhimmel b={b} nacht={nacht} /></g>
    <path d="M985 1520 V800 M935 850 H1035 M950 890 H1020" stroke="#23264a" strokeWidth={17} strokeLinecap="round" /><path d="M-20 770 Q480 935 985 850 T1120 860" fill="none" stroke="#23264a" strokeWidth={8} />
    {(hoch ? tief < -30 : tief > 140) && <path d={hoch ? `M${WO} ${y - 8} V${y + tief + 16}` : `M${WO} ${y + 6} V${y + tief - 122}`} stroke="#ffd267" strokeWidth={7} strokeDasharray="4 17" strokeLinecap="round" />}
    <Dachstueck y={1500} nacht={nacht} /><Platz i={i} x={350} y={1500} g={2.05} p={{ ...p, ...gag, hutHoch: (p.hutHoch ?? 0) + (gag.hutHoch ?? 0), hutDreh: (p.hutDreh ?? 0) + (gag.hutDreh ?? 0) }} n={n} s={s} schein={0.55} still />
    <Vogel s={s} tief={tief} />
    {!gut && weg > 0.3 && <g transform={`translate(${1000 - breit / 2} ${y + tief + (hoch ? -182 : 62)}) scale(${0.9 + 0.1 * feder((weg - 0.3) / 0.5)})`}><rect x={-breit / 2} y={-46} width={breit} height={88} rx={44} fill="#2a2645" /><text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#ffd267">{text}</text></g>}</g>; };
/** Was der Hut beim falschen Ton macht. x = Schläge seit der Auflösung */
const hutGag = (i: number, x: number): Pose => { const hut = BESETZUNG.katze[i].hut, w = x < 3 ? feder((x - 0.8) / 0.7) : 1 - feder((x - 3.05) / 0.8), u = k01((x - 0.6) / 0.95), v = k01((x - 3) / 0.7);
  if (hut === "blumentopf") return { welk: w };
  if (hut === "schlafmuetze") return { hutHoch: -76 * w, hutDreh: -7 * w };
  if (hut === "zylinder") return x < 3 ? { hutHoch: 460 * u * (1 - u), hutDreh: 378 * u } : { hutHoch: 26 * Math.sin(Math.PI * v), hutDreh: 18 * (1 - feder(v)) };
  return { hutHoch: 200 * u * (1 - u) }; };

const TEASER = [["", ""], ["Round 2", "Harder."], ["Round 3", "Hardest."]], KOPF = ["", "Round 2", "Final round"], GUT = ["One more time.", "Second try.", "Now listen."], DUNKEL = [0, 0.6, 1], WUT = [0.1, 0.55, 1], NB = [361, 970, 0.83], RING = [0, 3, 1, 2];
export const Folge: React.FC<{ z: Zeiten; titel: string[] }> = ({ z, titel: [klein, gross] }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), s = f / fps, tempo = z.tempo, sek = (b: number) => (b * 60) / tempo, b = s / sek(1);
  const note = (x: number, d: number, midi = 69, st = 1): Note => ({ t: sek(x), d: sek(d), midi, st }), pop = (ab: number) => s - sek(ab);
  const nr = z.runden.findIndex((r) => b < r.ende), r = z.runden[nr], letzteRunde = nr === z.runden.length - 1;
  let bild: React.ReactNode, titel: React.ReactNode;
  const fenster = (p: Partial<React.ComponentProps<typeof Nachbar>>) => <><g transform="translate(790 1620)"><Dachfenster aus={nr !== 0} /></g><g transform={`translate(${NB[0]} ${NB[1]}) scale(${NB[2]})`}><Nachbar b={b} klopf={z.klopf} {...p} /></g></>;
  if (!r) { // Schluss: alle zusammen richtig, dann kommt der Pantoffel
    const x = b - z.schluss, stimmen: number[][][] = []; z.finale.forEach((q, i) => (i && q[0] >= z.finale[i - 1][0] ? stimmen.at(-1)!.push(q) : stimmen.push([q])));
    const flug = (x - 4.3) / 0.7, da = flug >= 1, seit = pop(z.schluss + 5), [, , g] = PLAETZE[3], zoom = 1.1 - 0.1 * raus(x) + 0.05 * weich((x - 3.9) / 1.1);
    const liegt = <g transform={`translate(146 ${24 - 16 * Math.exp(-7 * seit) * Math.abs(Math.sin(16 * seit))}) rotate(${-17 + 16 * Math.exp(-6 * seit) * Math.cos(20 * seit)})`}><Pantoffel /></g>;
    bild = <g transform={`translate(655 1150) scale(${zoom}) translate(-655 -1150)`}><Dachhimmel b={b} nacht={1} /><Dachkante b={b} nacht={1} />{fenster({ wut: 1, wurf: z.schluss + 4.3, aus: x >= 7.2 })}
      {PLAETZE.map(([px, py, pg], i) => { const n = stimmen[i % stimmen.length].map(([y, m, d, st]) => note(z.schluss + 0.5 + y, d, m, st)), lach = x > (i === 3 ? 6.1 : 5.35 + i * 0.12), p = lach ? LACHT(s, i) : pose(i, n, s, tempo);
        return <Platz key={i} i={i} x={px} y={py} g={pg} s={s} n={n} schein={0.5 * k01(huelle(n, s) * 2)} p={i === 3 && da ? { ...p, stauch: (p.stauch ?? 0) + 0.13 * Math.exp(-7 * seit) * Math.cos(20 * seit), hutHoch: 0, lid: lach || seit < 0.27 ? 1 : 0, auf: liegt } : p} />; })}
      {SCHILD.map((_, i) => <Schild key={i} i={i} a={0} />)}{flug > 0 && !da && <g transform={`translate(${NB[0] + 172 * NB[2] + (651 - NB[0] - 172 * NB[2]) * flug} ${NB[1] + 40 * NB[2] + (1445 - 346 * g - NB[1] - 40 * NB[2]) * flug - 1250 * flug * (1 - flug)}) rotate(${-733 * (1 - flug) - 17}) scale(${0.7 + (g - 0.7) * flug})`}><Pantoffel /></g>}</g>;
    titel = x < 5.4 ? <Titel klein="All together now." gross="In tune!" seit={pop(z.schluss)} /> : <Titel klein="How many did you get?" gross="? out of 3" seit={pop(z.schluss + 5.4)} />;
  } else if (b < r.aufloesung) { // Totale: Ankündigung, spielen, raten
    const vor = nr ? z.runden[nr - 1].ende : -9, raten = b >= r.raten, nacht = nr ? DUNKEL[nr - 1] + (DUNKEL[nr] - DUNKEL[nr - 1]) * weich((b - vor - 0.1) / 1.4) : 0;
    const an = r.spieler.map(([t0], i) => k01((s - t0 + 0.12) / 0.16) * (1 - k01((s - (r.spieler[i + 1]?.[0] ?? sek(r.raten)) + 0.12) / 0.16)));
    const noten = r.spieler.map(([t0]) => [...(nr ? [note(vor + 0.5, 1.5)] : []), ...r.phrase.map(([x, midi, d, st]) => ({ t: t0 + sek(x), d: sek(d), midi, st }))]);
    // Kamera rückt sanft zu dem, der spielt
    const [ox, oy] = r.spieler.reduce(([x, y], [t0], i) => { const g = weich((s - t0 + 0.3) / 0.6); return [x + (PLAETZE[i][0] - x) * g, y + (PLAETZE[i][1] - 190 - y) * g]; }, [540, 900]);
    const zoom = 1 + (nr ? 0.1 * (1 - raus(b - vor)) : 0) + 0.05 * weich(b - r.start + 0.4) * (1 - weich((b - r.raten + 0.4) / 0.9)) + 0.03 * weich((b - r.raten - 0.5) / 3.5);
    const x = b - r.raten, zahl = x >= 1 && x < 4 ? 4 - Math.floor(x) : 0, licht = x >= 4 ? RING[Math.floor((x - 4) * 2) % 4] : -1; // letzte Runde: das Licht springt noch reihum
    bild = <g transform={`translate(${ox} ${oy}) scale(${zoom}) translate(${-ox} ${-oy})`}><Dachhimmel b={b} nacht={nacht} uhr={raten ? 0.94 * weich((x - 0.6) / 3.3) : undefined} />
      {zahl > 0 && <g transform={`translate(550 700) scale(${1.1 - 0.1 * raus((x % 1) / 0.35)})`} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={190}><text fill="#ffd267" stroke="#2a2645" strokeWidth={22} strokeLinejoin="round" paintOrder="stroke">{zahl}</text></g>}
      <Dachkante b={b} nacht={nacht} />{fenster({ wut: WUT[nr] })}{PLAETZE.map(([px, py, g], i) => <Platz key={i} i={i} x={px} y={py} g={g} s={s} a={raten && licht < 0 ? 1 : Math.max(an[i], Number(licht === i), 1 - k01((b - r.start + 0.4) / 0.4))} schein={licht === i ? 1 : an[i]} n={noten[i]} p={pose(i, noten[i], s, tempo)} />)}
      {SCHILD.map((_, i) => { const u = (x - i * 0.22) / 0.6; return <Schild key={i} i={i} a={licht === i ? 1 : an[i]} hopp={u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0} />; })}</g>;
    titel = raten ? <Titel klein="Who was it?" gross="A, B, C or D?" seit={pop(r.raten)} /> : nr && b < r.start - 0.3 ? <Titel klein={TEASER[nr][0]} gross={TEASER[nr][1]} seit={pop(vor)} /> : <Titel klein={KOPF[nr] || klein} gross={gross} seit={nr ? pop(r.start - 0.3) : 1} />;
  } else { const x = b - r.aufloesung, nacht = DUNKEL[nr], [[wo, cent]] = r.fehler, midi = r.phrase[wo][1], gut = x >= 3;
    titel = gut ? <Titel klein={GUT[nr]} gross="In tune." seit={pop(r.aufloesung + 3)} /> : <Titel klein="It's" gross={"ABCD"[r.falsch] + "!"} seit={pop(r.aufloesung)} />;
    if (x >= (letzteRunde ? 1.9 : 1.6) && !gut) { const ran = 1.02 + 0.03 * k01((x - 1.6) / 1.4), paar = r.falsch < 2 ? [2, 3] : [0, 1]; // Zwischenschnitt, der schiefe Ton klingt weiter
      bild = letzteRunde ? <g transform={`translate(540 1060) scale(${ran}) translate(-540 -1060)`}><Dachstueck y={-60} h={1400} nacht={nacht} /><circle cx={540} cy={1060} r={620} fill="url(#schein)" opacity={0.5} /><g transform="translate(540 1080) scale(3.3) translate(-95 -98)"><Nachbar b={b} klopf={z.klopf} wut={1} /></g></g>
        : <g transform={`translate(540 1000) scale(${ran}) translate(-540 -1000)`}><g transform="translate(-455 -330) scale(1.78)"><Dachhimmel b={b} nacht={nacht} /></g><Dachstueck y={1430} nacht={nacht} />{paar.map((i, k) => <Platz key={i} i={i} x={[290, 800][k]} y={1430} g={1.72} s={s} p={LACHT(s, k)} />)}</g>;
    } else bild = <Nah i={r.falsch} s={s} b={b} tempo={tempo} nacht={nacht} cent={cent} gut={gut} gag={hutGag(r.falsch, x)} n={[gut ? note(r.aufloesung + 3, 2, midi) : note(r.aufloesung + 0.5, 1.9, midi)]} weg={gut ? 1 - feder((x - 3) / 0.6) : raus((x - 0.45) / 0.5)} z={gut ? 1.04 + 0.03 * k01((x - 3) / 2.5) : 1.1 - 0.08 * raus(x / 0.6)} />; }
  return <AbsoluteFill style={{ background: "#1c1f42" }}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><defs><radialGradient id="schein"><stop offset="0" stopColor="#ffe7a8" stopOpacity="0.75" /><stop offset="1" stopColor="#ffe7a8" stopOpacity="0" /></radialGradient></defs>{bild}{titel}</svg></AbsoluteFill>;
};
