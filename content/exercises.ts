export interface Exercise {
  /** Also the anchor on the exercise page. */
  id: string
  title: string
  language: "python" | "html"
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
]
