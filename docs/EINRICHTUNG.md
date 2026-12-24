# Einrichtung Vostrimo

Stand der geführten Einrichtung (Skill `neuer-kanal`). Jeder Chat liest das zuerst und macht beim ersten offenen Schritt weiter.

- [x] 1 Projektordner (2026-12-24)
- [x] 2 Thema und Zielgruppe (2026-12-24)
- [x] 3 Beispielvideos auswerten (2026-12-24, KONZEPT §2)
- [x] 4 Stil, Figuren, Name, Stimme, Musik (2026-12-24, keine Stimme)
- [x] 5 Prototyp (2026-12-24, ganzes Video „passt gut“, Maßstab in KONZEPT §4)
- [x] 6 YouTube-Kanal (2026-12-24, Bild, Banner und Text sind online)
- [x] 7 GitHub, Schlüssel, YouTube-Login (2026-12-24, Zeitpläne sind aus)
- [ ] 8 Freigabe-Seite
- [ ] 9 Stil in die Automatik übertragen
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
- Schritt 8: Freigabe-Seite ist mit beiden Kanälen hochgeladen (24.12.2026, Prüfsumme gleich, alte Einstellungen erhalten), Token laut ofix angehakt. Offen: ofix meldet sich an, wählt oben „Vostrimo“ und sieht einen leeren Plan ohne Fehlermeldung.
- **Vor dem ersten Hochladen (Schritt 9, Pflicht):** Der Motor schreibt noch Video-Links, Video-IDs und Titel öffentlich ins Repo und in die Lauf-Protokolle (`upload.yml`, `video.yml`, `analyst.yml`, `pipeline/yt-cli.ts`, `pipeline/analyst.ts`, `docs/IDEEN.md`, `data/analyst.json`, Release-Texte). Das verrät den Kanal. Erst verschlüsseln oder weglassen, dann hochladen.
- Kanalbilder: Vorlagen in `runs/branding/`, gebaut aus `video/band/Kanalbild.tsx`.
- Zum Nachbauen von Schritt 5: Aufgabe `stories/runden/katzen-dach.json`, Ton `pipeline/klang.py` (legt auch Ablauf und Taktschläge fest), Bild `video/band/Folge.tsx` (Einstieg `out/qa/band-entry.tsx`, nur lokal; Bild stumm rendern, Ton mit ffmpeg dazu, zusammen unter 2 Minuten). Klänge: VCSL (CC0) in `assets-roh/`, nur lokal.
