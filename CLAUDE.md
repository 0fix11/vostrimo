# Vostrimo (großes Projekt)

KI-Agenten erstellen YouTube Shorts für einen Kanal mit Musik-Challenges: Idee, Skript, Stimme, Bild, Schnitt, Upload und Auswertung. ofix gibt frei. Der Motor stammt aus dem ersten Kanal (`C:/Claude/Hypnocash`), Thema und Stil sind eigen.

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
- Tägliche Arbeit macht Gemini & Co. auf GitHub, Claude Code baut nur und schaut einmal pro Woche drüber. Ganze Videos rendert GitHub, der PC nur Prototypen, wenn ofix es sagt.
- Nie dasselbe Video wie auf einem anderen Kanal, keine Reposts fremder Inhalte. Musik und Bilder nur mit Lizenz. Beispielvideos nur zum Lernen, nie ins Repo.
- Realistisch wirkende KI-Inhalte auf YouTube als „veränderte oder synthetische Inhalte“ kennzeichnen.
- Schlüssel liegen nur in `.env`, `secrets/` und GitHub-Secrets. ofix trägt sie selbst ein (`node ~/.claude/skills/neuer-kanal/scripts/kanal.mjs verbinden Vostrimo`).
- KI-Anfragen sind mit den anderen Kanälen geteilt (ein Konto pro Anbieter): sparsam testen.
- Vor jedem Push `git pull --rebase --autostash`, nur eigene Dateien committen. GitHub-Läufe pushen selbst nach main.
- `.venv-cb` und `.venv-tts` sind Verknüpfungen auf den ersten Kanal. Vor dem Löschen des Ordners erst `cmd //c rmdir .venv-cb` und `cmd //c rmdir .venv-tts`, sonst löscht man dort mit.

## Analyst
`pipeline/analyst.ts` läuft täglich auf GitHub und schreibt `agents/audience/<abteilung>.md` (ideas, story, voice, video, music). Jede Sitzung liest vor der Arbeit die Datei ihrer Abteilung.

## Skills (immer verwenden)
- Video, Animation, Figuren: `remotion-best-practices`, `motion-design`, `character-rigging`, `svg-character-animation`, `editing-montage`, `shot-composition`
- Stimme: `performance-direction`, `resemble-chatterbox`, `kokoro-tts`
- Musik und Ton: `music-supervision-scoring`
- Skript: `storytelling-and-narrative`, `hook-writer`, `short-form-video-script`
