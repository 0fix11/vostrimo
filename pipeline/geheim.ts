// Das Repo ist öffentlich, der YouTube-Name soll es nicht sein: Titel, Links, Video-IDs und Zahlen liegen nur verschlüsselt darin
// (Feld „geheim“ = Base64 von 16 Byte IV + AES-256-CTR, Key = SHA-256(VIDEO_KEY), wie pipeline/seal.sh). Die Freigabe-Seite entschlüsselt sie.
// npx tsx pipeline/geheim.ts zu <offen.json> <ziel.json>      ganze Datei verschlüsseln
// npx tsx pipeline/geheim.ts dazu <ziel.json> <offen.json>    Felder in „geheim“ der Zieldatei ergänzen, der Rest bleibt lesbar
// npx tsx pipeline/geheim.ts auf <ziel.json>                  anzeigen (nur auf dem PC, nie in einem Lauf: das Protokoll ist öffentlich)
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const schluessel = () => { const k = process.env.VIDEO_KEY || (existsSync(".env") ? /^VIDEO_KEY=(.*)$/m.exec(readFileSync(".env", "utf8"))?.[1].trim() : ""); if (!k) throw new Error("VIDEO_KEY fehlt (.env oder Secret)"); return createHash("sha256").update(k).digest(); };
export const zu = (o: unknown) => { const iv = randomBytes(16), c = createCipheriv("aes-256-ctr", schluessel(), iv); return Buffer.concat([iv, c.update(JSON.stringify(o)), c.final()]).toString("base64"); };
export const auf = (s: string) => { const b = Buffer.from(s, "base64"), d = createDecipheriv("aes-256-ctr", schluessel(), b.subarray(0, 16)); return JSON.parse(Buffer.concat([d.update(b.subarray(16)), d.final()]).toString("utf8")); };
/** Liest eine Datei {"geheim": "…"}; fehlt sie, gibt es undefined */
export const lies = (f: string) => { const g = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).geheim : undefined; return g ? auf(g) : undefined; };

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [, , was, a, b] = process.argv;
  if (was === "zu") writeFileSync(b, JSON.stringify({ geheim: zu(JSON.parse(readFileSync(a, "utf8"))) }) + "\n");
  else if (was === "dazu") { const z = JSON.parse(readFileSync(a, "utf8")); writeFileSync(a, JSON.stringify({ ...z, geheim: zu({ ...lies(a), ...JSON.parse(readFileSync(b, "utf8")) }) })); }
  else if (was === "auf") console.log(JSON.stringify(lies(a), null, 1));
  else throw new Error("zu <offen.json> <ziel.json> | dazu <ziel.json> <offen.json> | auf <ziel.json>");
}
