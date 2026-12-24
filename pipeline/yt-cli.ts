// npm run yt:login            einmaliger Login
// npm run yt:whoami           zeigt, auf welchen Kanal hochgeladen wird
// npm run yt:upload -- <run-ordner> [private|unlisted|public|<Zeit, z. B. 2026-12-09T21:00+01:00>]
// npx tsx pipeline/yt-cli.ts schedule <body.json> <Zeit|private>   Termin ändern oder stoppen (upload.yml), Video-ID aus dem Feld „geheim“
// Titel, Link und Video-ID nie ausgeben: Die Lauf-Protokolle sind öffentlich. upload legt sie in <run-ordner>/youtube.json ab.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { lies } from "./geheim.ts";
import { login, schedule, upload, whoami } from "./youtube.ts";

const [cmd, runDir, privacy = "private"] = process.argv.slice(2);
if (cmd === "login") await login();
else if (cmd === "whoami") console.log((await whoami()).join("\n") || "Kein Kanal gefunden.");
else if (cmd === "upload") {
  if (!runDir) throw new Error("Run-Ordner angeben, z. B. runs/2026-12-03T14-28-43");
  const r = JSON.parse(readFileSync(path.join(runDir, "ranking.json"), "utf8"));
  if (/hypnocash|vostrimo/i.test(JSON.stringify(r.youtube))) throw new Error("Codename in Metadaten!");
  if (r.youtube.title.length > 100) throw new Error("Titel über 100 Zeichen (YouTube-Grenze)");
  const publishAt = /^\d{4}-/.test(privacy) ? new Date(privacy).toISOString() : undefined;
  const id = await upload({ lang: "en", publishAt,
    file: path.join(runDir, "final.mp4"), title: r.youtube.title, description: r.youtube.description,
    tags: r.youtube.tags, privacy: privacy as any,
  });
  writeFileSync(path.join(runDir, "youtube.json"), JSON.stringify({ id, url: `https://youtube.com/shorts/${id}` }));
  console.log(`Hochgeladen (${privacy})`);
} else if (cmd === "schedule") {
  const at = /^\d{4}-/.test(privacy) ? new Date(privacy).toISOString() : undefined; // hier: runDir = body.json
  await schedule(lies(runDir).youtube.id, at);
  console.log(at ? `Neuer Termin: ${at}` : "Gestoppt, bleibt privat.");
} else console.log("Befehle: login | whoami | upload <run-ordner> [private|unlisted|public] | schedule <body.json> <Zeit|private>");
