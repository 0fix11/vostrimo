import React from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { Z } from "./Band";
export const zz = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const R = (n: number) => Array.from({ length: n }, (_, i) => i);
// Nunito (OFL, Lizenz liegt daneben)
export const FONT = "Nunito Kanal,sans-serif", warte = delayRender("Schrift");
new FontFace("Nunito Kanal", `url(${staticFile("fonts/Nunito.ttf")})`, { weight: "200 1000" }).load().then((s) => { document.fonts.add(s); continueRender(warte); });
export const Baender: React.FC<{ f: string[]; bis: number }> = ({ f, bis }) => <><rect width={1080} height={1920} fill={f[0]} />{f.map((c, i) => { const y = (bis / f.length) * i; return <path key={i} d={`M0 ${y} Q270 ${y - 16} 540 ${y} T1080 ${y} V1920 H0Z`} fill={c} />; })}</>;
export const Ziegel: React.FC<{ x: number; y: number; w: number; h: number; f: string[]; n: number }> = ({ x, y, w, h, f, n }) => { const id = "zi" + n, b = 58, r = 40; return <g><clipPath id={id}><path d={`M${x} ${y} H${x + w} L${x + w + 70} ${y + h} H${x - 70}Z`} /></clipPath><g clipPath={`url(#${id})`}><rect x={x - 80} y={y} width={w + 160} height={h} fill={f[2]} />{R(Math.ceil(h / r) + 1).reverse().map((z) => R(Math.ceil((w + 200) / b)).map((i) => <path key={`${z}-${i}`} d={`M${x - 90 + i * b + (z % 2) * b * 0.5} ${y + z * r - 14} h${b - 4} v34 q${-(b - 4) / 2} 26 ${-(b - 4)} 0Z`} fill={f[zz(z * 31 + i + n * 7) > 0.8 ? 1 : 0]} stroke={f[2]} strokeWidth={5} />))}</g><rect x={x - 14} y={y - 13} width={w + 28} height={25} rx={12} fill={f[3]} /><rect x={x - 14} y={y - 13} width={w + 28} height={10} rx={5} fill="#fff" opacity={0.12} /></g>; };
export const Haus: React.FC<{ x: number; y: number; w: number; h: number; f: string; dach: string; an: string; n: number }> = ({ x, y, w, h, f, dach, an, n }) => <g><path d={`M${x} ${y} V${y - h} H${x + w} V${y}Z`} fill={f} />{n % 3 === 0 ? <path d={`M${x - 10} ${y - h} L${x + w / 2} ${y - h - w * 0.5} L${x + w + 10} ${y - h}Z`} fill={dach} /> : n % 3 === 1 ? <><rect x={x - 6} y={y - h - 12} width={w + 12} height={16} fill={dach} /><path d={`M${x + w * 0.3} ${y - h - 12} v-54 M${x + w * 0.3 - 18} ${y - h - 50} h36 M${x + w * 0.3 - 12} ${y - h - 38} h24`} stroke={dach} strokeWidth={5} /></> : <path d={`M${x} ${y - h} Q${x + w / 2} ${y - h - w * 0.8} ${x + w} ${y - h}Z`} fill={dach} />}
  {R(Math.floor(h / 52)).map((r) => R(Math.floor(w / 40)).map((c) => zz(n * 53 + r * 7 + c * 3) > 0.42 && <rect key={`${r}-${c}`} x={x + 14 + c * 38} y={y - h + 22 + r * 52} width={18} height={27} rx={3} fill={an} opacity={0.55 + zz(n + r * 5 + c) * 0.45} />))}</g>;

const NACHT = [20, 24, 56];
export const dunkler = (hex: string, n: number) => `rgb(${[1, 3, 5].map((i, k) => { const c = parseInt(hex.slice(i, i + 2), 16); return Math.round(c * (1 - n + (n * NACHT[k]) / 255)); }).join(",")})`;
/** Himmel, Mond und Stadt. b = Schlag (für die Bewegung), uhr = 0..1: wie weit der Mond als Uhr schon verdeckt ist, nacht = 0 Abend .. 1 tiefe Nacht */
export const Dachhimmel: React.FC<{ b?: number; uhr?: number; nacht?: number }> = ({ b = 0, uhr, nacht: n = 0 }) => <>
  <Baender f={["#2a2d57", "#353666", "#484378", "#655289", "#8b6694", "#b97f96", "#dd9c8e", "#f2b98a"].map((c) => dunkler(c, n * 0.7))} bis={960} />{R(40).map((i) => <circle key={i} cx={zz(i) * 1080} cy={zz(i + 60) * 480} r={1.6 + zz(i + 9) * 2.2} fill="#f8ecd2" opacity={(0.3 + zz(i + 30) * 0.5) * (1 + 0.5 * n) * (0.8 + 0.2 * Math.sin(b * 1.7 + i * 2.1))} />)}
  <circle cx={585} cy={640} r={250} fill="#f7dcae" opacity={0.18} /><circle cx={585} cy={640} r={178} fill="#f7e2b6" />{[[520, 590, 30], [640, 690, 40], [610, 560, 16], [540, 720, 20], [670, 600, 13]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#ead0a0" />)}
  {uhr !== undefined && <><clipPath id="mond"><circle cx={585} cy={640} r={179} /></clipPath><circle cx={585 + 362 * (1 - uhr)} cy={640} r={180} fill={dunkler("#574a80", n * 0.7)} clipPath="url(#mond)" /></>}
  <g style={n ? { filter: `brightness(${1 - 0.42 * n})` } : undefined}><path transform={`translate(${b * 1.4 - 10} 0)`} d="M-20 545 q60 -40 120 -8 q50 -34 104 4 q44 6 50 26 H-20Z M840 470 q50 -36 104 -6 q60 -30 106 10 q40 4 40 24 H830Z" fill="#8c6d9c" opacity={0.75} />
  {R(12).map((i) => <Haus key={i} n={i + 2} x={-30 + i * 96} y={1000} w={70 + zz(i + 4) * 34} h={190 + zz(i + 1) * 190} f="#76598e" dach="#694f80" an="#f3c58d" />)}{R(9).map((i) => <Haus key={i} n={i + 21} x={-50 + i * 136} y={1010} w={98 + zz(i + 44) * 40} h={120 + zz(i + 71) * 150} f="#4f4272" dach="#423662" an="#ffd07e" />)}</g>
  </>;
/** Dächer und Schornstein vor dem Himmel */
export const Dachkante: React.FC<{ b?: number; nacht?: number }> = ({ b = 0, nacht: n = 0 }) => <g style={n ? { filter: `brightness(${1 - 0.3 * n})` } : undefined}>
  <rect y={985} width={1080} height={500} fill="#3a3158" /><Ziegel n={1} x={50} y={872} w={980} h={600} f={["#5a6088", "#525880", "#4b5077", "#6b719a"]} />
  <g><path d="M905 1470 V1120 H1015 V1470Z" fill="#8a5a55" /><path d="M985 1120 H1015 V1470 H985Z" fill="#6f4544" />{R(9).map((r) => <path key={r} d={`M905 ${1155 + r * 34} H1015 M${930 + (r % 2) * 28} ${1121 + r * 34} v34`} stroke="#6f4544" strokeWidth={4} />)}<rect x={893} y={1102} width={134} height={26} rx={5} fill="#a06b62" /><path d={`M960 1090 C${930 + 12 * Math.sin(b * 0.8)} 1050 ${1000 + 14 * Math.sin(b * 0.8 + 1)} 1030 ${965 + 12 * Math.sin(b * 0.8 + 2)} 985 C${940 + 16 * Math.sin(b * 0.8 + 3)} 950 ${990 + 16 * Math.sin(b * 0.8 + 3.6)} 930 ${975 + 18 * Math.sin(b * 0.8 + 4.4)} 900`} fill="none" stroke="#c9b3c6" strokeWidth={30} strokeLinecap="round" opacity={0.28} /></g>
  <Ziegel n={2} x={-60} y={1445} w={1200} h={560} f={["#444a72", "#3d4269", "#373b60", "#565c87"]} />
  <g transform="translate(130 1690)"><path d="M0 150 V-20" stroke="#8188b8" strokeWidth={9} /><path d="M-62 -10 H62 M-46 18 H46 M-30 44 H30" stroke="#8188b8" strokeWidth={7} strokeLinecap="round" /><g transform={`translate(0 ${-9 * Math.abs(Math.sin(b * Math.PI / 2)) ** 3})`}><path d="M36 -30 q20 -26 40 -8 l16 2 -14 8 q-12 20 -34 10Z" fill="#6f7bb0" /><circle cx={72} cy={-32} r={3} fill="#1a1428" /></g></g>
</g>;
/** Karierter Hausschuh, Ursprung = Mitte der Sohle, Spitze rechts, etwa 160 breit */
const SCHUH = "M-72 6 C-80 -24 -74 -50 -60 -56 C-44 -50 -20 -44 0 -56 C22 -44 34 -36 56 -28 C76 -20 82 -4 78 6Z";
export const Pantoffel: React.FC = () => <g><ellipse cx={-30} cy={-50} rx={31} ry={13} fill="#24474a" transform="rotate(-3 -30 -50)" /><Z f="#4f9a98" s="#377673" dx={-3} dy={-6} innen={<path d="M-50 -60 V10 M-22 -60 V10 M6 -60 V10 M34 -60 V10 M62 -60 V10 M-90 -34 H90 M-90 -10 H90" stroke="#e9dcc2" strokeWidth={4} opacity={0.6} />}><path d={SCHUH} /></Z><path d="M-62 -55 Q-32 -32 1 -56" fill="none" stroke="#f6efdf" strokeWidth={13} strokeLinecap="round" /><path d="M-76 2 H80 Q88 4 84 14 Q78 22 -66 22 Q-84 20 -76 2Z" fill="#c79a62" /><path d="M-76 2 H80 Q86 3 85 9 H-79 Q-80 4 -76 2Z" fill="#e2bd8a" /></g>;
const Rahmenholz = <path d="M-14 -14 H204 L226 214 H-36Z" fill="#2f3355" />;
const Scheibe: React.FC<{ aus?: boolean }> = ({ aus }) => <><path d="M0 0 H190 L208 196 H-18Z" fill={aus ? "#262a4c" : "#f6c878"} />{!aus && <path d="M0 0 H190 L193 34 H-3Z" fill="#fbe0a4" />}</>;
export const Dachfenster: React.FC<{ aus?: boolean }> = ({ aus }) => <g>{Rahmenholz}<Scheibe aus={aus} /><path d="M95 0 V196 M-9 98 H199" stroke="#2f3355" strokeWidth={11} /></g>;
const k01 = (x: number) => Math.min(1, Math.max(0, x));
/** Taktgeber und Trommler: seit und bis = Schläge seit dem letzten und bis zum nächsten Hieb. hoch: 0 = unten .. 1 = ausgeholt, stoss: 1 im Moment des Hiebs, klingt ab */
export const heben = (seit: number, bis: number) => ({ stoss: Math.exp(-7 * Math.max(0, seit)), hoch: (1 - (1 - k01((seit - 0.14) / 0.36)) ** 3) * (1 - k01((0.17 - bis) / 0.17) ** 2) * (0.5 + 0.5 * k01((1 - bis) / 0.45)) });
export const hieb = (b: number, klopf: number[]) => { const seit = b - (klopf.filter((k) => k <= b + 0.02).at(-1) ?? -9), bis = (klopf.find((k) => k > b + 0.02) ?? 999) - b; return { seit, bis, ...heben(seit, bis) }; };
export type Takt = { b: number; /** jeder Hieb in Schlägen */ klopf: number[]; /** 0 = Anfang .. 1 = letzte Runde */ wut?: number; /** Schlag, bei dem am Schluss etwas fliegt */ wurf?: number; /** Schläge seit dem Abgang, unter 0 = noch da */ aus?: number };
/** Der Taktgeber: Nachbar im offenen Dachfenster, haut bei jedem Schlag aus klopf (in Schlägen) mit dem Pantoffel aufs Fensterbrett.
 *  wut 0 = müde .. 1 = tobt; wurf = Schlag, bei dem er den Pantoffel wirft; aus = Licht aus */
export const Nachbar: React.FC<Takt> = ({ b, klopf, wut = 0, wurf = Infinity, aus: weg = -1 }) => {
  const { seit, stoss, hoch: h } = hieb(b, klopf), aus = weg >= 0, F = "#9d6a3d";
  const hoch = h * (0.6 + 0.4 * wut), leer = b >= wurf, u = leer ? 0.75 * (1 - k01((b - wurf) / 0.9)) ** 2 : Math.max(hoch, 1.12 * k01((b - wurf + 0.55) / 0.4));
  const hopp = 9 * wut * Math.abs(Math.sin(Math.PI * b)), sy = 168 - hopp, fx = 116 + 34 * u + 16 * Math.sin(Math.PI * Math.min(1, u)), fy = 166 - 100 * u;
  return <g transform={`translate(0 ${4 * stoss})`}><path d="M-14 -14 H204 L188 -92 H2Z" fill="#2f3355" /><path d="M2 -20 H188 L176 -82 H14Z" fill={aus ? "#4a4f7c" : "#cfa86a"} />{Rahmenholz}<Scheibe aus={aus} />
    {!aus && <><clipPath id="scheibe"><path d="M0 0 H190 L208 196 H-18Z" /></clipPath><g clipPath="url(#scheibe)" fill={F}><g transform={`translate(-4 ${8 - hopp}) rotate(${5 * stoss + 2 * Math.sin(Math.PI * b)} 70 196)`}><path d="M14 206 C12 154 36 130 68 130 C100 130 124 148 122 206Z" /><circle cx={70} cy={102} r={30} /><path d="M36 98 C34 62 54 46 76 50 C96 54 106 76 105 98Z" /><path d="M58 50 C34 38 10 54 6 88 C18 76 32 76 44 84Z" /><circle cx={7} cy={95 - 5 * stoss} r={10} /></g>
      <path d={`M100 ${sy} Q${(100 + fx) / 2 + 16} ${(sy + fy) / 2 + 14} ${fx} ${fy}`} fill="none" stroke={F} strokeWidth={22} strokeLinecap="round" /></g>
      {!leer && <g transform={`translate(${fx} ${fy}) rotate(${-80 * u}) scale(0.66) translate(42 24)`}><Pantoffel /></g>}<circle cx={fx} cy={fy} r={14} fill={F} />
      {seit >= 0 && seit < 0.4 && b < wurf && <path d="M56 228 L46 250 M106 230 V256 M156 228 L166 250" stroke="#ffe6ae" strokeWidth={8} strokeLinecap="round" opacity={1 - seit / 0.4} />}</>}</g>; };
