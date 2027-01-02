// Ganzes Video: Runden mit Vorspielen, Raten und Auflösung, dann der Schluss. Alles läuft im Takt der Tondatei (pipeline/klang.py liefert die Zeiten in Schlägen).
// Tierart, Hüte und Titel stehen in der Aufgabe (pipeline/folge.ts), Ort und Taktgeber in Buehnen.tsx. Zwei Arten: Ton (einer spielt schief) und Takt (einer ist neben dem Schlag).
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { BAU, Figur, HUTHOEHE, type Hut, type Musiker, type Pose, type Tier } from "./Band";
import { mitHut } from "./besetzung";
import { BUEHNEN, type Buehne } from "./Buehnen";
import { FONT, heben } from "./Szenen";

export type Zeiten = { dauer: number; tempo: number; schluss: number; finale: number[][]; /** jeder Schlag des Taktgebers */ klopf: number[]; runden: { start: number; raten: number; aufloesung: number; /** Schläge von der Auflösung bis zur richtigen Fassung */ richtig: number; ende: number; spieler: number[][]; falsch: number; phrase: number[][]; fehler: number[][] }[] };
export type Aufgabe = { titel: string[]; tier: Tier; huete: Hut[]; /** ganzes Instrument verstimmt: Auflösung mit Stimmgerät in Hertz */ hz?: boolean };
type Note = { t: number; d: number; midi: number; st: number };
const k01 = (x: number) => Math.min(1, Math.max(0, x)), weich = (x: number) => Easing.inOut(Easing.cubic)(k01(x)), raus = (x: number) => Easing.out(Easing.cubic)(k01(x)), feder = (x: number) => Easing.out(Easing.back(1.7))(k01(x));
const Truppe = React.createContext<{ tier: Tier; m: Musiker[]; B: Buehne; hz?: boolean }>(null!), truppe = () => React.useContext(Truppe);

/** Wie stark eine Figur gerade spielt (0..1): schneller Anschlag, klingt etwas ab, weicher Schluss */
const huelle = (n: Note[], s: number) => n.reduce((m, { t, d, st }) => { const x = s - t; return x < -0.05 || x > d + 0.2 ? m : Math.max(m, st * k01((x + 0.05) / 0.07) * (x < d ? 1 - 0.35 * k01(x / d) : 0.65 * (1 - k01((x - d) / 0.18)))); }, 0);
const letzte = (n: Note[], s: number) => n.filter((x) => x.t - 0.12 <= s).at(-1);

/** Trommelstock k (0 links, 1 rechts): die Schläge wechseln sich ab */
const stock = (k: number, n: Note[], s: number, tempo: number) => { const an = n.filter((_, j) => j % 2 === k), v = an.filter((x) => x.t <= s + 0.01).at(-1), w = an.find((x) => x.t > s + 0.01), c = tempo / 60; return heben((s - (v?.t ?? -9)) * c, ((w?.t ?? 999) - s) * c).hoch; };
/** Bewegung aus der Musik. Alle Figuren bekommen dieselbe, damit das Bild die Lösung nicht verrät. */
const pose = (i: number, n: Note[], s: number, tempo: number, tief: number): Pose => {
  const b = (s * tempo) / 60, h = huelle(n, s), l = letzte(n, s), x = l ? s - l.t : 9, takt = (0.5 + 0.5 * Math.cos(2 * Math.PI * b)) ** 2;
  const kopf = (q: number) => -6 * huelle(n, q) + 2.4 * Math.sin((Math.PI * q * tempo) / 60 + 0.6);
  const nach = x - 0.05, blinz = ((s + 0.9 + i * 0.83) % (2.5 + i * 0.31)) / 0.15;
  return {
    stauch: 0.024 * takt * (1 - h) + (x < 0 ? 0.05 * Math.sin((-x / 0.12) * Math.PI) : -0.055 * Math.exp(-9 * x) * Math.cos(26 * x)),
    neig: (1.1 + 1.6 * h) * Math.sin(Math.PI * b), kopf: kopf(s), instrument: -(4 + Math.min(9, (l?.midi ?? tief) - tief) * 1.3) * h,
    schwanz: 7 * Math.sin((Math.PI * b) / 2 + i * 1.4), hutHoch: nach > 0 ? 13 * Math.exp(-8 * nach) * Math.abs(Math.sin(15 * nach)) : 0, hutDreh: 0.9 * (kopf(s - 0.1) - kopf(s)),
    puste: huelle(n, s - 0.03), arme: [stock(0, n, s, tempo), stock(1, n, s, tempo)], lid: blinz < 1 ? 0.95 * Math.sin(Math.PI * blinz) : 0,
  };
};
const LACHT = (s: number, i: number): Pose => ({ lacht: true, lid: 1, ab: 1, stauch: 0.03 * Math.sin(2 * Math.PI * 4.4 * s + i), kopf: (i ? 5 : -5) + 2.5 * Math.sin(2 * Math.PI * 2.2 * s + i), neig: 2 * Math.sin(2 * Math.PI * 1.1 * s + i), schwanz: 9 * Math.sin(5 * s + i), hutHoch: 4 * Math.abs(Math.sin(2 * Math.PI * 2.2 * s + i)), puste: 0.4 });

/** Noten, die aus dem Instrument steigen (Trommeln haben keine) */
const Noten: React.FC<{ n: Note[]; s: number }> = ({ n, s }) => { const [nx, ny] = truppe().B.noten ?? []; return nx === undefined ? null : <>{n.map((q, i) => { const u = (s - q.t - 0.02) / 1.05; if (u <= 0 || u >= 1) return null; const gr = 0.55 + 0.6 * feder(u * 4);
  return <g key={i} transform={`translate(${nx + 46 * u + 13 * Math.sin(u * 7 + i * 2)} ${ny - 165 * raus(u)}) rotate(${10 * Math.sin(u * 6 + i)}) scale(${gr})`} opacity={k01((1 - u) / 0.4)} fill="#ffe08a" stroke="#3b2f5e" strokeWidth={6} strokeLinejoin="round" paintOrder="stroke"><ellipse cx={-7} cy={14} rx={11} ry={8.5} transform="rotate(-18 -7 14)" /><path d={i % 2 ? "M1 14 V-24 q20 4 17 24 q-4 -11 -12 -11 V14Z" : "M1 14 V-24 h5 V14Z"} /></g>; })}</>; };
const Schall: React.FC<{ h: number; s: number }> = ({ h, s }) => <>{truppe().B.schall.map(([x, y, d]) => <g key={x} transform={`translate(${x} ${y}) rotate(${d})`} fill="none" stroke="#fff1c9" strokeWidth={8} strokeLinecap="round" opacity={k01(h * 1.6)}>{[22, 44, 66].map((r0, i) => { const r = r0 + 5 * Math.sin(s * 22 - i * 1.3); return <path key={i} d={`M${r * 0.72} ${-r * 0.72} A${r} ${r} 0 0 1 ${r * 0.72} ${r * 0.72}`} opacity={1 - i * 0.28} />; })}</g>)}</>;
const Platz: React.FC<{ i: number; x: number; y: number; g: number; p: Pose; n?: Note[]; s: number; a?: number; schein?: number; /** ohne Schallbögen */ still?: boolean }> = ({ i, x, y, g, p, n = [], s, a = 1, schein = 0, still }) => { const { tier, m } = truppe(); return <g>{schein > 0 && <ellipse cx={x} cy={y - 190 * g} rx={290 * g} ry={290 * g} fill="url(#schein)" opacity={schein} />}<g transform={`translate(${x - 150 * g} ${y - 370 * g}) scale(${g})`}><Figur tier={tier} m={m[i]} aktiv={a} p={p} />{!still && <Schall h={huelle(n, s)} s={s} />}<Noten n={n} s={s} /></g></g>; };

const Schild: React.FC<{ i: number; a: number; hopp?: number }> = ({ i, a, hopp = 0 }) => <g transform={`translate(${truppe().B.schild[i][0]} ${truppe().B.schild[i][1] - 16 * hopp}) scale(${1 + 0.12 * a})`}><circle cy={5} r={39} fill="#1a1428" opacity={0.3} /><circle r={38} fill="#f6efdf" /><circle r={38} fill="#ffd267" opacity={a} /><text y={17} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#2a2645">{"ABCD"[i]}</text></g>;
const Titel: React.FC<{ klein: string; gross: string; seit: number }> = ({ klein, gross, seit }) => { const g = 0.92 + 0.08 * feder(seit / 0.28); return <g transform={`translate(540 300) scale(${g}) translate(-540 -300)`} textAnchor="middle" fontFamily={FONT} fontWeight={900}>{[[0, 5], [1, 0]].map(([v, y]) => <g key={v} opacity={v ? 1 : 0.35}><text x={540} y={244 + y} fontSize={60} fill={v ? "#f4ead8" : "#1a1428"}>{klein}</text><text x={540} y={361 + y} fontSize={118} fill={v ? "#ffd267" : "#1a1428"}>{gross}</text></g>)}</g>; };

const Zettel: React.FC<{ text: string; x: number; y: number; seit: number }> = ({ text, x, y, seit }) => { const breit = 70 + 29 * text.length; return <g transform={`translate(${Math.min(x, 1000 - breit / 2)} ${y}) scale(${0.9 + 0.1 * feder(seit)})`}><rect x={-breit / 2} y={-46} width={breit} height={88} rx={44} fill="#2a2645" /><text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#ffd267">{text}</text></g>; };
/** Anzeige beim Ton: die Leine ist der richtige Ton, der Zeiger (Vogel, Libelle) der gespielte. Der Abstand ist echt: 3,3 Pixel pro Cent */
const drahtY = (x: number) => { const t = (x + 20) / 1005; return (1 - t) ** 2 * 770 + 2 * t * (1 - t) * 935 + t * t * 850; }, WO = 800;
const Tonhoehe: React.FC<{ s: number; cent: number; weg: number; gut: boolean }> = ({ s, cent, weg, gut }) => { const { Leine, Zeiger } = truppe().B, y = drahtY(WO), tief = -3.3 * cent * weg, hoch = cent > 0; if (!Leine || !Zeiger) throw new Error("Bühne ohne Anzeige für den Ton");
  return <>{(hoch ? tief < -30 : tief > 140) && <path d={hoch ? `M${WO} ${y - 8} V${y + tief + 16}` : `M${WO} ${y + 6} V${y + tief - 122}`} stroke="#ffd267" strokeWidth={7} strokeDasharray="4 17" strokeLinecap="round" />}
    <g transform={`translate(${WO} ${y + tief})`}><Zeiger s={s} weg={Math.abs(tief) > 4} /></g>{!gut && weg > 0.3 && <Zettel text={(Math.abs(cent) < 30 ? "a hair " : "too ") + (hoch ? "high" : "low")} x={1000} y={y + tief + (hoch ? -182 : 62)} seit={(weg - 0.3) / 0.5} />}</>; };
/** Anzeige bei Hz: Stimmgerät, 440 Hz in der Mitte, 6,4 Grad pro Hertz. Die Zahl wird aus dem wirklich gespielten Fehler gerechnet */
const Stimmgeraet: React.FC<{ s: number; cent: number; weg: number; gut: boolean }> = ({ s, cent, weg, gut }) => { const hz = Math.round(440 * (2 ** (cent / 1200) - 1)), w = 6.4 * hz * weg + 0.5 * Math.sin(s * 23), sitzt = gut && weg < 0.15, arc = (r: number, a: number, e: number) => `M${r * Math.sin(a)} ${-r * Math.cos(a)} A${r} ${r} 0 0 1 ${r * Math.sin(e)} ${-r * Math.cos(e)}`, g = Math.PI / 180;
  return <><g transform="translate(762 690)"><path d="M-262 0 A262 262 0 0 1 262 0 V34 Q262 58 238 58 H-238 Q-262 58 -262 34Z" fill="#2a2645" /><path d="M-236 6 A236 236 0 0 1 236 6Z" fill="#f6efdf" /><path d={arc(196, -70 * g, 70 * g)} fill="none" stroke="#d9cdb4" strokeWidth={26} /><path d={arc(196, -5 * g, 5 * g)} fill="none" stroke={sitzt ? "#ffc23d" : "#7d9a55"} strokeWidth={sitzt ? 40 : 30} />
    {[-10, -8, -6, -4, -2, 2, 4, 6, 8, 10].map((h) => <path key={h} d={`M0 ${h % 4 ? -186 : -180} V-208`} stroke="#2a2645" strokeWidth={h % 4 ? 5 : 8} strokeLinecap="round" transform={`rotate(${6.4 * h})`} />)}<g transform={`rotate(${w})`}><path d="M-8 0 L-3 -206 H3 L8 0Z" fill="#d9573a" /></g>
    <text y={-84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#2a2645" stroke="#f6efdf" strokeWidth={14} strokeLinejoin="round" paintOrder="stroke">440</text><circle r={25} fill="#2a2645" /><circle r={10} fill="#f6efdf" /></g>{(gut ? sitzt : weg > 0.3) && <Zettel text={gut ? "440 Hz" : `${Math.abs(hz)} Hz too ${hz > 0 ? "high" : "low"}`} x={762} y={806} seit={gut ? 1 : (weg - 0.3) / 0.5} />}</>; };
/** Anzeige beim Takt: Wimpel = der Schlag, Punkt = wo wirklich getrommelt wird. x = Schläge seit der Auflösung, off = Fehler in Schlägen. Auch dieser Abstand ist echt */
const seilY = (x: number) => 455 + 60 * (1 - ((x - 540) / 560) ** 2), HALB = 200;
const Takttafel: React.FC<{ x: number; R: number; off: number; ms: number }> = ({ x, R, off, ms }) => { const gut = x >= R, ab = x - (gut ? R : 0.5), da = ab - 1 - off;
  return <><path d={`M-20 ${seilY(-20)} Q540 ${2 * seilY(540) - seilY(-20)} 1100 ${seilY(1100)}`} fill="none" stroke="#2a2645" strokeWidth={9} />{[0, 1, 2, 3].map((k) => { const wx = 240 + HALB * k, y = seilY(wx), v = ab - k / 2, daneben = !gut && k === 2, seit = daneben ? da : v, px = wx + (daneben ? 2 * HALB * off : 0), jetzt = v >= 0 ? Math.exp(-5 * v) : 0;
    return <g key={k}><g transform={`translate(${wx} ${y}) rotate(${9 * jetzt * Math.sin(16 * v)}) scale(${1 + 0.12 * jetzt})`}><path d="M-36 0 H36 L0 82Z" fill={jetzt > 0.3 ? "#ffd267" : k % 2 ? "#f4ead8" : "#e08a5f"} /><path d="M-36 0 H36 L31 11 H-31Z" fill="#2a2645" opacity={0.25} /></g>
      {daneben && seit > 0 && <path d={`M${wx} ${y + 96} V${y + 122} H${px - Math.sign(off) * 30}`} fill="none" stroke="#ffd267" strokeWidth={7} strokeDasharray="3 14" strokeLinecap="round" />}{seit >= 0 && <circle cx={px} cy={y + 122} r={21 * feder(seit / 0.25)} fill={daneben ? "#ffd267" : "#f4ead8"} stroke="#2a2645" strokeWidth={7} />}</g>; })}
    {!gut && da > 0.1 && <Zettel text={(Math.abs(ms) < 60 ? "a hair " : "too ") + (ms > 0 ? "late" : "early")} x={840} y={748} seit={(da - 0.1) / 0.3} />}</>; };
const Nah: React.FC<{ i: number; s: number; b: number; x: number; R: number; n: Note[]; tempo: number; fehler: number[]; klopf: number[]; wut: number; gag: Pose; gut: boolean; z: number; nacht: number }> = ({ i, s, b, x, R, n, tempo, fehler: [, cent, ms], klopf, wut, gag, gut, z, nacht }) => { const { B, hz } = truppe(), Anzeige = hz ? Stimmgeraet : Tonhoehe, p = pose(i, n, s, tempo, B.grundton), [tx, ty, tg] = B.taktNeben ?? [];
  return <g transform={`translate(350 1000) scale(${z}) translate(-350 -1000)`}><g transform="translate(-691 -286) scale(1.9)"><B.Himmel b={b} nacht={nacht} /></g>{ms ? tg && <g transform={`translate(${tx} ${ty}) scale(${tg})`}><B.Takt b={b} klopf={klopf} wut={wut} /></g> : !hz && B.Leine && <B.Leine />}
    <B.Boden y={1500} nacht={nacht} /><Platz i={i} x={350} y={1500} g={2.05} p={{ ...p, ...gag, hutHoch: (p.hutHoch ?? 0) + (gag.hutHoch ?? 0), hutDreh: (p.hutDreh ?? 0) + (gag.hutDreh ?? 0) }} n={n} s={s} schein={0.55} still />
    {ms ? <Takttafel x={x} R={R} off={(ms / 60000) * tempo} ms={ms} /> : <Anzeige s={s} cent={cent} gut={gut} weg={gut ? 1 - feder((x - R) / 0.6) : raus((x - 0.45) / 0.5)} />}</g>; };
/** Was der Hut beim Fehler macht. x = Schläge seit der Auflösung, R = ab da ist es richtig */
const FLIEGT: Hut[] = ["zylinder", "krone", "wikinger", "koch"], WELKT: Hut[] = ["blumentopf", "seerose"];
const hutGag = (hut: Hut, x: number, R: number, rutsch: number): Pose => { const w = x < R ? feder((x - 0.8) / 0.7) : 1 - feder((x - R - 0.05) / 0.8), u = k01((x - 0.6) / 0.95), v = k01((x - R) / 0.7);
  if (WELKT.includes(hut)) return { welk: w };
  if (FLIEGT.includes(hut)) return x < R ? { hutHoch: 460 * u * (1 - u), hutDreh: 378 * u } : { hutHoch: 26 * Math.sin(Math.PI * v), hutDreh: 18 * (1 - feder(v)) };
  return hut === "kopfhoerer" ? { hutHoch: 200 * u * (1 - u) } : { hutHoch: -rutsch * w, hutDreh: -7 * w }; };

const TEASER = [["", ""], ["Round 2", "Harder."], ["Round 3", "Hardest."]], KOPF = ["", "Round 2", "Final round"], GUT = ["One more time.", "Second try.", "Now listen."], DUNKEL = [0, 0.6, 1], WUT = [0.1, 0.55, 1], RING = [0, 3, 1, 2];
export const Folge: React.FC<{ z: Zeiten; aufgabe: Aufgabe }> = ({ z, aufgabe: { tier, huete, hz, titel: [klein, gross] } }) => {
  const B = BUEHNEN[tier], { plaetze: PLAETZE, schild: SCHILD, takt: NB, Himmel, Kante, Boden, Vorn, Takt, Ding, zahl: [ZX, ZY] = [550, 700] } = B, takt = z.runden[0].fehler[0][2] !== 0, RICHTIG = takt ? "On beat" : "In tune";
  const f = useCurrentFrame(), { fps } = useVideoConfig(), s = f / fps, tempo = z.tempo, sek = (b: number) => (b * 60) / tempo, b = s / sek(1);
  const note = (x: number, d: number, midi = 69, st = 1): Note => ({ t: sek(x), d: sek(d), midi, st }), pop = (ab: number) => s - sek(ab);
  const nr = z.runden.findIndex((r) => b < r.ende), r = z.runden[nr], letzteRunde = nr === z.runden.length - 1;
  let bild: React.ReactNode, titel: React.ReactNode;
  const wer = (p: Partial<React.ComponentProps<typeof Takt>>) => <g transform={`translate(${NB[0]} ${NB[1]}) scale(${NB[2]})`}><Takt b={b} klopf={z.klopf} {...p} /></g>;
  if (!r) { // Schluss: alle zusammen richtig, dann kommt der Pantoffel
    const x = b - z.schluss, stimmen: number[][][] = []; z.finale.forEach((q, i) => (i && q[0] >= z.finale[i - 1][0] ? stimmen.at(-1)!.push(q) : stimmen.push([q])));
    const flug = (x - 4.3) / 0.7, da = flug >= 1, seit = pop(z.schluss + 5), [ex, ey, g] = PLAETZE[3], [, hy, hs] = BAU[tier].hut, oben = hy - HUTHOEHE[huete[3]] * hs, vx = NB[0] + B.dingAb[0] * NB[2], vy = NB[1] + B.dingAb[1] * NB[2], zoom = 1.1 - 0.1 * raus(x) + 0.05 * weich((x - 3.9) / 1.1);
    const liegt = <g transform={`translate(146 ${oben - 16 * Math.exp(-7 * seit) * Math.abs(Math.sin(16 * seit))}) rotate(${B.schief + 16 * Math.exp(-6 * seit) * Math.cos(20 * seit)})`}><Ding b={b} klopf={z.klopf} fliegt={false} /></g>;
    bild = <g transform={`translate(655 1150) scale(${zoom}) translate(-655 -1150)`}><Himmel b={b} nacht={1} /><Kante b={b} nacht={1} spaet />{wer({ wut: 1, wurf: z.schluss + 4.3, aus: x - 7.2 })}
      {PLAETZE.map(([px, py, pg], i) => { const n = stimmen[i % stimmen.length].map(([y, m, d, st]) => note(z.schluss + 0.5 + y, d, m, st)), lach = x > (i === 3 ? 6.1 : 5.35 + i * 0.12), p = lach ? LACHT(s, i) : pose(i, n, s, tempo, B.grundton);
        return <Platz key={i} i={i} x={px} y={py} g={pg} s={s} n={n} schein={0.5 * k01(huelle(n, s) * 2)} p={i === 3 && da ? { ...p, stauch: (p.stauch ?? 0) + 0.13 * Math.exp(-7 * seit) * Math.cos(20 * seit), hutHoch: 0, welk: 1, lid: lach || seit < 0.27 ? 1 : 0, auf: liegt } : p} />; })}
      {SCHILD.map((_, i) => <Schild key={i} i={i} a={0} />)}{flug > 0 && !da && <g transform={`translate(${vx + (ex - 4 * g - vx) * flug} ${vy + (ey - (370 - oben) * g - vy) * flug - 1250 * flug * (1 - flug)}) rotate(${-B.dreh * (1 - flug) + B.schief}) scale(${0.7 + (g - 0.7) * flug})`}><Ding b={b} klopf={z.klopf} fliegt /></g>}{Vorn && <Vorn b={b} nacht={1} />}</g>;
    titel = x < 5.4 ? <Titel klein="All together now." gross={RICHTIG + "!"} seit={pop(z.schluss)} /> : <Titel klein="How many did you get?" gross="? out of 3" seit={pop(z.schluss + 5.4)} />;
  } else if (b < r.aufloesung) { // Totale: Ankündigung, spielen, raten
    const vor = nr ? z.runden[nr - 1].ende : -9, raten = b >= r.raten, nacht = nr ? DUNKEL[nr - 1] + (DUNKEL[nr] - DUNKEL[nr - 1]) * weich((b - vor - 0.1) / 1.4) : 0;
    const an = r.spieler.map(([t0], i) => k01((s - t0 + 0.12) / 0.16) * (1 - k01((s - (r.spieler[i + 1]?.[0] ?? sek(r.raten)) + 0.12) / 0.16)));
    const noten = r.spieler.map(([t0]) => [...(nr ? [note(vor + 0.5, 1.5)] : []), ...r.phrase.map(([x, midi, d, st]) => ({ t: t0 + sek(x), d: sek(d), midi, st }))]);
    // Kamera rückt sanft zu dem, der spielt
    const [ox, oy] = r.spieler.reduce(([x, y], [t0], i) => { const g = weich((s - t0 + 0.3) / 0.6); return [x + (PLAETZE[i][0] - x) * g, y + (PLAETZE[i][1] - 190 - y) * g]; }, [540, 900]);
    const zoom = 1 + (nr ? 0.1 * (1 - raus(b - vor)) : 0) + 0.05 * weich(b - r.start + 0.4) * (1 - weich((b - r.raten + 0.4) / 0.9)) + 0.03 * weich((b - r.raten - 0.5) / 3.5);
    const x = b - r.raten, zahl = x >= 1 && x < 4 ? 4 - Math.floor(x) : 0, licht = x >= 4 ? RING[Math.floor((x - 4) * 2) % 4] : -1; // letzte Runde: das Licht springt noch reihum
    bild = <g transform={`translate(${ox} ${oy}) scale(${zoom}) translate(${-ox} ${-oy})`}><Himmel b={b} nacht={nacht} uhr={raten ? 0.94 * weich((x - 0.6) / 3.3) : undefined} />
      {zahl > 0 && <g transform={`translate(${ZX} ${ZY}) scale(${1.1 - 0.1 * raus((x % 1) / 0.35)})`} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={190}><text fill="#ffd267" stroke="#2a2645" strokeWidth={22} strokeLinejoin="round" paintOrder="stroke">{zahl}</text></g>}
      <Kante b={b} nacht={nacht} spaet={nr > 0} />{wer({ wut: WUT[nr] })}{PLAETZE.map(([px, py, g], i) => <Platz key={i} i={i} x={px} y={py} g={g} s={s} a={raten && licht < 0 ? 1 : Math.max(an[i], Number(licht === i), 1 - k01((b - r.start + 0.4) / 0.4))} schein={licht === i ? 1 : an[i]} n={noten[i]} p={pose(i, noten[i], s, tempo, B.grundton)} />)}
      {SCHILD.map((_, i) => { const u = (x - i * 0.22) / 0.6; return <Schild key={i} i={i} a={licht === i ? 1 : an[i]} hopp={u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0} />; })}{Vorn && <Vorn b={b} nacht={nacht} />}</g>;
    titel = raten ? <Titel klein="Who was it?" gross="A, B, C or D?" seit={pop(r.raten)} /> : nr && b < r.start - 0.3 ? <Titel klein={TEASER[nr][0]} gross={TEASER[nr][1]} seit={pop(vor)} /> : <Titel klein={KOPF[nr] || klein} gross={gross} seit={nr ? pop(r.start - 0.3) : 1} />;
  } else { const x = b - r.aufloesung, R = r.richtig, nacht = DUNKEL[nr], f0 = r.fehler[0], midi = r.phrase[f0[0]][1], gut = x >= R, off = (f0[2] / 60000) * tempo, ran0 = takt ? 3.4 : letzteRunde ? 1.9 : 1.6;
    titel = gut ? <Titel klein={GUT[nr]} gross={RICHTIG + "."} seit={pop(r.aufloesung + R)} /> : <Titel klein="It's" gross={"ABCD"[r.falsch] + "!"} seit={pop(r.aufloesung)} />;
    const n = takt ? [0, 1, 2, 3].map((k) => note(r.aufloesung + (gut ? R : 0.5) + k / 2 + (!gut && k === 2 ? off : 0), 0.4, midi)) : [gut ? note(r.aufloesung + R, 2, midi) : note(r.aufloesung + 0.5, 1.9, midi)];
    if (x >= ran0 && !gut) { const ran = 1.02 + 0.03 * k01((x - ran0) / 1.4), paar = r.falsch < 2 ? [2, 3] : [0, 1], [mx, my, mg] = B.taktNah; // Zwischenschnitt, der schiefe Ton klingt weiter
      bild = letzteRunde ? <g transform={`translate(540 1060) scale(${ran}) translate(-540 -1060)`}><B.Grund nacht={nacht} /><circle cx={540} cy={1060} r={620} fill="url(#schein)" opacity={0.5} /><g transform={`translate(540 1080) scale(${mg}) translate(${-mx} ${-my})`}><Takt b={b} klopf={z.klopf} wut={1} /></g></g>
        : <g transform={`translate(540 1000) scale(${ran}) translate(-540 -1000)`}><g transform="translate(-455 -330) scale(1.78)"><Himmel b={b} nacht={nacht} /></g><Boden y={1430} nacht={nacht} />{paar.map((i, k) => <Platz key={i} i={i} x={[290, 800][k]} y={1430} g={1.72} s={s} p={LACHT(s, k)} />)}</g>;
    } else bild = <Nah i={r.falsch} s={s} b={b} x={x} R={R} tempo={tempo} nacht={nacht} fehler={f0} klopf={z.klopf} wut={WUT[nr]} gut={gut} gag={hutGag(huete[r.falsch], x - (takt ? 1.1 : 0), R - (takt ? 1.1 : 0), B.rutsch)} n={n} z={gut ? 1.04 + 0.03 * k01((x - R) / 2.5) : 1.1 - 0.08 * raus(x / 0.6)} />; }
  return <Truppe.Provider value={{ tier, m: huete.map(mitHut), B, hz }}><AbsoluteFill style={{ background: "#1c1f42" }}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><defs><radialGradient id="schein"><stop offset="0" stopColor="#ffe7a8" stopOpacity="0.75" /><stop offset="1" stopColor="#ffe7a8" stopOpacity="0" /></radialGradient></defs>{bild}{titel}</svg></AbsoluteFill></Truppe.Provider>;
};
