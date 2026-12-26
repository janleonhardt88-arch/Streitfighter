# Streitfighter · Familienkrach

[Spiel starten](../../06_private/Streitfighter/Streitfighter.html) · [Figuren](../../06_private/Streitfighter/Figuren.html) · [Konzept](../../06_private/Streitfighter/Konzept/Spielidee.md)

Die HTML-Datei enthält das komplette Spiel. Auf Android lokal im Browser öffnen und das Handy quer halten. Zuerst DU oder CPU antippen, dann die gewünschte Figur. Auf dem PC steuern die Pfeile, A und S. Escape pausiert. Das Intro ist überspringbar. Ohne Konto, Netzwerk, Kamera und Mikrofon. Die familiären Bilder bleiben aus Git heraus.

## Stand 26.12.2026

Einzelduell gegen die CPU. 45 Sekunden, zwei Stärken, Revanche mit Punktestand. Gemini hat die zwölf Figurenbilder gezeichnet. Die beweglichen Figuren verwenden Gesichter daraus und vereinfachte, im Canvas gezeichnete Körper. Keine komplette Folge handgezeichneter Sprites. Das Zimmer ist die lokale Filmvorlage. Nach dem ersten Tippen läuft das animierte Doppel-J aus Mähnen-Galopp (2,15 s). Die zwölf Logoteile kommen aus ../03.48_Blechderby/intro/jaja-games.png. Der frühere Flow-Entwurf bleibt im lokalen Konzeptordner. Die Auswahl spielt eine eigene Fanfare mit 144 BPM, die Arena ein eigenes 156-BPM-Stück. Beide entstehen lokal in Node. Microsoft Hedda spricht Omas Ruf.

## Lokaler Bau

Mit Node und FFmpeg im Projektordner zunächst prepare.ps1 ausführen, dann node build.cjs. Der Build benötigt die lokalen Originale in 06_private und schreibt die eigenständigen Dateien dorthin. Die nicht versionierten Medien im Ordner assets sind nur für den Bau nötig.

## Prüfung und Vorhersage

Export 07B2B13C. Wechsel von der Auswahl in die Arena, Pause und Rückkehr zur Auswahl mit den Zuständen beider Audiospuren geprüft. node test.cjs spielt im stummen Chrome mit 844 × 390 und Touchereignissen Auswahl, Spezialattacke, eine ganze Runde, Revanche, Pause und zwei Finger. node specials.cjs prüft die zwölf Treffer und den Löffelkonter. node simulation.cjs vergleicht einfache Eingaben. Regressionstest für schnelle Duelle: Stillstand mit immer demselben Angriff darf nicht fast alle Runden gewinnen. Bei der ersten Probe gelangen 117/120 lockere Siege, nach dem CPU-Konter nur 35/120. Auch den Bereich zwischen Nah- und Fernkampf testen. Ein zu hoher Sockenschuss verfehlte Gegner genau auf Startdistanz. Beide Korrekturen wurden unabhängig nachgeprüft.

Vorhersage für die menschliche Probe: Jan findet die Spezialattacke ohne Anleitung und versucht nach einem reflektierten Schuss selbst den Kochlöffel. Noch offen sind die tatsächliche Android-Dateiöffnung, die Daumenposition, der musikalische Eindruck und die Verständlichkeit der synthetischen Stimme. Bisher nur stumm getestet.

