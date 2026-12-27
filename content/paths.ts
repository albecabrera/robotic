import type { Grade } from "@/contexts/grade-context"
import type { LabId } from "./labs"

export interface Quiz {
  /** Unique across all paths. */
  id: string
  question: string
  options: string[]
  /** Index of the right option. */
  answer: number
  /** Shown after the right answer. */
  why: string
}

export interface Step {
  title: string
  /** Completes the sentence "Du kannst danach …". */
  goal: string
  text: string[]
  example?: string
  /** Exactly what has to be solved to finish the step. */
  exercise?: string
  quiz?: Quiz
  /** Interactive lab to explore before answering the quiz. */
  lab?: LabId
}

export interface LearningPath {
  slug: string
  title: string
  description: string
  level: string
  grades: Grade[]
  /** Curriculum units (see lehrplan-units.json) this path belongs to. */
  units: string[]
  steps: Step[]
}

export const learningPaths: LearningPath[] = [
  {
    slug: "zeichnen",
    title: "Zeichnen mit der Turtle",
    description: "Mit wenigen Befehlen entstehen Figuren. Ideal, wenn du noch nie programmiert hast.",
    level: "Einstieg",
    grades: ["5/6", "7/8", "9/10"],
    units: ["7-8-5", "9-10-3"],
    steps: [
      {
        title: "Befehle der Reihe nach",
        goal: "erklären, in welcher Reihenfolge ein Programm arbeitet",
        text: [
          "Ein Programm ist eine Liste von Befehlen. Der Computer führt sie von oben nach unten aus, einen nach dem anderen.",
          "Die Turtle ist ein kleiner Stift auf dem Bildschirm. forward(100) schickt sie 100 Schritte nach vorn, right(90) dreht sie um 90 Grad nach rechts.",
        ],
        example: "from turtle import *\n\nforward(100)\nright(90)\nforward(50)",
        quiz: {
          id: "turtle-reihenfolge",
          question: "Was zeichnet das Beispiel?",
          options: ["Einen Strich nach rechts und dann einen kürzeren nach unten", "Einen einzigen langen Strich", "Ein Quadrat"],
          answer: 0,
          why: "Erst geht die Turtle 100 Schritte nach rechts. Nach der Drehung zeigt sie nach unten und geht 50 Schritte.",
        },
      },
      {
        title: "Wiederholen statt abschreiben",
        goal: "Befehle mit einer Schleife wiederholen",
        text: [
          "Für ein Quadrat brauchst du viermal dieselben zwei Befehle. Statt sie viermal hinzuschreiben, benutzt du eine Schleife.",
          "Alles, was unter for eingerückt steht, wird wiederholt. Die Zahl in range() sagt, wie oft.",
        ],
        example: "for i in range(4):\n    forward(50)\n    right(90)",
        exercise: "quadrat",
      },
      {
        title: "Winkel finden",
        goal: "den Drehwinkel für regelmäßige Figuren berechnen",
        text: [
          "Läuft die Turtle einmal um eine Figur herum, dreht sie sich insgesamt um 360 Grad.",
          "Diese 360 Grad verteilen sich gleichmäßig auf die Ecken. Beim Quadrat sind es 360 geteilt durch 4, also 90 Grad.",
        ],
        exercise: "dreieck",
      },
      {
        title: "Eigene Befehle",
        goal: "einen eigenen Befehl schreiben und mehrmals benutzen",
        text: [
          "Mit def gibst du einer Gruppe von Befehlen einen Namen. Danach kannst du sie benutzen wie jeden anderen Befehl.",
          "So bleibt dein Programm kurz, und du kannst aus einfachen Teilen etwas Größeres bauen.",
        ],
        example: "def ecke():\n    forward(50)\n    right(90)\n\necke()\necke()",
        exercise: "blume",
      },
      {
        title: "Eine Straße bauen",
        goal: "einem Befehl einen Wert mitgeben",
        text: [
          "In den Klammern eines Befehls kann ein Wert stehen. haus(70) zeichnet ein Haus der Größe 70, haus(40) ein kleineres.",
          "Mit penup() hebst du den Stift. So kommst du ohne Strich an eine andere Stelle.",
        ],
        exercise: "haus",
      },
    ],
  },
  {
    slug: "python",
    title: "Python: die ersten Programme",
    description: "Von der ersten Ausgabe bis zum eigenen Ratespiel.",
    level: "Einstieg bis knifflig",
    grades: ["9/10"],
    units: ["9-10-3", "9-10-4"],
    steps: [
      {
        title: "Fragen und antworten",
        goal: "Eingaben speichern und ausgeben",
        text: [
          "print() zeigt Text auf dem Bildschirm. input() stellt eine Frage und wartet auf die Antwort.",
          "Die Antwort speicherst du in einer Variablen. Das ist ein Name für einen Wert, den du später wieder brauchst.",
        ],
        example: 'tier = input("Welches Tier magst du? ")\nprint(tier + " mag ich auch.")',
        exercise: "hallo",
      },
      {
        title: "Mit Zahlen rechnen",
        goal: "Text in Zahlen umwandeln und damit rechnen",
        text: [
          "input() liefert immer Text, auch wenn jemand eine Zahl tippt. Mit Text kann Python nicht rechnen.",
          "int() macht aus Text eine ganze Zahl. str() geht den umgekehrten Weg, damit du ein Ergebnis an einen Satz hängen kannst.",
        ],
        example: 'jahre = int("14")\nprint("In zehn Jahren bist du " + str(jahre + 10))',
        exercise: "rechnen",
      },
      {
        title: "Entscheidungen",
        goal: "ein Programm je nach Situation anders reagieren lassen",
        text: [
          "Mit if prüft das Programm eine Bedingung. Nur wenn sie stimmt, läuft der eingerückte Teil darunter.",
          "else steht für alle anderen Fälle. Am Ende der Zeile mit if und else gehört ein Doppelpunkt.",
        ],
        example: 'punkte = 7\nif punkte >= 5:\n    print("Geschafft")\nelse:\n    print("Noch einmal")',
        exercise: "kino",
      },
      {
        title: "Listen durchgehen",
        goal: "in einer Liste den größten Wert finden",
        text: [
          "Eine Liste speichert viele Werte unter einem Namen. Mit for nimmst du einen nach dem anderen heraus.",
          "Um den größten Wert zu finden, merkst du dir den besten bisher gesehenen und vergleichst jeden neuen damit.",
        ],
        example: "for zahl in [3, 8, 5]:\n    print(zahl)",
        exercise: "rekord",
      },
      {
        title: "Fehler finden",
        goal: "Fehlermeldungen lesen und Fehler beheben",
        text: [
          "Fehler gehören zum Programmieren. Python nennt dir die Art des Fehlers und die Zeile.",
          "Manche Fehler meldet Python nicht: Das Programm läuft, aber das Ergebnis ist falsch. Prüfe deshalb mit Werten, bei denen du die Antwort kennst.",
        ],
        exercise: "fehler",
      },
      {
        title: "Wiederholen, bis es stimmt",
        goal: "eine Schleife mit einer Bedingung schreiben",
        text: [
          "for passt, wenn du weißt, wie oft etwas passieren soll. Beim Raten weißt du das nicht.",
          "while wiederholt, solange eine Bedingung gilt. Achte darauf, dass sie irgendwann nicht mehr gilt, sonst endet das Programm nie.",
        ],
        example: 'antwort = ""\nwhile antwort != "ja":\n    antwort = input("Fertig? ")',
        exercise: "zahlenraten",
      },
    ],
  },
  {
    slug: "webseite",
    title: "Deine eigene Webseite",
    description: "Texte ordnen mit HTML, gestalten mit CSS.",
    level: "Einstieg bis mittel",
    grades: ["9/10"],
    units: ["9-10-1"],
    steps: [
      {
        title: "Aufbau mit HTML",
        goal: "Überschriften, Absätze und Listen einsetzen",
        text: [
          "HTML sagt dem Browser, was ein Text ist: eine Überschrift, ein Absatz oder eine Liste. Dafür stehen Tags in spitzen Klammern.",
          "Die meisten Tags kommen paarweise. <p> beginnt einen Absatz, </p> beendet ihn.",
        ],
        example: "<h1>Überschrift</h1>\n<p>Ein Absatz.</p>",
        exercise: "webseite",
      },
      {
        title: "Tabellen",
        goal: "Daten in Zeilen und Spalten ordnen",
        text: [
          "Eine Tabelle besteht aus Zeilen, und jede Zeile aus Feldern. <tr> steht für eine Zeile, <td> für ein Feld, <th> für eine Überschrift.",
          "Damit nichts verrutscht, braucht jede Zeile gleich viele Felder.",
        ],
        exercise: "tabelle",
      },
      {
        title: "Gestalten mit CSS",
        goal: "Farben, Ecken und Abstände festlegen",
        text: [
          "CSS bestimmt, wie etwas aussieht. Eine Regel nennt zuerst, wofür sie gilt, und dann in geschweiften Klammern die Eigenschaften.",
          "Der Punkt vor .karte bedeutet: Die Regel gilt für alle Elemente mit class=\"karte\".",
        ],
        example: ".hinweis {\n  color: darkred;\n  padding: 8px;\n}",
        exercise: "css",
      },
      {
        title: "Gut lesbar für alle",
        goal: "eine Seite so gestalten, dass alle sie lesen können",
        text: [
          "Manche Menschen sehen schlecht, manche unterscheiden Rot und Grün nicht, manche lassen sich Seiten vorlesen. Eine gute Seite funktioniert für alle.",
          "Dazu gehören ein starker Unterschied zwischen Schrift und Hintergrund, echte Überschriften und eine Beschreibung für jedes Bild.",
        ],
        example: '<img src="hund.jpg" alt="Ein brauner Hund springt über einen Bach">',
        quiz: {
          id: "web-lesbar",
          question: "Welche Änderung hilft jemandem, der sich die Seite vorlesen lässt?",
          options: ["Eine größere Schrift", "Eine Beschreibung in alt bei jedem Bild", "Ein bunter Hintergrund"],
          answer: 1,
          why: "Das Vorleseprogramm kann ein Bild nicht sehen. Es liest stattdessen den Text aus alt vor.",
        },
      },
    ],
  },
  {
    slug: "daten-und-codes",
    title: "Zahlen, Codes und Geheimnisse",
    description: "Wie Computer Zahlen speichern, Nachrichten verschlüsseln und Dinge sortieren.",
    level: "Mittel",
    grades: ["7/8", "9/10"],
    units: ["7-8-3", "7-8-4", "7-8-5", "7-8-6", "9-10-2", "9-10-4"],
    steps: [
      {
        title: "Nur Nullen und Einsen",
        goal: "eine Dualzahl in eine Dezimalzahl umrechnen",
        text: [
          "Ein Computer kennt nur zwei Zustände: Strom an oder Strom aus, geschrieben als 1 und 0.",
          "Im Dualsystem ist jede Stelle doppelt so viel wert wie die rechts daneben: 1, 2, 4, 8, 16 und so weiter. Zusammengezählt wird, was eingeschaltet ist.",
        ],
        lab: "binaer",
        quiz: {
          id: "codes-dual",
          question: "Welche Zahl ist 1010 im Dualsystem?",
          options: ["10", "12", "1010"],
          answer: 0,
          why: "Eingeschaltet sind die Stellen mit den Werten 8 und 2. Zusammen ergibt das 10.",
        },
      },
      {
        title: "Verschlüsseln wie Caesar",
        goal: "erklären, warum die Caesar-Verschlüsselung unsicher ist",
        text: [
          "Bei der Caesar-Verschlüsselung wird jeder Buchstabe um dieselbe Anzahl Stellen verschoben. Diese Anzahl ist der Schlüssel.",
          "Probier im Labor aus, wie schnell sich ein Text ohne Schlüssel knacken lässt.",
        ],
        lab: "caesar",
        quiz: {
          id: "codes-caesar",
          question: "Warum ist diese Verschlüsselung leicht zu knacken?",
          options: ["Weil die Texte zu kurz sind", "Weil es nur 25 mögliche Schlüssel gibt", "Weil sie aus dem alten Rom stammt"],
          answer: 1,
          why: "Man probiert einfach alle 25 Verschiebungen aus. Nur eine ergibt einen sinnvollen Text.",
        },
      },
      {
        title: "Entschlüsseln mit Python",
        goal: "eine Nachricht mit einem Programm entschlüsseln",
        text: [
          "Was du im Labor von Hand gemacht hast, erledigt ein Programm in einem Augenblick.",
          "Das Rechenzeichen % 26 sorgt dafür, dass es nach Z wieder mit A weitergeht.",
        ],
        exercise: "caesar",
      },
      {
        title: "Sortieren",
        goal: "zwei Sortierverfahren vergleichen",
        text: [
          "Ob Musikliste oder Highscore: Computer sortieren ständig. Dafür gibt es verschiedene Verfahren.",
          "Schau dir im Labor Schritt für Schritt an, welche Werte verglichen und vertauscht werden.",
        ],
        lab: "sortieren",
        quiz: {
          id: "codes-sortieren",
          question: "Was macht Bubblesort in jedem Schritt?",
          options: ["Es sucht den kleinsten Wert der ganzen Liste", "Es vergleicht zwei Nachbarn und vertauscht sie, wenn nötig", "Es mischt die Liste neu"],
          answer: 1,
          why: "So wandert der größte Wert in jedem Durchgang ans Ende, wie eine Blase, die nach oben steigt.",
        },
      },
      {
        title: "Automaten",
        goal: "einen endlichen Automaten lesen",
        text: [
          "Ein Automat ist immer in genau einem Zustand. Eine Eingabe bringt ihn in den nächsten.",
          "Endet er nach der letzten Eingabe in einem Endzustand, akzeptiert er das Wort.",
        ],
        lab: "automaten",
        quiz: {
          id: "codes-automat",
          question: "Woran erkennst du im Diagramm einen Endzustand?",
          options: ["Er hat einen doppelten Rand", "Er hat keine Pfeile", "Er steht ganz rechts"],
          answer: 0,
          why: "Der doppelte Rand zeigt: Endet die Eingabe hier, wird das Wort akzeptiert. Pfeile kann er trotzdem haben.",
        },
      },
    ],
  },
  {
    slug: "datenbanken",
    title: "Datenbanken befragen mit SQL",
    description: "Aus vielen Daten genau die richtigen herausholen.",
    level: "Einstieg bis knifflig",
    grades: ["9/10", "EF–Q2"],
    units: ["9-10-7"],
    steps: [
      {
        title: "Auswählen",
        goal: "bestimmte Zeilen und Spalten abfragen",
        text: [
          "Eine Datenbank speichert Daten in Tabellen. Mit der Sprache SQL stellst du ihr Fragen.",
          "SELECT nennt die Spalten, FROM die Tabelle und WHERE die Bedingung.",
        ],
        example: "SELECT name\nFROM ag\nWHERE tag = 'Montag';",
        exercise: "sql-auswahl",
      },
      {
        title: "Sortieren",
        goal: "Ergebnisse in eine Reihenfolge bringen",
        text: [
          "Ohne Angabe ist die Reihenfolge der Zeilen Zufall. ORDER BY sortiert nach einer Spalte.",
          "Mehrere Spalten trennst du nach SELECT mit einem Komma.",
        ],
        example: "SELECT vorname, geburtsjahr\nFROM schueler\nORDER BY vorname;",
        exercise: "sql-sortieren",
      },
      {
        title: "Zählen und gruppieren",
        goal: "Zeilen zusammenfassen und zählen",
        text: [
          "COUNT(*) zählt Zeilen. Zusammen mit GROUP BY zählt es für jede Gruppe einzeln.",
          "So beantwortest du Fragen wie „Wie viele sind es pro Klasse?“ mit einer einzigen Abfrage.",
        ],
        example: "SELECT tag, COUNT(*)\nFROM ag\nGROUP BY tag;",
        exercise: "sql-zaehlen",
      },
      {
        title: "Tabellen verbinden",
        goal: "Daten aus mehreren Tabellen zusammenführen",
        text: [
          "Wer in welcher AG ist, steht in der Tabelle teilnahme, aber nur als Nummern. Die Namen stehen in den anderen Tabellen.",
          "JOIN fügt Zeilen zusammen, bei denen die Nummern übereinstimmen.",
        ],
        example: "SELECT ag.name, teilnahme.schueler_id\nFROM ag\nJOIN teilnahme ON teilnahme.ag_id = ag.id;",
        exercise: "sql-verbinden",
      },
    ],
  },
]

export const findPath = (slug: string) => learningPaths.find((path) => path.slug === slug)
