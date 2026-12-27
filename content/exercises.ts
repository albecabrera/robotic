export interface Exercise {
  /** Also the anchor on the exercise page. */
  id: string
  title: string
  language: "python" | "html" | "sql"
  /** Shows the drawing area. */
  turtle?: boolean
  level: "Einstieg" | "Mittel" | "Knifflig"
  task: string
  hint: string
  starter: string
  solution: string
}

export const exercises: Exercise[] = [
  {
    id: "hallo",
    title: "Dein erstes Programm",
    language: "python",
    level: "Einstieg",
    task: "Starte das Programm und gib deinen Namen ein. Ergänze danach eine zweite Frage nach dem Lieblingsfach und lass das Programm darauf antworten.",
    hint: "Mit input() stellst du eine Frage. Speichere die Antwort in einer Variablen, zum Beispiel fach, und gib sie mit print() aus.",
    starter: `name = input("Wie heißt du? ")
print("Hallo " + name + "!")

# Frage hier nach dem Lieblingsfach
`,
    solution: `name = input("Wie heißt du? ")
print("Hallo " + name + "!")

fach = input("Was ist dein Lieblingsfach? ")
print(fach + " ist eine gute Wahl, " + name + ".")
`,
  },
  {
    id: "rechnen",
    title: "Pizza für die Klasse",
    language: "python",
    level: "Einstieg",
    task: "Eine Pizza kostet 8 Euro. Das Programm fragt schon, wie viele Pizzen ihr bestellt. Ergänze die Rechnung und gib den Gesamtpreis aus.",
    hint: "input() liefert immer Text. Mit int() wird daraus eine Zahl, mit der du rechnen kannst: int(anzahl) * preis",
    starter: `preis = 8
anzahl = input("Wie viele Pizzen? ")

# Rechne hier und gib den Gesamtpreis aus
`,
    solution: `preis = 8
anzahl = input("Wie viele Pizzen? ")

gesamt = int(anzahl) * preis
print("Das kostet zusammen " + str(gesamt) + " Euro.")
`,
  },
  {
    id: "kino",
    title: "Darfst du in den Film?",
    language: "python",
    level: "Einstieg",
    task: "Der Film ist ab 12 Jahren frei. Bisher sagt das Programm zu allen „Viel Spaß!“. Ändere es so, dass Jüngere stattdessen „Leider noch nicht.“ lesen. Mit genau 12 darf man hinein.",
    hint: "Mit if prüfst du eine Bedingung, else gilt für alle anderen Fälle. Größer oder gleich schreibt man >=.",
    starter: `alter = int(input("Wie alt bist du? "))

print("Viel Spaß!")
`,
    solution: `alter = int(input("Wie alt bist du? "))

if alter >= 12:
    print("Viel Spaß!")
else:
    print("Leider noch nicht.")
`,
  },
  {
    id: "dreieck",
    title: "Ein Dreieck schließen",
    language: "python",
    turtle: true,
    level: "Einstieg",
    task: "Das Dreieck geht nicht zu. Finde den richtigen Winkel, damit die Turtle genau am Anfang ankommt.",
    hint: "Die Turtle läuft einmal ganz herum, also dreht sie sich zusammen um 360 Grad. Wie viel ist das an jeder der drei Ecken?",
    starter: `from turtle import *

pensize(4)
color("green")

for i in range(3):
    forward(130)
    left(60)
`,
    solution: `from turtle import *

pensize(4)
color("green")

for i in range(3):
    forward(130)
    left(120)
`,
  },
  {
    id: "quadrat",
    title: "Ein Quadrat zeichnen",
    language: "python",
    turtle: true,
    level: "Einstieg",
    task: "Die Turtle zeichnet erst eine Seite. Ergänze das Programm so, dass ein ganzes Quadrat entsteht. Schaffst du es mit einer Schleife?",
    hint: "Ein Quadrat hat vier gleich lange Seiten. An jeder Ecke dreht sich die Turtle um 90 Grad. Mit for i in range(4): wiederholst du Befehle viermal.",
    starter: `from turtle import *

pensize(4)
color("blue")

forward(120)
right(90)
`,
    solution: `from turtle import *

pensize(4)
color("blue")

for i in range(4):
    forward(120)
    right(90)
`,
  },
  {
    id: "haus",
    title: "Ein Haus für die Stadt",
    language: "python",
    turtle: true,
    level: "Mittel",
    task: "Der Befehl haus() zeichnet ein Haus. Zeichne damit eine Straße aus drei Häusern. Gib danach jedem Haus eine andere Größe.",
    hint: "Rufe haus() mehrmals auf. Zwischen den Häusern hebst du mit penup() den Stift, gehst mit forward() weiter und setzt ihn mit pendown() wieder ab.",
    starter: `from turtle import *

def haus(groesse):
    for i in range(4):
        forward(groesse)
        left(90)
    left(90)
    forward(groesse)
    right(30)
    forward(groesse)
    right(120)
    forward(groesse)
    right(30)
    forward(groesse)
    left(90)

pensize(3)
penup()
goto(-150, -60)
pendown()

haus(70)
`,
    solution: `from turtle import *

def haus(groesse):
    for i in range(4):
        forward(groesse)
        left(90)
    left(90)
    forward(groesse)
    right(30)
    forward(groesse)
    right(120)
    forward(groesse)
    right(30)
    forward(groesse)
    left(90)

pensize(3)
penup()
goto(-150, -60)
pendown()

for groesse in [50, 90, 70]:
    haus(groesse)
    penup()
    forward(20)
    pendown()
`,
  },
  {
    id: "blume",
    title: "Eine Blume aus Quadraten",
    language: "python",
    turtle: true,
    level: "Mittel",
    task: "Der Befehl quadrat() zeichnet ein Quadrat. Zeichne es achtmal und drehe die Turtle dazwischen, bis eine Blume entsteht.",
    hint: "Rufe quadrat() in einer Schleife auf. Nach jedem Quadrat drehst du die Turtle um 360 geteilt durch 8 Grad.",
    starter: `from turtle import *

def quadrat():
    for i in range(4):
        forward(80)
        right(90)

color("purple")
quadrat()
`,
    solution: `from turtle import *

def quadrat():
    for i in range(4):
        forward(80)
        right(90)

color("purple")
for i in range(8):
    quadrat()
    right(45)
`,
  },
  {
    id: "rekord",
    title: "Der Punkterekord",
    language: "python",
    level: "Mittel",
    task: "In der Liste stehen die Punkte von fünf Spielrunden. Gib den höchsten Wert aus. Das Programm soll auch dann stimmen, wenn andere Zahlen in der Liste stehen.",
    hint: "Merke dir den bisher höchsten Wert in einer Variablen. Vergleiche in der Schleife jeden Wert damit und ersetze ihn, wenn du einen höheren findest.",
    starter: `punkte = [12, 27, 9, 31, 18]
rekord = punkte[0]

for wert in punkte:
    print(wert)
`,
    solution: `punkte = [12, 27, 9, 31, 18]
rekord = punkte[0]

for wert in punkte:
    if wert > rekord:
        rekord = wert

print(rekord)
`,
  },
  {
    id: "zahlenraten",
    title: "Zahlenraten",
    language: "python",
    level: "Mittel",
    task: "Der Computer denkt sich eine Zahl von 1 bis 20. Bisher hast du nur einen Versuch. Ändere das Programm so, dass du raten darfst, bis die Zahl stimmt, und dass es deine Versuche zählt.",
    hint: "Eine while-Schleife läuft, solange eine Bedingung gilt: while tipp != zahl: Zähle in der Schleife eine Variable versuche hoch.",
    starter: `from random import randint

zahl = randint(1, 20)
tipp = int(input("Rate eine Zahl von 1 bis 20: "))

if tipp < zahl:
    print("Zu klein!")
elif tipp > zahl:
    print("Zu groß!")
else:
    print("Richtig!")
`,
    solution: `from random import randint

zahl = randint(1, 20)
tipp = 0
versuche = 0

while tipp != zahl:
    tipp = int(input("Rate eine Zahl von 1 bis 20: "))
    versuche = versuche + 1
    if tipp < zahl:
        print("Zu klein!")
    elif tipp > zahl:
        print("Zu groß!")

print("Richtig! Du hast " + str(versuche) + " Versuche gebraucht.")
`,
  },
  {
    id: "fehler",
    title: "Finde die Fehler",
    language: "python",
    level: "Mittel",
    task: "Das Programm soll den Durchschnitt von drei Noten berechnen. Darin stecken drei Fehler. Starte es, lies die Meldung und verbessere einen Fehler nach dem anderen.",
    hint: "Zwei Fehler meldet Python selbst, mit Zeilennummer. Beim dritten läuft das Programm, aber das Ergebnis stimmt nicht: Wie viele Noten sind es?",
    starter: `noten = [2, 3, 1]
summe = 0

for note in noten:
    summe = sume + note

durchschnitt = summe / 2
print("Durchschnitt: " + durchschnitt)
`,
    solution: `noten = [2, 3, 1]
summe = 0

for note in noten:
    summe = summe + note

durchschnitt = summe / len(noten)
print("Durchschnitt: " + str(durchschnitt))
`,
  },
  {
    id: "caesar",
    title: "Geheimschrift nach Caesar",
    language: "python",
    level: "Knifflig",
    task: "Das Programm verschiebt jeden Buchstaben um drei Stellen im Alphabet. Finde heraus, wie du damit eine geheime Nachricht wieder entschlüsselst: LQIRUPDWLN",
    hint: "Beim Entschlüsseln verschiebst du in die andere Richtung. Welche Zahl muss dafür bei schluessel stehen?",
    starter: `alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
schluessel = 3
text = "HALLO"

ergebnis = ""
for zeichen in text:
    if zeichen in alphabet:
        stelle = alphabet.index(zeichen)
        ergebnis = ergebnis + alphabet[(stelle + schluessel) % 26]
    else:
        ergebnis = ergebnis + zeichen

print(ergebnis)
`,
    solution: `alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
schluessel = -3
text = "LQIRUPDWLN"

ergebnis = ""
for zeichen in text:
    if zeichen in alphabet:
        stelle = alphabet.index(zeichen)
        ergebnis = ergebnis + alphabet[(stelle + schluessel) % 26]
    else:
        ergebnis = ergebnis + zeichen

print(ergebnis)
`,
  },
  {
    id: "webseite",
    title: "Deine erste Webseite",
    language: "html",
    level: "Einstieg",
    task: "Mach daraus eine Seite über dein Hobby: Ändere die Überschrift, schreib einen eigenen Absatz und ergänze eine Liste mit drei Dingen, die du daran magst.",
    hint: "Eine Liste beginnt mit <ul> und endet mit </ul>. Jeder Punkt steht dazwischen in <li> und </li>.",
    starter: `<h1>Mein Hobby</h1>
<p>Hier schreibe ich etwas über mein Hobby.</p>
`,
    solution: `<h1>Klettern</h1>
<p>Ich gehe jeden Mittwoch in die Kletterhalle.</p>
<h2>Das mag ich daran</h2>
<ul>
  <li>Jede Route ist ein Rätsel.</li>
  <li>Man hilft sich gegenseitig.</li>
  <li>Oben hat man einen tollen Blick.</li>
</ul>
`,
  },
  {
    id: "css",
    title: "Gestalten mit CSS",
    language: "html",
    level: "Mittel",
    task: "Gestalte die Karte: Gib ihr eine Hintergrundfarbe, runde Ecken und Abstand zum Text. Achte darauf, dass die Schrift gut lesbar bleibt.",
    hint: "Ergänze Zeilen in .karte { … }. Nützlich sind background, color, border-radius und padding, zum Beispiel padding: 20px;",
    starter: `<style>
  body { font-family: sans-serif; }
  .karte {
    border: 1px solid gray;
  }
</style>

<div class="karte">
  <h2>Schulfest</h2>
  <p>Freitag um 15 Uhr auf dem Schulhof</p>
</div>
`,
    solution: `<style>
  body { font-family: sans-serif; }
  .karte {
    background: midnightblue;
    color: white;
    border-radius: 16px;
    padding: 20px;
    max-width: 300px;
  }
</style>

<div class="karte">
  <h2>Schulfest</h2>
  <p>Freitag um 15 Uhr auf dem Schulhof</p>
</div>
`,
  },
  {
    id: "tabelle",
    title: "Ein Stundenplan als Tabelle",
    language: "html",
    level: "Mittel",
    task: "Ergänze den Stundenplan um den Mittwoch und um eine dritte Stunde.",
    hint: "Jede Zeile steht in <tr>. Darin sind <th> Überschriften und <td> normale Felder. Eine neue Spalte braucht in jeder Zeile ein Feld mehr.",
    starter: `<style>
  body { font-family: sans-serif; }
  th, td { border: 1px solid gray; padding: 8px; }
</style>

<table>
  <tr><th>Stunde</th><th>Montag</th><th>Dienstag</th></tr>
  <tr><td>1</td><td>Mathe</td><td>Informatik</td></tr>
  <tr><td>2</td><td>Deutsch</td><td>Sport</td></tr>
</table>
`,
    solution: `<style>
  body { font-family: sans-serif; }
  th, td { border: 1px solid gray; padding: 8px; }
</style>

<table>
  <tr><th>Stunde</th><th>Montag</th><th>Dienstag</th><th>Mittwoch</th></tr>
  <tr><td>1</td><td>Mathe</td><td>Informatik</td><td>Kunst</td></tr>
  <tr><td>2</td><td>Deutsch</td><td>Sport</td><td>Englisch</td></tr>
  <tr><td>3</td><td>Biologie</td><td>Musik</td><td>Informatik</td></tr>
</table>
`,
  },
  {
    id: "sql-auswahl",
    title: "Wer ist in der 9a?",
    language: "sql",
    level: "Einstieg",
    task: "Die Abfrage zeigt alle Vornamen. Zeige nur die Vornamen aus der Klasse 9a.",
    hint: "Mit WHERE legst du eine Bedingung fest. Text steht in einfachen Anführungszeichen: WHERE klasse = '9a'",
    starter: `SELECT vorname
FROM schueler;
`,
    solution: `SELECT vorname
FROM schueler
WHERE klasse = '9a';
`,
  },
  {
    id: "sql-sortieren",
    title: "Die größten AGs zuerst",
    language: "sql",
    level: "Einstieg",
    task: "Zeige Name und Plätze aller AGs. Die AG mit den meisten Plätzen steht oben.",
    hint: "ORDER BY sortiert nach einer Spalte. Mit DESC dahinter beginnt die Liste beim größten Wert.",
    starter: `SELECT name
FROM ag;
`,
    solution: `SELECT name, plaetze
FROM ag
ORDER BY plaetze DESC;
`,
  },
  {
    id: "sql-zaehlen",
    title: "Wie voll sind die Klassen?",
    language: "sql",
    level: "Mittel",
    task: "Zähle, wie viele Schülerinnen und Schüler in jeder Klasse sind. Zeige die Klasse und die Anzahl.",
    hint: "COUNT(*) zählt Zeilen. GROUP BY klasse fasst alle Zeilen mit derselben Klasse zusammen.",
    starter: `SELECT klasse
FROM schueler;
`,
    solution: `SELECT klasse, COUNT(*)
FROM schueler
GROUP BY klasse;
`,
  },
  {
    id: "sql-verbinden",
    title: "Wer macht Robotik?",
    language: "sql",
    level: "Knifflig",
    task: "Zeige die Vornamen aller, die an der AG Robotik teilnehmen. Dafür brauchst du alle drei Tabellen.",
    hint: "JOIN verbindet zwei Tabellen, ON sagt, welche Spalten zusammengehören. Verbinde schueler mit teilnahme und teilnahme mit ag.",
    starter: `SELECT schueler.vorname
FROM schueler
JOIN teilnahme ON teilnahme.schueler_id = schueler.id;
`,
    solution: `SELECT schueler.vorname
FROM schueler
JOIN teilnahme ON teilnahme.schueler_id = schueler.id
JOIN ag ON ag.id = teilnahme.ag_id
WHERE ag.name = 'Robotik';
`,
  },
]

export const languageLabel: Record<Exercise["language"], string> = { python: "Python", html: "HTML und CSS", sql: "SQL" }

export const findExercise = (id: string) => exercises.find((exercise) => exercise.id === id)
