import type { LoopName } from "@/components/ui/blender-loop"
import { accent } from "@/lib/accents"

/** Focus areas of Sekundarstufe I. */
export const sekISchwerpunkte = [
  {
    loop: "bits" as LoopName,
    title: "Daten und Informationen",
    desc: "Wie werden Informationen digital dargestellt, gespeichert, verarbeitet und übertragen?",
    color: accent.orange,
  },
  {
    loop: "sorting" as LoopName,
    title: "Algorithmen und Programmierung",
    desc: "Wie lassen sich Probleme systematisch lösen? Die Schülerinnen und Schüler entwickeln eigene Programme und lernen grundlegende Konzepte des Programmierens kennen.",
    color: accent.purple,
  },
  {
    loop: "chip" as LoopName,
    title: "Informatiksysteme",
    desc: "Wie funktionieren Computer, Netzwerke und digitale Geräte? Die Lernenden erhalten Einblicke in Hard- und Software sowie in die Funktionsweise des Internets.",
    color: accent.amber,
  },
  {
    loop: "network" as LoopName,
    title: "Digitale Kommunikation und Vernetzung",
    desc: "Wie kommunizieren Menschen und Geräte miteinander? Themen sind unter anderem Netzwerke, Internetdienste und digitale Zusammenarbeit.",
    color: accent.blue,
  },
  {
    loop: "lock" as LoopName,
    title: "Datenschutz und IT-Sicherheit",
    desc: "Wie können persönliche Daten geschützt werden? Die Schülerinnen und Schüler setzen sich mit Datensicherheit, Verschlüsselung und einem verantwortungsvollen Umgang mit digitalen Medien auseinander.",
    color: accent.red,
  },
  {
    loop: "society" as LoopName,
    title: "Informatik, Mensch und Gesellschaft",
    desc: "Welche Auswirkungen haben Digitalisierung, Künstliche Intelligenz und digitale Technologien auf unseren Alltag, unsere Arbeitswelt und die Gesellschaft?",
    color: accent.green,
  },
]

/** Content areas of the Kernlehrplan for the Oberstufe. */
export const inhaltsfelder = [
  {
    loop: "stack" as LoopName,
    title: "Daten und ihre Strukturierung",
    phasen: "EF · Q1 · Q2",
    desc: "Von einfachen Datentypen über Klassen und Objekte bis zu relationalen Datenbanken — wie werden Daten modelliert, strukturiert und verwaltet?",
    color: accent.orange,
  },
  {
    loop: "hanoi" as LoopName,
    title: "Algorithmik",
    phasen: "EF · Q1 · Q2",
    desc: "Kontrollstrukturen, rekursive Algorithmen, Sortier- und Suchverfahren sowie die Analyse von Effizienz und Korrektheit.",
    color: accent.purple,
  },
  {
    loop: "automaton" as LoopName,
    title: "Formale Sprachen und Automaten",
    phasen: "Q2",
    desc: "Endliche Automaten, reguläre Ausdrücke und die theoretischen Grundlagen der Informatik — bis hin zu den Grenzen der Berechenbarkeit.",
    color: accent.amber,
  },
  {
    loop: "server" as LoopName,
    title: "Informatiksysteme",
    phasen: "EF · Q1",
    desc: "Rechnerarchitektur, Schichtenmodelle, Client-Server-Systeme, Protokolle und die Funktionsweise moderner Netzwerke.",
    color: accent.blue,
  },
  {
    loop: "globe" as LoopName,
    title: "Informatik, Mensch und Gesellschaft",
    phasen: "EF · Q1 · Q2",
    desc: "Datenschutz, ethische Fragen der KI, gesellschaftliche Auswirkungen der Digitalisierung und rechtliche Rahmenbedingungen.",
    color: accent.green,
  },
]

export const phasen = [
  {
    label: "EF",
    title: "Einführungsphase",
    themen: [
      "Einführung in die objektorientierte Modellierung",
      "Algorithmen und Kontrollstrukturen",
      "Client-Server-Architekturen und Internet",
      "Datenschutz und verantwortungsvoller Umgang",
    ],
    color: accent.orange,
  },
  {
    label: "Q1",
    title: "Qualifikationsphase 1",
    themen: [
      "Vertiefte OOP-Modellierung mit UML",
      "Lineare Datenstrukturen: Listen, Stacks, Queues",
      "Bäume als nicht-lineare Datenstruktur",
      "Kommunikation in vernetzten Systemen",
    ],
    color: accent.blue,
  },
  {
    label: "Q2",
    title: "Qualifikationsphase 2",
    themen: [
      "Relationale Datenbanken und SQL",
      "Endliche Automaten und formale Sprachen",
      "Algorithmen auf Graphen",
      "Grenzen der Berechenbarkeit",
    ],
    color: accent.green,
  },
]
