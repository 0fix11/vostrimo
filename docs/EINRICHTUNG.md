# Einrichtung Vostrimo

Stand der geführten Einrichtung (Skill `neuer-kanal`). Jeder Chat liest das zuerst und macht beim ersten offenen Schritt weiter.

- [x] 1 Projektordner (2026-12-24)
- [x] 2 Thema und Zielgruppe (2026-12-24)
- [x] 3 Beispielvideos auswerten (2026-12-24, KONZEPT §2)
- [x] 4 Stil, Figuren, Name, Stimme, Musik (2026-12-24, keine Stimme)
- [x] 5 Prototyp (2026-12-24, ganzes Video „passt gut“, Maßstab in KONZEPT §4)
- [x] 6 YouTube-Kanal (2026-12-24, Bild, Banner und Text sind online)
- [x] 7 GitHub, Schlüssel, YouTube-Login (2026-12-24, Zeitpläne sind aus)
- [x] 8 Freigabe-Seite (2026-12-24, ofix sieht beide Kanäle)
- [x] 9 Stil in die Automatik übertragen (2026-12-24, ohne KI, Plan für 8 Tage steht)
- [ ] 10 Erstes automatisches Video
- [ ] 11 Dauerbetrieb einschalten
- [ ] 12 Erste Woche

## Entscheidungen von ofix
| Datum | Was |
|---|---|
| 2026-12-24 | Codename: Vostrimo (frei erfunden, vor dem ersten Hochladen eingeführt). Der YouTube-Name steht nie im Repo, nur in `secrets/kanal.json`. |
| 2026-12-24 | Thema: Challenge-Kanal, musikalisches Geschick wird geprüft. Alle Arten werden ausprobiert (Rhythmus, Ton treffen, Gehör, Erraten), was am besten läuft, wird häufiger gepostet. |
| 2026-12-24 | Stilwunsch für Schritt 4: süßer Tierchen-Stil, Machart wie Vorbild 4, Hauptvorbild ist Nr. 5 („Genau sowas“) (Links im Vault, Vostrimo/Vorbilder.md). |
| 2026-12-24 | Figuren: pro Video nur EINE Tierart (alle Musiker gleich, nur mit anderem Hut o. Ä.), im nächsten Video eine andere Tierart. |
| 2026-12-24 | Drei Stil-Entwürfe abgelehnt („alle 3 kacke“): glänzend mit Babyaugen, dicke Ränder mit Knopfaugen, Bastelkarton. Maßstab bleibt Vorbild 5 („Genau sowas“). |
| 2026-12-24 | Stil bestätigt („Ist gut“), Gesichter fröhlich statt müde („schaun traurig aus“ → „passt“). |
| 2026-12-24 | Kanalname gewählt (nur in `secrets/kanal.json`). |

## Offen / wartet auf
- **Freigabe-Seite neu hochladen (vor Schritt 10, nur mit ofix' Ja):** Sie muss Titel, Links und Zahlen dieses Kanals entschlüsseln. Änderung liegt in `C:/Claude/Hypnocash/freigabe/worker.js` (Funktion `offen`), geprüft, noch nicht hochgeladen. Bis dahin zeigt sie Videos ohne Titel.
- Schritt 10: `gh workflow run video.yml -R 0fix11/vostrimo -f date=<TT.MM.> -f slot=1` (nächster freier Plan-Eintrag), danach streng prüfen.
- Kanalbilder: Vorlagen in `runs/branding/`, gebaut aus `video/band/Kanalbild.tsx`.
- Maßstab nachbauen: Aufgabe `stories/runden/katzen-dach.json`. Probefolge auf dem PC (etwa 90 s): `npx tsx pipeline/folge.ts --film "Folge 001 Katzen" --run runs/probe`.
