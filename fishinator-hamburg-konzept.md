# Fishinator Hamburg – Projektkonzept

## 1. Projektidee

**Fishinator Hamburg** ist eine kleine Anwendung zur Bestimmung von Fischen nach dem Prinzip von Akinator.

Der Benutzer denkt an einen Fisch, den er gesehen oder gefangen hat, und beantwortet ausschließlich **Ja/Nein-Fragen**
zu sichtbaren Merkmalen.

Die Anwendung versucht, den Fisch mit möglichst wenigen Fragen zu bestimmen.

Der Fokus der ersten Version liegt auf **Fischarten aus Hamburg und Umgebung**, insbesondere:

- Elbe und Hamburger Hafen
- Alster
- Bille
- Fleete und Kanäle
- Seen und Teiche im Hamburger Raum

Die Anwendung soll maximal etwa **20 Fragen pro Bestimmung** stellen.

---

## 2. Ziele

### MVP-Ziele

Die erste Version soll:

1. eine Auswahl typischer Hamburger Fischarten enthalten,
2. ausschließlich Ja/Nein-Fragen stellen,
3. nach jeder Antwort die Menge möglicher Fischarten verkleinern,
4. automatisch eine möglichst sinnvolle nächste Frage auswählen,
5. spätestens nach 20 Fragen einen Fisch oder eine kleine Auswahl wahrscheinlichster Fische nennen,
6. eine einfache und mobile-taugliche Oberfläche besitzen,
7. ohne Backend funktionieren können.

### Nicht-Ziele des MVP

Folgende Funktionen sind zunächst nicht notwendig:

- Bilderkennung
- KI-/LLM-Anbindung
- Benutzeraccounts
- Cloud-Synchronisierung
- Fangtagebuch
- GPS
- komplexe statistische Wahrscheinlichkeitsmodelle

---

# 3. Grundprinzip

Die Anwendung arbeitet nicht mit einem hart codierten Entscheidungsbaum.

Stattdessen werden:

- Fischarten,
- Merkmale,
- Fragen

als Daten gespeichert.

Beispiel:

```text
Frage:
Hat der Fisch dunkle senkrechte Streifen?

JA:
- Flussbarsch

NEIN:
- Zander
- Hecht
- Brassen
- Rotauge
- ...
```

Nach jeder Antwort werden unpassende Kandidaten entfernt.

Danach wird automatisch die Frage gewählt, welche die noch möglichen Fische möglichst gut aufteilt.

---

# 4. Benutzerablauf

## Start

Startseite:

```text
Fishinator Hamburg

Ich versuche deinen Fisch mit höchstens 20 Fragen zu bestimmen.

[Bestimmung starten]
```

---

## Fragerunde

Beispiel:

```text
Frage 4 von maximal 20

Hat der Fisch dunkle senkrechte Streifen?

[Ja]   [Nein]
```

Optional:

```text
Noch 12 mögliche Fischarten
```

Es soll bewusst keine Antwort wie:

- vielleicht
- weiß nicht
- eher ja
- eher nein

geben.

Die Anwendung basiert ausschließlich auf **Ja** und **Nein**.

---

## Ergebnis

Wenn nur noch eine Art übrig ist:

```text
Ich glaube, dein Fisch ist:

Flussbarsch
Perca fluviatilis

[Neu starten]
```

Falls nach 20 Fragen mehrere Kandidaten übrig sind:

```text
Ich bin mir nicht ganz sicher.

Am wahrscheinlichsten sind:

1. Flussbarsch
2. Kaulbarsch
3. Zander
```

---

# 5. Fischarten für das MVP

Die erste Version sollte ungefähr 25 bis 30 typische Arten enthalten.

Vorgeschlagene Startliste:

1. Flussbarsch
2. Zander
3. Hecht
4. Europäischer Aal
5. Rotauge / Plötze
6. Rotfeder
7. Brassen
8. Güster
9. Aland
10. Rapfen
11. Döbel
12. Gründling
13. Kaulbarsch
14. Karpfen
15. Schleie
16. Flunder
17. Stint
18. Finte
19. Dreistachliger Stichling
20. Schwarzmundgrundel
21. Flussgrundel
22. Bitterling
23. Steinbeißer
24. Europäischer Wels
25. Quappe
26. Karausche
27. Giebel
28. Ukelei
29. Moderlieschen
30. Bachforelle

Die Artenliste soll vollständig datengetrieben sein und später einfach erweitert werden können.

---

# 6. Merkmale

Jede Fischart besitzt eine Menge binärer Merkmale.

Beispiele:

```text
eel_like
flatfish
elongated
high_backed
silver
golden_or_olive
vertical_stripes
spots
red_fins
red_eye
barbels
large_mouth
visible_teeth
pike_snout
two_dorsal_fins
dorsal_fin_far_back
spiny_dorsal
strongly_forked_tail
wide_head
small_fish
```

Die Merkmale sollen nicht direkt im Programmcode verteilt werden.

Sie sollen zentral definiert werden.

---

# 7. Datenmodell

Eine einfache JSON-basierte Lösung reicht für das MVP.

## fish.json

Beispiel:

```json
[
  {
    "id": "perch",
    "name": "Flussbarsch",
    "scientificName": "Perca fluviatilis",
    "features": [
      "vertical_stripes",
      "red_fins",
      "large_mouth",
      "two_dorsal_fins",
      "spiny_dorsal",
    ]
  }
]
```

---

# 8. Fragenmodell

Fragen werden separat gespeichert.

## questions.json

```json
[
  {
    "id": "vertical_stripes",
    "text": "Hat der Fisch dunkle senkrechte Streifen?",
    "feature": "vertical_stripes"
  },
  {
    "id": "barbels",
    "text": "Hat der Fisch Bartfäden am Maul?",
    "feature": "barbels"
  },
  {
    "id": "eel_like",
    "text": "Ist der Fisch schlangenförmig?",
    "feature": "eel_like"
  }
]
```

Dadurch sind Fragen und Fischdaten voneinander getrennt.

---

# 9. Beispiel-Fragenpool

Die Anwendung sollte ungefähr 30 bis 50 mögliche Fragen besitzen.

Beispiele:

1. Ist der Fisch schlangenförmig?
2. Liegen beide Augen auf derselben Körperseite?
3. Ist der Körper sehr lang und schlank?
4. Ist der Körper auffällig hochrückig?
5. Ist der Fisch überwiegend silbern?
6. Ist der Fisch überwiegend goldbraun oder oliv?
7. Hat der Fisch dunkle senkrechte Streifen?
8. Hat der Fisch deutlich sichtbare Flecken?
9. Sind mehrere Flossen rot oder orange?
10. Hat der Fisch auffällig rote Augen?
11. Hat der Fisch Bartfäden am Maul?
12. Hat der Fisch ein auffällig großes Maul?
13. Sind deutlich sichtbare Fangzähne vorhanden?
14. Hat der Fisch ein langes, entenartiges Maul?
15. Hat der Fisch zwei deutlich getrennte Rückenflossen?
16. Sitzt die Rückenflosse sehr weit hinten am Körper?
17. Hat die Rückenflosse auffällige Stachelstrahlen?
18. Ist die Schwanzflosse stark gegabelt?
19. Ist der Kopf im Verhältnis zum Körper auffällig breit?
20. Ist der Fisch typischerweise kleiner als ungefähr 15 cm?
21. Hat der Fisch einen sehr langen Rückenflossensaum?
22. Ist der Körper fast vollständig schuppenlos?
23. Sind die Schuppen auffällig groß?
24. Ist das Maul nach oben gerichtet?
25. Ist das Maul deutlich nach unten gerichtet?
26. Ist der Bauch auffällig hell oder weiß?
27. Ist der Körper seitlich stark zusammengedrückt?
28. Wirkt die Haut schleimig und dick?
29. Hat der Fisch eine einzelne auffällige Rückenflosse?
30. Sind Rücken und Seiten stark marmoriert?

Die tatsächlichen Merkmale müssen später fachlich geprüft und gegebenenfalls korrigiert werden.

---

# 10. Entscheidungsalgorithmus

## Kandidatenmenge

Beim Start:

```text
candidates = alle Fischarten
```

Nach jeder Antwort wird gefiltert.

Beispiel:

```python
if answer is True:
    candidates = [
        fish for fish in candidates
        if fish.features[question.feature] is True
    ]
else:
    candidates = [
        fish for fish in candidates
        if fish.features[question.feature] is False
    ]
```

---

# 11. Auswahl der nächsten Frage

Es soll nicht einfach die nächste Frage aus einer Liste gestellt werden.

Die Anwendung soll die Frage auswählen, die die noch vorhandenen Kandidaten möglichst gleichmäßig teilt.

Beispiel:

```text
Noch 10 Fischarten.

Frage A:
JA:   5 Arten
NEIN: 5 Arten

Frage B:
JA:   1 Art
NEIN: 9 Arten
```

Frage A ist besser.

## Einfache Bewertungsfunktion

Für jede noch nicht gestellte Frage:

```text
yesCount = Anzahl Kandidaten mit Merkmal = true
noCount  = Anzahl Kandidaten mit Merkmal = false
```

Bewertung:

```text
score = abs(yesCount - noCount)
```

Die beste Frage hat den kleinsten Score.

Alternativ:

```text
score = min(yesCount, noCount)
```

Dann ist die Frage mit dem größten Score am besten.

Pseudo-Code:

```python
def choose_best_question(candidates, questions, already_asked):
    best_question = None
    best_score = -1

    for question in questions:
        if question.id in already_asked:
            continue

        yes_count = count(
            fish.features[question.feature] is True
            for fish in candidates
        )

        no_count = len(candidates) - yes_count

        score = min(yes_count, no_count)

        if score > best_score:
            best_score = score
            best_question = question

    return best_question
```

---

# 12. Abbruchbedingungen

Die Fragerunde endet, wenn eine der folgenden Bedingungen erfüllt ist.

## Genau ein Kandidat

```text
len(candidates) == 1
```

Ergebnis direkt anzeigen.

---

## Keine Kandidaten mehr

```text
len(candidates) == 0
```

Dann anzeigen:

```text
Ich konnte deinen Fisch leider nicht eindeutig bestimmen.

Möglicherweise war eine Antwort falsch oder die Art ist noch nicht in meiner Datenbank.

[Neu starten]
```

Später könnte hier ein Lernmechanismus eingebaut werden.

---

## 20 Fragen erreicht

Nach maximal 20 Fragen wird abgebrochen.

Falls mehrere Kandidaten übrig sind, werden diese als mögliche Treffer angezeigt.

---

# 13. Problem: identische Merkmalsprofile

Zwei Fischarten können bei allen verfügbaren Fragen dieselben Antworten besitzen.

Die Anwendung muss erkennen können, wenn keine Frage die Kandidaten weiter trennen kann.

Beispiel:

```text
Rotauge
Rotfeder
```

Falls keine ungestellte Frage mehr einen Unterschied erzeugt:

```text
Keine weitere eindeutige Bestimmung möglich.
```

Dann mehrere Kandidaten anzeigen.

---

# 14. Architektur

Für das MVP sollte die Anwendung möglichst einfach gehalten werden.

Empfohlene Struktur:

```text
fishinator/
├── src/
│   ├── data/
│   │   ├── fish.json
│   │   └── questions.json
│   │
│   ├── models/
│   │   ├── Fish
│   │   └── Question
│   │
│   ├── engine/
│   │   └── FishinatorEngine
│   │
│   ├── components/
│   │   ├── StartScreen
│   │   ├── QuestionScreen
│   │   └── ResultScreen
│   │
│   └── app
│
├── tests/
│   ├── engine
│   └── data
│
└── README.md
```

---

# 15. FishinatorEngine

Die komplette Spiellogik soll unabhängig von der UI implementiert werden.

Mögliche API:

```text
start()
answer(boolean)
getCurrentQuestion()
getRemainingCandidates()
getQuestionCount()
isFinished()
getResult()
reset()
```

Beispiel:

```python
engine = FishinatorEngine(fish, questions)

engine.start()

question = engine.get_current_question()

engine.answer(True)

question = engine.get_current_question()
```

Die Engine darf keine UI-Abhängigkeiten besitzen.

---

# 16. UI-Anforderungen

Die Oberfläche soll bewusst sehr minimal sein.

## Start Screen

- App-Name
- kurze Erklärung
- Button „Bestimmung starten“

## Question Screen

- Fortschritt, z. B. `Frage 6 / 20`
- große Frage
- großer Button `Ja`
- großer Button `Nein`
- optional Anzahl verbleibender Kandidaten

## Result Screen

- deutscher Fischname
- wissenschaftlicher Name
- optional später Bild
- Liste alternativer Kandidaten
- Button `Neu starten`

Die Anwendung soll auf Smartphones gut funktionieren.

---

# 17. Fachliche Datenqualität

Die Programmarchitektur und die Fischdaten sollen strikt getrennt sein.

Codex soll **keine erfundenen Fischmerkmale als wissenschaftlich korrekt behandeln**.

Die anfänglichen Daten können als Seed-Daten angelegt werden, müssen aber später fachlich überprüft werden.

Dafür sollte die Datenstruktur so gestaltet sein, dass Fischarten und Merkmale leicht korrigiert oder ergänzt werden
können.

---

# 18. Tests

## Engine Tests

Beispiele:

### Kandidaten werden korrekt gefiltert

```text
Given:
Barsch.vertical_stripes = true
Zander.vertical_stripes = false

When:
Antwort auf vertical_stripes = Ja

Then:
nur Barsch bleibt übrig
```

---

### Gestellte Fragen werden nicht wiederholt

Nach einer beantworteten Frage darf deren ID nicht erneut ausgewählt werden.

---

### Beste Frage wird ausgewählt

Testdaten:

```text
4 Fische

Frage A:
2x true
2x false

Frage B:
1x true
3x false
```

Erwartung:

```text
Frage A wird ausgewählt.
```

---

### Maximal 20 Fragen

Die Engine darf niemals mehr als 20 Fragen stellen.

---

### Keine Kandidaten

Wenn die Antwortfolge zu keinem Fisch passt, muss der Zustand sauber behandelt werden.

---

### Nicht mehr unterscheidbare Kandidaten

Wenn alle verbleibenden Kandidaten bei sämtlichen ungestellten Merkmalen identisch sind, soll die Engine die Fragerunde
beenden.

---

# 19. Datenvalidierung

Beim Start der Anwendung sollen die JSON-Daten validiert werden.

Prüfen:

- jede Fisch-ID eindeutig
- jede Frage-ID eindeutig
- jede Frage verweist auf ein existentes Feature
- alle Fischarten besitzen die verwendeten Features
- Werte sind ausschließlich Boolean
- keine leeren Fragen
- mindestens eine Fischart vorhanden

---

# 20. Entwicklungsphasen

## Phase 1 – Engine

Zuerst vollständig ohne UI implementieren.

Umfang:

- Fish
- Question
- JSON Loader
- Kandidatenfilter
- Auswahl der besten Frage
- Abbruchbedingungen
- Unit Tests

---

## Phase 2 – Seed-Daten

Etwa:

- 25 bis 30 Fischarten
- 30 bis 50 Merkmale/Fragen

Die Daten müssen leicht editierbar sein.

---

## Phase 3 – UI

Minimaler Ablauf:

```text
Start
  ↓
Frage
  ↓
Ja / Nein
  ↓
Frage
  ↓
...
  ↓
Ergebnis
```

---

## Phase 4 – Daten verbessern

Nach dem funktionierenden MVP:

- Fischmerkmale fachlich überprüfen
- weitere Hamburger Fischarten ergänzen
- ähnliche Arten besser voneinander unterscheiden
- Fragen verständlicher formulieren

---

# 21. Spätere Erweiterungen

Nicht Teil des MVP, aber Architektur möglichst nicht unnötig verbauen.

## Bilder

Ergebnisse können Bilder enthalten.

```json
{
  "image": "/fish/perch.jpg"
}
```

---

## Erklärung der Merkmale

Bei schwierigeren Fragen könnte später eine Hilfe angeboten werden:

```text
Hat der Fisch Bartfäden?

[Was sind Bartfäden?]
```

---

## Standort

Später könnte optional das Gewässer abgefragt werden.

Beispiel:

```text
Wurde der Fisch in der Elbe gefangen?
```

Auch dies sollte dann eine normale Ja/Nein-Frage sein.

---

## Fangwahrscheinlichkeit

Später könnten Fischarten abhängig vom Gewässer unterschiedlich gewichtet werden.

Dies ist ausdrücklich **nicht für das erste MVP notwendig**.

---

## Lernmodus

Wenn die Anwendung falsch liegt:

```text
Welcher Fisch war es tatsächlich?
```

Die Antwort könnte gespeichert und später zur Verbesserung der Fragen verwendet werden.

---

# 22. Technische Leitlinien für Codex

Beim Implementieren gelten folgende Prinzipien:

1. Spiellogik strikt von UI trennen.
2. Fischarten nicht im Code hardcoden.
3. Fragen nicht im Code hardcoden.
4. Daten aus JSON-Dateien laden.
5. Keine unnötige Datenbank für das MVP.
6. Keine externe API für das MVP.
7. Engine vollständig mit Unit Tests abdecken.
8. Fragen niemals wiederholen.
9. Maximal 20 Fragen stellen.
10. Bei jeder Runde die informationsreichste verbleibende Frage auswählen.
11. Fehlerzustände sauber behandeln.
12. Code einfach und gut erweiterbar halten.

---

# 23. Definition of Done für das MVP

Das MVP ist fertig, wenn:

- die Anwendung startet,
- mindestens 25 Fischarten geladen werden,
- mindestens 30 Ja/Nein-Fragen vorhanden sind,
- ein Benutzer eine Runde starten kann,
- die Engine nach jeder Antwort Kandidaten filtert,
- die nächste Frage dynamisch gewählt wird,
- keine Frage doppelt gestellt wird,
- maximal 20 Fragen gestellt werden,
- ein Ergebnis oder mehrere verbleibende Kandidaten angezeigt werden,
- eine neue Runde gestartet werden kann,
- die Kernlogik durch automatisierte Tests abgesichert ist.

---

# 24. Wichtigster Design-Grundsatz

Die Anwendung ist kein statischer Entscheidungsbaum.

Die Daten definieren:

```text
Fisch -> Merkmale
Frage -> Merkmal
```

Die Engine entscheidet zur Laufzeit:

```text
Welche Frage trennt die noch möglichen Fischarten momentan am besten?
```

Dadurch können später neue Fischarten und neue Fragen ergänzt werden, ohne den Entscheidungsalgorithmus neu schreiben zu
müssen.
