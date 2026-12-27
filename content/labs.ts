export const labs = [
  {
    id: "binaer",
    title: "Dualzahlen",
    description: "Schalte Bits an und aus und sieh, welche Zahl und welches Zeichen entsteht.",
    units: ["7-8-3"],
  },
  {
    id: "caesar",
    title: "Caesar-Verschlüsselung",
    description: "Verschlüssele eine Nachricht und knacke sie ohne Schlüssel.",
    units: ["7-8-4", "9-10-2"],
  },
  {
    id: "sortieren",
    title: "Sortieren",
    description: "Drei Verfahren Schritt für Schritt, vor und zurück.",
    units: ["7-8-5", "9-10-4"],
  },
  {
    id: "automaten",
    title: "Automaten",
    description: "Baue einen endlichen Automaten und teste ihn mit eigenen Wörtern.",
    units: ["7-8-6"],
  },
  {
    id: "sql",
    title: "SQL-Datenbank",
    description: "Stelle einer Schuldatenbank eigene Fragen.",
    units: ["9-10-7"],
  },
] as const satisfies { id: string; title: string; description: string; units: readonly string[] }[]

export type LabId = (typeof labs)[number]["id"]
