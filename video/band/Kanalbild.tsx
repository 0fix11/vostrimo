// Profilbild (800x800) und Banner (2560x1440, sichtbar am Handy nur der Streifen 1546x423 in der Mitte) für den YouTube-Kanal
import React from "react";
import { Figur, type Pose, type Tier } from "./Band";
import { BESETZUNG } from "./besetzung";
import { FONT, Haus, R, Ziegel, zz } from "./Szenen";

const HIMMEL = ["#2a2d57", "#353666", "#484378", "#655289", "#8b6694", "#b97f96", "#dd9c8e"], DACH = ["#5a6088", "#525880", "#4b5077", "#6b719a"];
const Himmel: React.FC<{ b: number; h: number; ab: number; bis: number }> = ({ b, h, ab, bis }) => <><rect width={b} height={h} fill={HIMMEL[0]} />{HIMMEL.map((c, i) => { const y = ab + ((bis - ab) / HIMMEL.length) * i; return <path key={i} d={`M0 ${y} Q${b / 4} ${y - 18} ${b / 2} ${y} T${b} ${y} V${h} H0Z`} fill={c} />; })}</>;
const Mond: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <g transform={`translate(${x} ${y}) scale(${r / 178})`}><circle r={228} fill="#f7dcae" opacity={0.2} /><circle r={178} fill="#f7e2b6" /></g>;
const Tierchen: React.FC<{ tier: Tier; i: number; x: number; y: number; g: number; p?: Pose }> = ({ tier, i, x, y, g, p }) => <g transform={`translate(${x - 150 * g} ${y - 370 * g}) scale(${g})`}><Figur tier={tier} m={BESETZUNG[tier][i]} p={p} /></g>;

export const Profilbild: React.FC = () => <svg width={800} height={800} viewBox="0 0 800 800"><Himmel b={800} h={800} ab={60} bis={800} /><Mond x={400} y={400} r={360} /><Tierchen tier="katze" i={3} x={350} y={944} g={2.2} p={{ kopf: -4, instrument: -9, puste: 1 }} />
  <g transform="translate(668 318) rotate(12) scale(1.35)" fill="#3a2f63"><path d="M13 -4 V-88 H27 C29 -62 66 -56 56 -12 C52 -34 42 -42 27 -44 V-10Z" stroke="#3a2f63" strokeWidth={4} strokeLinejoin="round" /><ellipse rx={29} ry={21} transform="rotate(-20)" /></g></svg>;

export const Banner: React.FC<{ name: string[] }> = ({ name }) => <svg width={2560} height={1440} viewBox="0 0 2560 1440"><Himmel b={2560} h={1440} ab={150} bis={1010} />{R(90).map((i) => <circle key={i} cx={zz(i) * 2560} cy={zz(i + 60) * 560} r={2 + zz(i + 9) * 2.6} fill="#f8ecd2" opacity={0.3 + zz(i + 30) * 0.5} />)}
  {R(22).map((i) => <Haus key={i} n={i + 2} x={-30 + i * 122} y={1000} w={84 + zz(i + 4) * 30} h={130 + zz(i + 1) * 170} f="#76598e" dach="#694f80" an="#f3c58d" />)}{R(17).map((i) => <Haus key={i} n={i + 21} x={-50 + i * 160} y={1010} w={112 + zz(i + 44) * 40} h={80 + zz(i + 71) * 110} f="#4f4272" dach="#423662" an="#ffd07e" />)}
  <Mond x={1280} y={700} r={385} /><Ziegel n={8} x={-60} y={918} w={2680} h={560} f={DACH} />
  <Tierchen tier="katze" i={2} x={630} y={918} g={0.84} p={{ kopf: -4, instrument: -8, puste: 1 }} /><Tierchen tier="katze" i={0} x={848} y={918} g={0.84} p={{ kopf: 3, puste: 0.6 }} />
  <Tierchen tier="pinguin" i={0} x={1722} y={918} g={0.84} /><Tierchen tier="frosch" i={3} x={1934} y={918} g={0.84} p={{ lid: 1 }} />
  <g textAnchor="middle" fontFamily={FONT} fontWeight={900}><text x={1280} y={672} fontSize={124} fill="#3a2f63">{name[0]}</text><text x={1280} y={788} fontSize={124} fill="#c9503f">{name[1]}</text><text x={1280} y={864} fontSize={50} fill="#3a2f63">Who can't play?</text></g></svg>;
