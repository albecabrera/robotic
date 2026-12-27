"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { LabButton, labPanel } from "@/components/labs/controls"
import { presets, resize, runAutomaton, SYMBOLS, type Automaton } from "@/lib/labs/automaton"
import { cn } from "@/lib/utils"

const NODE = 26

type Point = [x: number, y: number]

const layout = (count: number): Point[] =>
  Array.from({ length: count }, (_, i) => {
    const angle = Math.PI + (i / count) * 2 * Math.PI
    return [Math.round(Math.cos(angle) * 135), Math.round(Math.sin(angle) * 90)]
  })

/** Arrows with the same start and end share one line and one label. */
function edges({ next }: Automaton) {
  const labels = new Map<string, { from: number; to: number; symbols: string[] }>()
  next.forEach((targets, from) =>
    targets.forEach((to, symbol) => {
      const id = `${from}-${to}`
      const edge = labels.get(id) ?? { from, to, symbols: [] }
      edge.symbols.push(SYMBOLS[symbol])
      labels.set(id, edge)
    }),
  )
  return [...labels.values()]
}

function arrow([x1, y1]: Point, [x2, y2]: Point, self: boolean) {
  if (self) {
    // A loop on the side that points away from the centre.
    const size = Math.hypot(x1, y1) || 1
    const [ux, uy] = [x1 / size, y1 / size]
    const base = Math.atan2(uy, ux)
    const at = (angle: number, distance: number): Point => [x1 + Math.cos(angle) * distance, y1 + Math.sin(angle) * distance]
    const [a, b, c, d] = [at(base - 0.5, NODE), at(base - 0.55, 78), at(base + 0.55, 78), at(base + 0.5, NODE + 5)]
    return { path: `M${a} C${b} ${c} ${d}`, label: at(base, 78) }
  }
  const [dx, dy] = [x2 - x1, y2 - y1]
  const size = Math.hypot(dx, dy)
  const [nx, ny] = [-dy / size, dx / size]
  const middle: Point = [(x1 + x2) / 2 + nx * 34, (y1 + y2) / 2 + ny * 34]
  const edgePoint = ([px, py]: Point, gap: number): Point => {
    const length = Math.hypot(middle[0] - px, middle[1] - py)
    return [px + ((middle[0] - px) / length) * gap, py + ((middle[1] - py) / length) * gap]
  }
  return { path: `M${edgePoint([x1, y1], NODE)} Q${middle} ${edgePoint([x2, y2], NODE + 5)}`, label: [(x1 + x2) / 2 + nx * 30, (y1 + y2) / 2 + ny * 30] as Point }
}

function Diagram({ automaton, current, last }: { automaton: Automaton; current: number; last: string | null }) {
  const points = layout(automaton.next.length)
  return (
    <svg viewBox="-225 -165 450 330" role="img" aria-label={`Automat mit ${points.length} Zuständen, gerade in Zustand ${current}`} className="block w-full">
      <defs>
        {["plain", "lit"].map((id) => (
          <marker key={id} id={`arrow-${id}`} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L8 4L0 8z" className={id === "lit" ? "fill-amber-300" : "fill-neutral-400"} />
          </marker>
        ))}
      </defs>
      <path d={`M${points[0][0] - NODE} ${points[0][1] + 46} L${points[0][0] - 14} ${points[0][1] + NODE + 2}`} className="stroke-neutral-400" strokeWidth="1.5" markerEnd="url(#arrow-plain)" />
      <text x={points[0][0] - 30} y={points[0][1] + 60} textAnchor="middle" className="fill-neutral-400 text-[14px]">Start</text>
      {edges(automaton).map(({ from, to, symbols }) => {
        const { path, label } = arrow(points[from], points[to], from === to)
        const lit = last === `${from}-${to}`
        return (
          <g key={`${from}-${to}`}>
            <path d={path} fill="none" className={lit ? "stroke-amber-300" : "stroke-neutral-400"} strokeWidth={lit ? 2.5 : 1.5} markerEnd={`url(#arrow-${lit ? "lit" : "plain"})`} />
            <text
              x={label[0]}
              y={label[1]}
              textAnchor="middle"
              dominantBaseline="central"
              paintOrder="stroke"
              className={cn("stroke-black text-[17px] font-semibold", lit ? "fill-amber-300" : "fill-neutral-100")}
              strokeWidth="7"
            >
              {symbols.join(", ")}
            </text>
          </g>
        )
      })}
      {points.map(([x, y], state) => (
        <g key={state}>
          <circle cx={x} cy={y} r={NODE} className={state === current ? "fill-amber-300 stroke-amber-300" : "fill-neutral-800 stroke-neutral-300"} strokeWidth="1.5" />
          {automaton.accepting[state] && <circle cx={x} cy={y} r={NODE - 5} fill="none" className={state === current ? "stroke-black" : "stroke-neutral-300"} strokeWidth="1.5" />}
          <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className={cn("text-[17px] font-semibold", state === current ? "fill-black" : "fill-neutral-100")}>{state}</text>
        </g>
      ))}
    </svg>
  )
}

export function AutomatonLab() {
  const [automaton, setAutomaton] = useState(presets[0].automaton)
  const [word, setWord] = useState("aab")
  const [position, setPosition] = useState(0)
  const visited = runAutomaton(automaton, word)
  const current = visited[position]
  const finished = position === word.length
  const accepted = automaton.accepting[current]

  const change = (next: Automaton) => {
    setAutomaton(next)
    setPosition(0)
  }

  return (
    <div>
      <p id="automat-beispiele" className="text-base font-medium">Beispiele</p>
      <div role="group" aria-labelledby="automat-beispiele" className="mt-2 flex flex-wrap gap-2">
        {presets.map((preset) => (
          <LabButton key={preset.title} onClick={() => change(preset.automaton)}>{preset.title}</LabButton>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className={labPanel}>
          <Diagram automaton={automaton} current={current} last={position ? `${visited[position - 1]}-${current}` : null} />
        </div>

        <div>
          <label htmlFor="automat-wort" className="block text-base font-medium">Wort aus a und b</label>
          <input
            id="automat-wort"
            value={word}
            maxLength={16}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => {
              setWord(e.target.value.toLowerCase().replace(/[^ab]/g, ""))
              setPosition(0)
            }}
            className="mt-2 block min-h-12 w-full rounded-xl border border-white/20 bg-black px-4 font-mono text-xl tracking-widest"
          />
          <p aria-hidden="true" className="mt-4 min-h-9 break-all font-mono text-2xl tracking-[0.3em]">
            {[...word].map((symbol, i) => (
              <span key={i} className={i < position ? "text-neutral-500" : i === position ? "text-amber-300 underline underline-offset-8" : ""}>{symbol}</span>
            ))}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <LabButton onClick={() => setPosition(position - 1)} disabled={position === 0}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Zurück
            </LabButton>
            <LabButton primary onClick={() => setPosition(position + 1)} disabled={finished}>
              Nächstes Zeichen
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </LabButton>
          </div>
          <p role="status" className={cn("mt-5 min-h-14 text-lg leading-7", finished && (accepted ? "font-semibold text-green-400" : "font-semibold text-red-300"))}>
            {finished
              ? accepted
                ? `Zustand ${current} ist ein Endzustand: Wort akzeptiert.`
                : `Zustand ${current} ist kein Endzustand: Wort nicht akzeptiert.`
              : `Zustand ${current}, als Nächstes kommt ${word[position]}.`}
          </p>
        </div>
      </div>

      <h3 className="mt-10 text-xl font-semibold">Eigenen Automaten bauen</h3>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full max-w-2xl text-left text-base">
          <thead>
            <tr className="border-b border-white/20">
              <th scope="col" className="py-2 pr-4">Zustand</th>
              {SYMBOLS.map((symbol) => <th key={symbol} scope="col" className="py-2 pr-4">bei {symbol} nach</th>)}
              <th scope="col" className="py-2">Endzustand</th>
            </tr>
          </thead>
          <tbody>
            {automaton.next.map((targets, state) => (
              <tr key={state} className="border-b border-border">
                <th scope="row" className="py-2 pr-4 text-lg">{state}</th>
                {targets.map((target, symbol) => (
                  <td key={symbol} className="py-2 pr-4">
                    <select
                      aria-label={`Von Zustand ${state} bei ${SYMBOLS[symbol]} nach`}
                      value={target}
                      onChange={(e) =>
                        change({ ...automaton, next: automaton.next.map((row, s) => (s === state ? row.map((old, i) => (i === symbol ? Number(e.target.value) : old)) : row)) })
                      }
                      className="min-h-11 rounded-lg border border-white/20 bg-card px-3 text-base"
                    >
                      {automaton.next.map((_, i) => <option key={i} value={i}>{i}</option>)}
                    </select>
                  </td>
                ))}
                <td className="py-2">
                  <input
                    type="checkbox"
                    aria-label={`Zustand ${state} ist Endzustand`}
                    checked={automaton.accepting[state]}
                    onChange={(e) => change({ ...automaton, accepting: automaton.accepting.map((old, s) => (s === state ? e.target.checked : old)) })}
                    className="h-6 w-6 accent-amber-300"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <LabButton onClick={() => change(resize(automaton, automaton.next.length + 1))} disabled={automaton.next.length >= 5}>Zustand hinzufügen</LabButton>
        <LabButton onClick={() => change(resize(automaton, automaton.next.length - 1))} disabled={automaton.next.length <= 2}>Letzten Zustand entfernen</LabButton>
      </div>
    </div>
  )
}
