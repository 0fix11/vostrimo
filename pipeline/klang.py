"""Spielt kurze Phrasen mit echten Aufnahmen (VCSL, CC0) und baut gezielt einen Fehler ein.

Aufruf: .venv-cb/Scripts/python -I pipeline/klang.py <aufgabe.json> <ziel.wav>   -> ziel.wav und ziel.zeiten.json (wer spielt wann)
Aufgabe: {"tempo":112, "klang":"saxofon|floete|trommel|ukulele", "pause":0.3, "puls":false, "phrase":[[schlag, midi, dauer, staerke], ...],
          "falsch":2, "fehler":[[note, cent, ms], ...]}   Alle spielen dieselbe Phrase, nur der Falsche bekommt die Fehler.
Ganzes Video: {"tempo":120, "klang":"saxofon", "akkorde":[[midi, ...], ...], "finale":[[schlag, midi, dauer, staerke], ...],
          "runden":[{"phrase":..., "falsch":..., "fehler":[[note, cent, ms], ...], "roulette":false}, ...]}
          Cent = schiefer Ton (die Auflösung hält diesen Ton), ms = neben dem Takt (die Auflösung spielt vier Schläge, der dritte sitzt daneben).
          Den Ablauf in Schlägen legt folge() fest, video/band/Folge.tsx liest ihn aus ziel.zeiten.json.
Die Aufnahmen liegen gekürzt in pipeline/toene (die ganze Sammlung nur lokal in assets-roh/vcsl).
"""
import json, re, sys
from functools import lru_cache
from pathlib import Path

import librosa, numpy as np, pyloudnorm, soundfile as sf, soxr

SR, ROH = 48000, Path(__file__).resolve().parent / "toene"
ORDNER = {"saxofon": ("Tenor Saxophone/Non-Vibrato", "*_vl3_*.flac"), "saxofon-kurz": ("Tenor Saxophone/Staccato", "*_vl2_*.flac"), "floete": ("Baroque Soprano Recorder/Sustain", "*.flac")}
db = lambda x: 10 ** (x / 20)
lade = lru_cache(None)(lambda p: (lambda x, sr: (x.mean(1), sr))(*sf.read(p, always_2d=True)))


def hoehe(x, sr, soll):
    """Gemessene Tonhöhe in Hz, gesucht nur einen Halbton um den Sollwert (sonst springt die Messung in die Oktave)."""
    f = librosa.yin(x, fmin=soll / 1.06, fmax=soll * 1.06, sr=sr, frame_length=4096)
    return float(np.median(f))


@lru_cache(None)
def toene(art):
    """Alle Aufnahmen eines Instruments: MIDI -> (Datei, gemessene Tonhöhe). Die Dateinamen liegen eine Oktave zu tief."""
    o, muster = ORDNER[art]; aus = {}
    for p in sorted((ROH / o).glob(muster)):
        midi = librosa.note_to_midi("".join(re.search(r"_([A-G]#?)(\d)", p.stem).groups())) + 12
        x, sr = lade(p); a = int(np.argmax(np.abs(x) > np.abs(x).max() * 0.1)) + int(0.1 * sr)
        aus[int(midi)] = (p, hoehe(x[a:a + sr], sr, librosa.midi_to_hz(midi)))
    if not aus: raise SystemExit(f"Keine Aufnahmen in {ROH / o}")
    return aus


@lru_cache(None)
def zupf(hz, dauer):
    """Ukulele, ausgerechnet statt aufgenommen: So stimmt die Hz-Zahl genau (gezupfte Aufnahmen starten zu hoch und sinken ab). Obertöne einer bei 22 % gezupften Nylonsaite, hohe klingen schneller aus, dazu der dumpfe Korpus."""
    t = np.arange(int((dauer + 0.07) * SR)) / SR; x = np.zeros(len(t))
    for k in range(1, int(9000 / hz) + 1):
        f = k * hz; korpus = 1 + sum(g * np.exp(-((f - m) / b) ** 2) for m, b, g in ((270, 70, 0.9), (480, 130, 0.8), (1050, 300, 0.6), (2300, 500, 0.35)))
        x += np.sin(np.pi * k * 0.22) / k ** 1.5 * korpus * (0.72 * np.exp(-t * (2.6 + 1.5 * k)) + 0.28 * np.exp(-t * (1.1 + 0.5 * k))) * np.sin(2 * np.pi * f * t)
    r = np.random.default_rng(int(hz)).standard_normal(len(t)); r = np.convolve(r, np.ones(14) / 14, "same")
    return x + 0.5 * np.sin(2 * np.pi * 265 * t) * np.exp(-t * 55) + 0.35 * r * np.exp(-t * 190)


def ton(klang, midi, dauer, staerke, cent):
    if klang == "ukulele":
        x = zupf(librosa.midi_to_hz(midi + cent / 100), dauer); aus = int(0.08 * SR); x[-aus:] *= np.cos(np.linspace(0, np.pi / 2, aus)) ** 2; x[:96] *= np.linspace(0, 1, 96)
        return x / (np.sqrt(np.mean(x[: int(0.4 * SR)] ** 2)) + 1e-9) * db(-20) * staerke
    art = "saxofon-kurz" if klang == "saxofon" and dauer < 0.3 else klang
    p, f0 = toene(art)[min(toene(art), key=lambda m: abs(m - midi))]
    roh, sr = lade(p); hz = librosa.midi_to_hz(midi + cent / 100)
    for _ in range(2):  # Der Anfang eines Tons sitzt oft etwas tiefer: genau den gespielten Teil nachstimmen, sonst klingen kurze Töne unsauber
        x = soxr.resample(roh, sr * hz / f0, SR); a = max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * 0.1)) - int(0.006 * SR)); x = x[a:a + int((dauer + 0.07) * SR)]
        if dauer <= 0.25: break
        f0 *= hoehe(x[int(0.096 * SR):int((dauer - 0.004) * SR)], SR, hz) / hz
    x = x.copy(); aus = min(len(x), int(0.08 * SR)); x[-aus:] *= np.cos(np.linspace(0, np.pi / 2, aus)) ** 2; x[:200] *= np.linspace(0, 1, 200)
    return x / (np.sqrt(np.mean(x[: int(0.4 * SR)] ** 2)) + 1e-9) * db(-20) * staerke


def schlag(staerke, i, muster=None):
    """Trommel: laute Schläge nehmen kräftig gespielte Aufnahmen, gleiche Schläge wechseln die Aufnahme ab."""
    muster = muster or ("low_sn_Main_vl3" if staerke > 0.7 else "low_sn_Main_vl2")
    d = sorted((ROH / "Snare Drum, Rope Tension").rglob(f"*{muster}*.flac")) or sorted((ROH / "Struck Membranophones").rglob(f"*{muster}*.flac"))
    x, sr = lade(d[i % len(d)]); x = soxr.resample(x, sr, SR); a = max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * 0.1)) - 48)
    x = x[a:a + int(0.9 * SR)].copy(); x *= np.exp(-np.arange(len(x)) / SR * 3); return x / np.abs(x).max() * db(-6) * staerke


def folge(a):
    """Legt den Ablauf eines ganzen Videos fest (alles in Schlägen) und ergänzt die Töne zwischen den Runden."""
    start, klick, kl, s = 2, "trommel:sidestick_Main_vl2_rr1", a["klang"], 60 / a["tempo"]; x = a["extra"] = []; a["groove"] = []
    for i, r in enumerate(a["runden"]):
        n, cent, ms = r["fehler"][0]; takt = ms != 0; R = r["richtig"] = 5 if takt else 3  # Schläge von der Auflösung bis zur richtigen Fassung
        r.update(start=start, raster=4, raten=start + 16, aufloesung=start + (22 if r.get("roulette") else 20)); auf = r["aufloesung"]; r["ende"] = auf + R + 2.5
        a["groove"].append([start if i else 0, start + 16]); midi = r["phrase"][n][1]
        x += [[r["raten"] + k, klick, 0, 0, 0.5, 0] for k in (1, 2, 3)] + [[auf - k / 2, klick, 0, 0, 0.6, 0] for k in (4, 3, 2, 1) if r.get("roulette")] + [[auf, "datei:pop.wav", 0, 0, 0.7, 0]]
        if takt:  # vier Schläge gegen den Taktgeber, der dritte daneben, dann alle vier genau
            x += [[auf + v + k / 2, klick, 0, 0, 0.5, 0] for v in (0.5, R) for k in range(4)]
            x += [[auf + v + k / 2 + (ms / 1000 / s if k == 2 and v < 1 else 0), kl, midi, 0.4, 1 if k == 2 else 0.75, 0] for v in (0.5, R) for k in range(4)]
        else:  # erst schief, dann richtig; leise darunter der richtige Ton (der Draht summt), so hört man die Reibung
            x += [[auf + 0.5, kl, midi, 1.9, 1, cent], [auf + 0.5, kl, midi, 1.9, 0.4, 0], [auf + R, kl, midi, 2, 1, 0], [auf + R, kl, midi, 2, 0.4, 0]]
        if i + 1 < len(a["runden"]):
            x += [[r["ende"], "trommel:low_sn_Main_vl3", 0, 0, 0.7, 0], [r["ende"] + 0.5, "trommel:low_sn_Main_vl3", 0, 0, 0.8, 0]] + [[r["ende"] + 0.5, kl, m, 1.5, 0.6, 0] for m in a["akkorde"][i % len(a["akkorde"])]]
        else: x += [[auf + R - 1 + k, klick, 0, 0, 0.6, 0] for k in (0, 0.5)]  # letzte Runde: der Taktgeber klopft in die Nahaufnahme
        start = auf + R + 5
    e = a["schluss"] = a["runden"][-1]["ende"]; a["laenge"] = e + 8.5
    x += [[e + 0.5 + b, kl, m, d, st, 0] for b, m, d, st in a["finale"]] + [[e + 0.5 + b, "trommel:low_sn_Main_vl2", 0, 0, 0.5, 0] for b in (0, 1, 2)]
    x += [[e + 4.3, "datei:swoosh.wav", 0, 0, 0.6, 0], [e + 5, "datei:thud.wav", 0, 0, 1, 0], [e + 7.2, a.get("schlusston", "datei:button.wav"), 0, 0, 0.7, 0]]
    a["klopf"] = sorted({b for g in a["groove"] for b in range(*g)} | {q[0] for q in x if q[1].startswith("trommel:")})  # jeder Schlag, den im Bild jemand macht


def spiele(a):
    s = 60 / a["tempo"]; t0 = a["start"] * s if "start" in a else 0.25; spuren = []
    if "runden" in a: folge(a)
    runden = a.get("runden", [a])
    for r in runden:
        t = r["start"] * s if "start" in r else 0.25; r["spieler"] = []; lang = max(b + d for b, _, d, _ in r["phrase"]) * s
        if a.get("puls"): lang = np.ceil(round(lang / s, 3)) * s
        for wer in range(4):
            fehler = {n: (c, ms) for n, c, ms in r["fehler"]} if wer == r["falsch"] else {}; spur = []
            for i, (b, midi, d, st) in enumerate(r["phrase"]):
                c, ms = fehler.get(i, (0, 0))
                spur.append((t + b * s + ms / 1000, schlag(st, i) if a["klang"] == "trommel" else ton(a["klang"], midi, d * s, st, c)))
            spuren.append(spur); r["spieler"].append([round(t, 4), round(t + lang, 4)]); t += r["raster"] * s if "raster" in r else lang + (0 if a.get("puls") else a["pause"])
    N = int(round(a["laenge"] * s * SR)) if "laenge" in a else int((t + 1.6) * SR); mix = np.zeros((N, 2)); trocken = []
    def dazu(ziel, wann, x, g=1.0):
        k = int(round(wann * SR)); n = min(len(x), len(ziel) - k); ziel[k:k + n] += x[:max(0, n)] * g
    for wer, spur in enumerate(spuren):
        m = np.zeros(N); [dazu(m, w, x) for w, x in spur]; trocken.append(m); p = (-0.25, 0.25)[wer % 2]
        mix += m[:, None] * [np.sqrt((1 - p) / 2), np.sqrt((1 + p) / 2)]
    if a.get("puls"):
        m = np.zeros(N); [dazu(m, t0 + i * s, schlag(0.35, 0, "sidestick_Main_vl2_rr1")) for i in range(int(round((t - t0) / s)))]; mix += m[:, None] * 0.7
    m = np.zeros(N)
    for b in (b for g in a.get("groove", []) for b in range(*g)): dazu(m, b * s, schlag(0.28, b, "sidestick_Main_vl2_rr1") if b % 2 else schlag(0.34, b // 2, "low_ns_Main_vl2"))
    for b, k, midi, d, st, c in a.get("extra", []):
        art, _, was = k.partition(":")
        if art == "datei": x, sr = lade(ROH.parent.parent / "public" / "sfx" / was); x = soxr.resample(x, sr, SR); x = x / np.abs(x).max() * db(-6) * st
        else: x = schlag(st, 0, was or None) if art == "trommel" else ton(art, midi, d * s, st, c)
        dazu(m, b * s, x)
    mix += m[:, None] * np.sqrt(0.5)
    # kleiner Raum: kurzer, dunkler Nachhall, links und rechts verschieden
    r = np.random.default_rng(3); n = int(0.35 * SR); h = r.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 14)[:, None]
    h = np.apply_along_axis(lambda y: np.convolve(y, np.ones(9) / 9, "same"), 0, h); h /= np.sqrt((h ** 2).sum(0)); L = N + n
    mix += np.fft.irfft(np.fft.rfft(mix, L, axis=0) * np.fft.rfft(h, L, axis=0), L, axis=0)[:N] * db(-15)
    mix *= db(-12 - pyloudnorm.Meter(SR).integrated_loudness(mix)); g = db(-4)  # über -4 dB weich begrenzen, Spitze unter -1 dB
    laut = np.abs(mix) > g; mix[laut] = np.sign(mix[laut]) * (g + (db(-1.2) - g) * np.tanh((np.abs(mix[laut]) - g) / (db(-1.2) - g)))
    return mix, trocken, runden


def pruefe(a, trocken, runden):
    """Misst im fertigen Ton nach: Der Falsche liegt so weit daneben wie bestellt, alle anderen stimmen."""
    s = 60 / a["tempo"]; schlimm = 0
    for nr, m in enumerate(trocken):
        r, wer = runden[nr // 4], nr % 4; bestellt = {n: (c, ms) for n, c, ms in r["fehler"]}
        for i, (b, midi, d, _) in enumerate(r["phrase"]):
            c, ms = bestellt.get(i, (0, 0)) if wer == r["falsch"] else (0, 0); soll = r["spieler"][wer][0] + b * s + ms / 1000
            if a["klang"] == "trommel":
                w = np.sqrt(np.mean(m[int((soll - 0.02) * SR):][:2400].reshape(-1, 48) ** 2, 1)); v = w[:12].mean(); ab = abs(float(np.argmax(w > v + 0.3 * (w.max() - v))) - 20); ok = ab < 6  # 1-ms-Stücke, v = Nachklang davor
            elif d * s > 0.25:
                k = int((soll + 0.09) * SR); hz = librosa.midi_to_hz(midi + c / 100); ab = abs(1200 * np.log2(hoehe(m[k:k + int((d * s - 0.1) * SR)], SR, hz) / hz)); ok = ab < (2 if a["klang"] == "ukulele" else 6)  # Ukulele: 2 Hz Fehler sind nur 8 Cent, da muss der Rest genau sitzen
            else: continue
            schlimm = max(schlimm, ab)
            if not ok: raise SystemExit(f"Runde {nr // 4 + 1}, Spieler {'ABCD'[wer]}, Ton {i + 1}: {ab:.1f} daneben (cent bzw. ms)")
    return schlimm


if __name__ == "__main__":
    a = json.loads(Path(sys.argv[1]).read_text("utf8")); mix, trocken, runden = spiele(a); ab = pruefe(a, trocken, runden); ziel = Path(sys.argv[2])
    sf.write(ziel, mix, SR, subtype="PCM_16"); ziel.with_suffix(".zeiten.json").write_text(json.dumps({"dauer": round(len(mix) / SR, 3), "tempo": a["tempo"], "schluss": a.get("schluss"), "finale": a.get("finale"), "klopf": a.get("klopf"), "runden": [{k: r[k] for k in ("start", "raten", "aufloesung", "richtig", "ende", "spieler", "falsch", "phrase", "fehler") if k in r} for r in runden]}))
    print(f"{ziel.name}: {len(mix) / SR:.1f} s, {pyloudnorm.Meter(SR).integrated_loudness(mix):.1f} LUFS, Spitze {20 * np.log10(np.abs(mix).max()):.1f} dB, größte ungewollte Abweichung {ab:.1f}")
