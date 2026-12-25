# Vostrimo (großes Projekt)

Baut jeden Tag ein YouTube Short mit einer Musik-Challenge (vier gleiche Tiere, eines spielt falsch), ohne KI: Ein Programm rechnet jede Folge aus. ofix gibt frei. Freigabe, Plan, Hochladen und Reservierung stammen vom ersten Kanal (`C:/Claude/Hypnocash`), der Rest ist eigen.

## Erst lesen
- `docs/EINRICHTUNG.md`: wie weit die Einrichtung ist. Solange dort etwas offen ist: Skill `neuer-kanal` laden und dort weitermachen.
- `config/kanal.json`: Steckbrief (Thema, Stil, Figuren). YouTube-Name, Handle und Kanal-ID stehen nur in `secrets/kanal.json`
- `docs/KONZEPT.md`: Thema, Stil, Maßstab für gute Videos, Entscheidungen
- Notizen und Lektionen: `C:/Claude/Claude_Vault/Vostrimo/`

## Regeln
- „Vostrimo“ ist nur der interne Codename: nie im Kanalnamen, in Titeln, Beschreibungen oder Metadaten.
- **Der YouTube-Name kommt nie ins Repo** (ofix, 24.12.2026): nicht in Dateien, Commit-Texte, Releases oder Protokolle der GitHub-Läufe, auch keine Video-Links, Video-IDs und fertigen Videotitel. Niemand soll vom Repo auf den Kanal kommen.
- Das Repo ist öffentlich: keine echten Namen, Mails, Adressen, Schlüssel. ofix heißt hier „ofix“. Videos nur verschlüsselt (`VIDEO_KEY`).
- Ohne ofix' Freigabe wird nichts gepostet. Freigabe läuft über die gemeinsame Freigabe-Seite (Code in `C:/Claude/Hypnocash/freigabe/`, Adresse im Vault `Hypnocash/Freigabe-Seite.md`).
- Tägliche Arbeit macht GitHub, Claude Code baut nur und schaut einmal pro Woche drüber. Ganze Videos rendert GitHub, der PC nur Prototypen und Probeläufe.
- Nie dasselbe Video wie auf einem anderen Kanal, keine Reposts fremder Inhalte. Musik und Bilder nur mit Lizenz. Beispielvideos nur zum Lernen, nie ins Repo.
- Realistisch wirkende KI-Inhalte auf YouTube als „veränderte oder synthetische Inhalte“ kennzeichnen.
- Schlüssel liegen nur in `.env`, `secrets/` und GitHub-Secrets. ofix trägt sie selbst ein (`node ~/.claude/skills/neuer-kanal/scripts/kanal.mjs verbinden Vostrimo`).
- Vor jedem Push `git pull --rebase --autostash`, nur eigene Dateien committen. GitHub-Läufe pushen selbst nach main.
- `.venv-cb` und `.venv-tts` sind Verknüpfungen auf den ersten Kanal. Vor dem Löschen des Ordners erst `cmd //c rmdir .venv-cb` und `cmd //c rmdir .venv-tts`, sonst löscht man dort mit.

## Aufbau
| Datei | Aufgabe |
|---|---|
| `pipeline/plan.ts` (`plan.yml`, täglich) | füllt `docs/IDEEN.md` auf 8 Tage auf |
| `pipeline/folge.ts` (`video.yml`) | rechnet eine Folge aus (Hüte, Melodien, wer falsch liegt), baut Ton und Bild, `runs/<id>/final.mp4` |
| `pipeline/arten.ts` | Tierarten: Instrument, Art der Challenge, Tonlage, Hüte, die nicht passen |
| `pipeline/klang.py`, `pipeline/toene/` | Ton aus echten Aufnahmen, misst sich selbst nach, legt den Ablauf in Schlägen fest |
| `video/band/` | Bild: `Band.tsx` Figuren und Hüte, `Buehnen.tsx` Orte und Taktgeber, `Folge.tsx` Ablauf |
| `pipeline/geheim.ts`, `config/texte.json` | Ver- und Entschlüsseln. YouTube-Titel und Beschreibung ändern: `secrets/texte.json`, dann `npx tsx pipeline/geheim.ts zu secrets/texte.json config/texte.json` |
| `pipeline/analyst.ts` (`analyst.yml`, täglich) | YouTube-Zahlen, Vergleich der Tierarten, verschlüsselt in `data/analyst.json` (lesen: `npx tsx pipeline/geheim.ts auf data/analyst.json`) |
| `nightly.yml`, `upload.yml` | hält die Produktion am Laufen (`ketten` und `vorrat` = Tage im Voraus in `config/schedule.json`), lädt nach der Freigabe hoch |

**Neue Tierart:** Figur in `Band.tsx`, Ort mit eigenem Taktgeber in `Buehnen.tsx`, Eintrag in `arten.ts`, Aufnahmen des Instruments in `pipeline/toene/`. Danach drei Folgen mit verschiedener `--saat` auf dem PC ansehen.

**Freigabe-Wünsche abarbeiten:** `gh release view <tag> --json body -q .body > runs/wunsch.json`, dann `npx tsx pipeline/geheim.ts auf runs/wunsch.json` und `needsClaude` lesen. Code ändern, pushen, dann `gh workflow run video.yml -f revise=<tag>` (dieselbe Folge neu gerendert) oder zusätzlich `-f neu=true` (andere Melodien und Hüte).

## Skills (immer verwenden)
- Video, Animation, Figuren: `remotion-best-practices`, `motion-design`, `character-rigging`, `svg-character-animation`, `editing-montage`, `shot-composition`
- Musik und Ton: `music-supervision-scoring`
- Texte im Bild und YouTube-Titel: `hook-writer`
