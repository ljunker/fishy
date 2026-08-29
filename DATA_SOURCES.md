# Fachliche Datengrundlage

## Vorkommen und Namen

Die Artenauswahl und wissenschaftlichen Namen wurden gegen die **Rote Liste der Süßwasserfische und Rundmäuler Hamburgs
2026** der Hamburger Umweltbehörde geprüft, insbesondere Tabelle 2 auf den Druckseiten 11–12 und das Artenverzeichnis
auf den Seiten 104–105.

- „Brassen“ wird entsprechend der aktuellen Hamburger Liste als **Blei (Brassen)** geführt.
- „Rotauge“ wird als Synonym in **Plötze (Rotauge)** erhalten.
- Die im Konzept genannte „Flussgrundel“ ist in der Hamburger Liste 2026 nicht als etablierte Art enthalten. Sie wurde
  durch die etablierte **Strandgrundel (Pomatoschistus microps)** ersetzt.
- Die Binnenform von *Salmo trutta* bleibt nutzerverständlich als **Bachforelle** bezeichnet; die Behörde führt das
  Taxon als „Forelle“.

## Sichtbare Merkmale

Die Fragen und Merkmalsprofile orientieren sich am **Grafischen Bestimmungsschlüssel für die Süßwasserfische
Deutschlands** von Stahl, Brunken, Geiger und Herder (2025), Abschnitte 3.1 und 3.2 auf den Seiten 6–31.

Aufgenommen wurden nur Merkmale, die am äußeren Erscheinungsbild beurteilt werden können. Saisonale Färbungen,
Geschlechtsmerkmale und typische statt tatsächlich beobachtbare Körpergrößen wurden nicht verwendet. Die Boolean-Profile
bilden diagnostische Merkmalskombinationen adulter Tiere ab; individuelle Abweichungen bleiben möglich. Deshalb
kennzeichnet die Oberfläche das Ergebnis ausdrücklich als Bestimmungshilfe.

Die maschinenlesbaren Quellen und Seitenverweise stehen in `src/data/sources.json`, `questions.json` und bei jeder Art
in `fish.json`. `npm run data:report` weist Umfang und identische Merkmalsprofile automatisch aus.

Die ausführlichen Ergebnisbeschreibungen in `src/data/fish-details.json` fassen die äußerlich erkennbaren Merkmale
dieser Datengrundlage in nutzerfreundlicher Sprache zusammen. Sie werden getrennt von der binären Merkmalsmatrix
gepflegt und vollständig gegen die 30 Arten validiert.

## Bilder und Lizenzen

Jede Art besitzt ein lokal gespeichertes Foto aus Wikimedia Commons. Die zugehörigen Urheber-, Lizenz- und Quelldaten
stehen in `src/data/images.json` und werden unmittelbar unter dem jeweiligen Bild angezeigt. `npm run images:refresh`
lädt die Bilder und ihre aktuellen Commons-Metadaten reproduzierbar neu. Die lokale Kopie sorgt dafür, dass auch die
Ergebnisbilder nach dem ersten App-Aufruf offline verfügbar sind.
