// Analyst: npx tsx pipeline/analyst.ts (täglich über GitHub, .github/workflows/analyst.yml), ohne KI.
// Holt pro öffentlichem Short die Zahlen (Data API + Analytics API inkl. Zuschauerbindung) und vergleicht die Tierarten.
// Ergebnis verschlüsselt in data/analyst.json (das Repo ist öffentlich): liest die Freigabe-Seite („Auswertung“) und pipeline/plan.ts (Mischung).
// Nichts davon ausgeben: auch die Lauf-Protokolle sind öffentlich.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ARTEN } from "./arten.ts";
import { auf, lies, zu } from "./geheim.ts";
import { authed, oauth } from "./youtube.ts";

const OUT = "data/analyst.json";
const day = (d: Date | string | number) => new Date(d).toISOString().slice(0, 10);
const secs = (iso = "") => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso) ?? []; return +(m[1] ?? 0) * 3600 + +(m[2] ?? 0) * 60 + +(m[3] ?? 0); };

// ---------- 1. Videos des Kanals (Data API, live) ----------
const yt = authed();
const ch = (await yt.channels.list({ part: ["statistics", "contentDetails"], mine: true })).data.items?.[0];
if (!ch) throw new Error("Kein Kanal gefunden.");
// shortcut: nur die letzten 50 Uploads, bei mehr Videos mit pageToken weiterblättern
const items = (await yt.playlistItems.list({ part: ["contentDetails"], playlistId: ch.contentDetails!.relatedPlaylists!.uploads!, maxResults: 50 })).data.items ?? [];
const ids = items.map((i) => i.contentDetails!.videoId!);
const vids = (ids.length ? (await yt.videos.list({ part: ["snippet", "statistics", "status", "contentDetails"], id: ids })).data.items ?? [] : [])
  .filter((v) => v.status?.privacyStatus === "public");

// ---------- 2. Analytics API: Zahlen pro Video und Zuschauerbindung ----------
const auth = oauth();
async function report(params: Record<string, string>) {
  const q = new URLSearchParams({ ids: "channel==MINE", endDate: day(new Date()), ...params });
  const r = await auth.request<{ columnHeaders: { name: string }[]; rows?: (string | number)[][] }>({ url: `https://youtubeanalytics.googleapis.com/v2/reports?${q}` });
  return (r.data.rows ?? []).map((row): Record<string, any> => Object.fromEntries(r.data.columnHeaders.map((h, i) => [h.name, row[i]])));
}
const METRICS = "views,engagedViews,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,shares,comments,subscribersGained";
const start = day(vids.reduce((m, v) => Math.min(m, Date.parse(v.snippet!.publishedAt!)), Date.now()));
let per: Record<string, any>[] = [];
if (vids.length) {
  const base = { startDate: start, dimensions: "video", filters: `video==${vids.map((v) => v.id).join(",")}`, sort: "-views", maxResults: "200" };
  try { per = await report({ ...base, metrics: METRICS }); }
  catch (e: any) {
    if (e?.response?.status === 403) throw new Error("Analytics API verweigert: Login neu machen (kanal.mjs verbinden) und in der Google Cloud die „YouTube Analytics API“ aktivieren.");
    
    per = await report({ ...base, metrics: METRICS.replace("engagedViews,", "") });
  }
}
const byId = Object.fromEntries(per.map((r) => [r.video, r]));

// Zuschauerbindung: 100 Punkte (Anteil der Videolänge → Anteil der Zuschauer), gespeichert in 5-%-Schritten
async function retention(id: string) {
  try {
    const rows = await report({ startDate: start, dimensions: "elapsedVideoTimeRatio", metrics: "audienceWatchRatio,relativeRetentionPerformance", filters: `video==${id}`, sort: "elapsedVideoTimeRatio" });
    const curve = rows.filter((_, i) => i % 5 === 4).map((r) => Math.round(r.audienceWatchRatio * 100) / 100);
    const rel = rows.length ? rows.reduce((s, r) => s + r.relativeRetentionPerformance, 0) / rows.length : undefined;
    return { curve, rel: rel === undefined ? undefined : Math.round(rel * 100) / 100 };
  } catch { return { curve: [] as number[] }; } // neue Videos haben oft noch keine Kurve
}

// ---------- 3. Welche Folge ist das? (Video-ID → Name aus den Releases, ältere aus dem letzten Bericht) ----------
const old = lies(OUT) ?? { videos: {} };
const rels = JSON.parse(execFileSync("gh", ["api", `repos/${process.env.GITHUB_REPOSITORY ?? JSON.parse(readFileSync("config/kanal.json", "utf8")).repo}/releases?per_page=100`], { encoding: "utf8", maxBuffer: 1e8 })) as { body: string }[];
const folge: Record<string, string> = {};
for (const r of rels) { try { const b = JSON.parse(r.body), g = auf(b.geheim); if (g.youtube?.id) folge[g.youtube.id] = b.movie; } catch { /* Release ohne Daten */ } }

// ---------- 4. Zusammenführen, Verlauf fortschreiben ----------
const now = new Date(), videos: Record<string, any> = {};
for (const v of vids) {
  const id = v.id!, a = byId[id] ?? {}, ageH = Math.round((now.getTime() - Date.parse(v.snippet!.publishedAt!)) / 36e5);
  const live = { views: +(v.statistics?.viewCount ?? 0), likes: +(v.statistics?.likeCount ?? 0), comments: +(v.statistics?.commentCount ?? 0) };
  videos[id] = {
    id, title: v.snippet!.title, thumb: v.snippet!.thumbnails?.medium?.url, published: v.snippet!.publishedAt, ageH, seconds: secs(v.contentDetails?.duration ?? ""), movie: folge[id] ?? old.videos[id]?.movie, live,
    stats: { views: a.views, engagedViews: a.engagedViews, avgPct: a.averageViewPercentage, avgSec: a.averageViewDuration, likes: a.likes, shares: a.shares, comments: a.comments, subs: a.subscribersGained },
    ...(await retention(id)), history: [...(old.videos[id]?.history ?? []), { at: now.toISOString(), ageH, ...live }].slice(-60),
  };
}

// ---------- 5. Vergleich der Tierarten: Punkte = angesehener Anteil × Größenordnung der Aufrufe, erst ab 2 Tagen Laufzeit ----------
const alle = Object.values(videos), alt = alle.filter((v) => v.ageH >= 48 && v.stats.avgPct > 0), punkte = (v: any) => v.stats.avgPct * Math.log10(v.live.views + 10);
const arten = Object.fromEntries(Object.keys(ARTEN).map((k) => { const l = alt.filter((v) => v.movie?.includes(k)); return [k, { n: l.length, punkte: l.length ? l.reduce((s, v) => s + punkte(v), 0) / l.length : 0 }]; }));
const rang = Object.entries(arten).filter(([, a]) => a.n >= 2).sort((x, y) => y[1].punkte - x[1].punkte), satz = (k: string) => `${k} (${ARTEN[k].wort})`, vergleich = rang.length > 1 && rang[0][1].punkte > 1.1 * rang.at(-1)![1].punkte;
const mitte = alt.map(punkte).sort((a, b) => a - b)[Math.floor(alt.length / 2)] ?? 0;
for (const v of alle) { const q = mitte ? punkte(v) / mitte : 1; v.review = { verdict: v.ageH < 48 || !(v.stats.avgPct > 0) ? "early" : q > 1.4 ? "hit" : q > 1.08 ? "good" : q > 0.85 ? "ok" : "weak" }; }
mkdirSync("data", { recursive: true });
writeFileSync(OUT, JSON.stringify({ geheim: zu({
  updated: now.toISOString(), subs: +(ch.statistics?.subscriberCount ?? 0), arten, videos,
  short: vergleich ? { good: satz(rang[0][0]), bad: satz(rang.at(-1)![0]), next: `${rang[0][0]} kommen öfter, ${rang.at(-1)![0]} seltener.` } : { good: "", bad: "", next: "Alle Tierarten weiter gleich oft, die Zahlen sagen noch nichts Klares." },
}) }) + "\n");
console.log("Analyse fertig");
