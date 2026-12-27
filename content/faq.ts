export interface Faq {
  id: string
  question: string
  answer: string
  link?: { label: string; href: string }
  /** Extra words people may search for. */
  keywords?: string
}

export const faqs: Faq[] = [
  {
    id: "inhalte",
    question: "Was lernt mein Kind in welcher Klasse?",
    answer: "Auf der Seite Lehrpläne finden Sie jede Unterrichtseinheit für 7/8 und 9/10 mit Themen, Lernzielen und Dauer. Für 5/6 und die Oberstufe stehen dort die geplanten Themen.",
    link: { label: "Lehrpläne ansehen", href: "/lehrplaene/" },
    keywords: "Inhalte Themen Stoff",
  },
  {
    id: "wp",
    question: "Was bedeutet „WP“?",
    answer: "WP steht für Wahlpflichtbereich. Informatik ist dort ein Fach, das Schülerinnen und Schüler wählen. Der Lehrplan 7/8 gilt für diesen Kurs.",
    link: { label: "Lehrplan 7/8 ansehen", href: "/lehrplaene/#klasse-7-8" },
    keywords: "Wahlpflicht wählen WPI",
  },
  {
    id: "bewertung",
    question: "Wie wird bewertet?",
    answer: "In 9/10 zählen vor allem praktische Ergebnisse: zum Beispiel eine eigene Webseite, ein Programm, ein Poster oder eine Präsentation. Wo der Lehrplan etwas dazu festlegt, steht es direkt bei der Unterrichtseinheit. Fragen zu einzelnen Noten beantwortet Herr Cabrera.",
    link: { label: "Lehrplan 9/10 ansehen", href: "/lehrplaene/#klasse-9-10" },
    keywords: "Noten Leistung Test Klassenarbeit Prüfung",
  },
  {
    id: "installieren",
    question: "Muss zu Hause etwas installiert werden?",
    answer: "Für die Übungen auf dieser Seite nicht. Python, HTML und SQL laufen direkt im Browser, auch auf dem Tablet. Auf der Seite Üben kann man alles für die Nutzung ohne Internet speichern.",
    link: { label: "Übung starten", href: "/ueben/" },
    keywords: "Computer Laptop Software Programm herunterladen iPad",
  },
  {
    id: "oberstufe",
    question: "Gibt es Informatik in der Oberstufe?",
    answer: "Derzeit noch nicht. Die Einführung ist für das Schuljahr 2027/28 geplant.",
    link: { label: "Geplante Themen ansehen", href: "/lehrplaene/#oberstufe" },
    keywords: "Abitur EF Q1 Q2 Sekundarstufe II",
  },
  {
    id: "daten",
    question: "Speichert diese Seite Daten über mich?",
    answer: "Deine Klasse, dein Fortschritt und dein Code bleiben in deinem Browser und werden nicht verschickt. Videos öffnen sich auf YouTube. Die bewegliche Roboterfigur auf der Startseite wird am Computer von Spline geladen, einem externen Dienst.",
    keywords: "Datenschutz DSGVO Cookies",
  },
  {
    id: "kontakt",
    question: "An wen kann ich mich wenden?",
    answer: "An Herrn Cabrera, am einfachsten per E-Mail an cabrera@esg-bonn.de oder nach dem Unterricht.",
    link: { label: "E-Mail schreiben", href: "mailto:cabrera@esg-bonn.de" },
    keywords: "Lehrer Ansprechpartner Hilfe",
  },
]
