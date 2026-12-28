# Streitfighter · Familienkrach

[Im Browser spielen](https://janleonhardt88-arch.github.io/Streitfighter/)

[Auf dem Handy installieren oder als HTML speichern](https://janleonhardt88-arch.github.io/Streitfighter/Streitfighter.html#install)

Beim ersten Besuch online bleiben, bis der Installationsdialog die Offline-Bereitschaft zeigt. Die App startet im Querformat. Im mobilen Browser fordert der erste Tipp ins Spiel Vollbild an.

[Spiel herunterladen](Streitfighter.html) und die gespeicherte HTML-Datei im Browser öffnen. Auf Android das Gerät quer halten. Alle Medien sind eingebettet. Die Einzelspielermodi laufen ohne Netz, Kamera und Konto.

## WLAN-Duell für zwei Handys

1. Beide öffnen dieselbe Spielversion im gleichen WLAN und wählen nach **Push to Start** unten **WLAN · QR**.
2. Handy 1 erstellt die Partie. Handy 2 wählt **Beitreten** und scannt die Einladung.
3. Handy 1 tippt auf **Antwort scannen** und liest den Antwortcode von Handy 2.
4. Beide wählen je eine freie Figur. Handy 1 wählt die Arena. Zum Start drücken beide **Bereit**. Für die nächste Runde oder eine Revanche bestätigen wieder beide.

Die Kamera liest nur die Codes auf dem Gerät. Der Browser benötigt Kamerazugriff und gegebenenfalls Zugriff auf das lokale Netzwerk. Wenn der Browser keine QR-Erkennung anbietet, liest das eingebettete [jsQR 1.4.0](vendor/jsQR-LICENSE.txt) die Bilder lokal. Bei Kameraproblemen mit der Kamera-App den QR-Text kopieren und im Spiel einfügen. Die Codes enthalten temporäre Verbindungsdaten und sind nur für den Mitspieler gedacht.

Die Handys tauschen Eingaben und Spielstände direkt über WebRTC aus. Es gibt keinen Vermittlungsserver. Gastnetze mit gesperrtem Geräteverkehr eignen sich nicht. Bei einer Unterbrechung pausiert der Kampf. Nach Verbindungsabbruch erstellt ihr eine neue Partie.

## Spielen

Jede Figur hat für ihren aufgeladenen Angriff acht eigene, mit Gemini gezeichnete Posen. Projektile, Treffer und Kabel folgen der laufenden Partie.

Das kleine Arenabild öffnet die drei bewegten Vorschauen. **Training** auf dem großen Porträt startet ohne Zeitlimit. Über **Block** wechselst du zwischen einem stillen und einem verteidigenden Gegner. **Reset** stellt Abstand und Lebenspunkte wieder her. Die Pause führt zurück zur Figurenwahl.

**Spezial kurz tippen** löst die bisherige Attacke aus. **Spezial bis zum goldenen Ring halten** lädt den stärkeren Angriff. Das dauert 0,42 Sekunden. Dann loslassen oder bis zur automatischen Auslösung bei 0,65 Sekunden halten. Währenddessen bist du angreifbar. Die aufgeladene Variante braucht danach 0,85 Sekunden länger, bis sie wieder bereit ist.

| Figur | Aufgeladener Move | Wirkung |
| --- | --- | --- |
| Oma | Doppelwelle | Zweiter Schuss auf Kniehöhe |
| Opa | Löffeldonner | Bodenwelle und längere Parade |
| Melanie | Dreifachkick | Dritter Scherenkick |
| Matze | Rückschlag | Der Schal trifft beim Zurückschwingen erneut |
| Emilia | Doppelmond | Zweiter Blitz zielt erneut auf den Gegner |
| Davi | Sprungrolle | Der Angriff führt im Bogen über niedrige Geschosse |
| Henry | Stromstoß | Zusätzlicher Impuls nach dem Einholen |
| Filipa | Blitzlicht | Größere Reichweite und Deckungsbruch |
| Marvin | Doppelpass | Flacher zweiter Ball |
| Chrissi | Fotofinish | Längerer Sprint, mehr Schaden und Rückstoß |
| Jan | Nebelfeld | Breitere Wolke, längere Betäubung |
| Lupi | Doppelpfütze | Zweite Falle weiter vorn |

Nach jeder Runde siehst du Treffer, Blocks und die längste Trefferfolge. Im WLAN könnt ihr über **Neu wählen** ohne weiteren QR-Scan die Figuren wechseln. Im Familiencup werden die Gegner schrittweise aufmerksamer. Für jede Figur, die den Cup gewinnt, erscheint ein Stern im Auswahlbild. Sterne und die Toneinstellung bleiben im jeweiligen Browser gespeichert, sofern lokaler Speicher verfügbar ist.

[Emilia gegen Henry](https://janleonhardt88-arch.github.io/Streitfighter/Streitfighter.html#kabel) startet mit diesem Paar in der Auswahl. Tippe auf **Duell**. Henrys Kabel zieht dich bei einem Treffer zu ihm. Wenn du am Boden vom Gegner weg hältst, prallt das Kabel ab. In der Nähe kannst du sofort mit **Stark** kontern.

Das Doppel-J leitet in eine Küchenszene über. Auf **PUSH TO START** tippen und über **DU** und **CPU** die Figuren wählen. Oben wechselt ein Tipp auf den Ortsnamen die Arena. **Duell** spielt bis zu zwei Rundensiegen. Im **Familiencup** warten drei verschiedene Gegner und alle drei Schauplätze. Wer ein Duell verliert, darf es wiederholen.

| Aktion | Handy | Tastatur |
| --- | --- | --- |
| Gehen und blocken | Pfeile, zurück für Deckung | ← → |
| Springen | ▲ | ↑ |
| Schneller Hieb | HIEB | A |
| Schwerer Schlag | STARK | D |
| Spezial | SPEZIAL, halten zum Ausholen | S |
| Lupi · Fuchsschwall | Zweimal zurück, dann SPEZIAL | ← ← S oder → → S |
| Pause | II | Esc |

**Melanies Pilates-Wirbel** rollt bis zum Gegner und trifft mit zwei Scherenkicks für 9 und 14 Schaden. Gegen die Kicks hilft Deckung. Aus großer Entfernung kann die Rolle zu kurz ausfallen.

**Emilias Mondstein** durchbricht die Deckung, trifft für 34 Schaden und ist nach 2,15 Sekunden wieder bereit. Emilias Hieb macht 11 Schaden, ihr starker Schlag 22.

**Lupis Fuchsschwall** schießt drei weiße Schaumspritzer aus dem Fuchstuch. Zweimal schnell vom Gegner weg tippen, dann sofort Spezial drücken. Jeder Spritzer macht 9 Schaden. Nach 4,6 Sekunden ist Spezial wieder verfügbar. Ohne die Kombination bleibt es bei der Pipi-Attacke.

Nach einem erfolgreichen Hieb direkt Spezial drücken. Beim Ausholen kann man mit einem Schritt zurück antäuschen. Opas Löffel schickt Geschosse zurück. Chrissis Endspurt durchbricht die Deckung. Die beiden Punkte über jedem Lebensbalken zählen die Rundensiege.

## Entwicklung

Mit Node 24 baut `node build.cjs` die HTML-Datei aus [game.htm](game.htm) und [stages.js](stages.js). Ohne private Arbeitsordner werden Grafiken und Ton aus dem eingecheckten Export übernommen. Daher die HTML-Datei beim Bearbeiten des Quellcodes behalten. Die [Justierung der Posen](poses.json) gehört zum Build.

Der lokale Medienbau bei Jan verwendet die getrennt aufbewahrten Originale. Mit den installierten Windows-Stimmen und FFmpeg zuerst `prepare.ps1`, dann `node sprites.cjs` und `node build.cjs --originals` ausführen. Die Spielgrafik verwendet 24 Gemini-Bögen mit je acht vollständigen Figurenzeichnungen. Die beiden neuen Landschaften entstehen lokal im Canvas. Das JaJa-Games-Logo stammt aus der freigegebenen Markenfassung 1.0, die Animation aus Mähnen-Galopp. Die beiden Musikstücke entstehen in [Kuechenkrach.cjs](Kuechenkrach.cjs).

## Prüfen

- `node training-test.cjs` prüft alle Figuren in der Auswahl, Arenawechsel, Laden, Training, Deckung und Reset.

- `node cable-test.cjs` prüft den Kabelzug bei 105, 336 und 337 Einheiten und speichert die Kontaktphasen in `qa/`. `node lan-test.cjs --cable` vergleicht dieselben Abstände in zwei direkt verbundenen Chrome-Instanzen.

- `node lan-test.cjs` verbindet zwei Chrome-Instanzen über WebRTC und liest die QR-Bilder mit simulierten Kameras. Die native QR-Erkennung ist im Test deaktiviert, damit beide Scans jsQR verwenden.
- `node test.cjs` prüft das Spiel in Chrome auf Windows mit simuliertem Touch und stummgeschalteter Ausgabe. Ein Durchlauf spielt ein Duell bis zum ersten Rundenergebnis. Der anschließende Cup-Test setzt die Lebenspunkte für die Prüfung der Übergänge gezielt auf null.
- `node edges.cjs` prüft die sechs Arenaränder und zeichnet die Kontaktbilder von Marvin und Lupi auf.
- `node specials.cjs` prüft Treffer aller zwölf Figuren und den Kochlöffelkonter.
- `node simulation.cjs` vergleicht einfache Eingabemuster auf beiden Schwierigkeitsstufen. Einfache Routinen allein sind kein Beleg für den Spielspaß.

Das Spiel enthält gezeichnete Familienfiguren und läuft auch offline.
