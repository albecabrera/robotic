export const SYMBOLS = ["a", "b"] as const

export interface Automaton {
  /** next[state][symbol] is the state reached; state 0 is the start. */
  next: number[][]
  accepting: boolean[]
}

/** The states visited while reading a word, beginning with the start state. */
export function runAutomaton({ next }: Automaton, word: string): number[] {
  const visited = [0]
  for (const symbol of word) visited.push(next[visited.at(-1)!][SYMBOLS.indexOf(symbol as (typeof SYMBOLS)[number])])
  return visited
}

export const accepts = (automaton: Automaton, word: string) => automaton.accepting[runAutomaton(automaton, word).at(-1)!]

/** Changes the number of states; arrows to removed states lead back to the start. */
export function resize({ next, accepting }: Automaton, count: number): Automaton {
  return {
    next: Array.from({ length: count }, (_, state) => (next[state] ?? [state, state]).map((target) => (target < count ? target : 0))),
    accepting: Array.from({ length: count }, (_, state) => accepting[state] ?? false),
  }
}

export const presets: { title: string; automaton: Automaton }[] = [
  { title: "Endet mit b", automaton: { next: [[0, 1], [0, 1]], accepting: [false, true] } },
  { title: "Gerade Anzahl a", automaton: { next: [[1, 0], [0, 1]], accepting: [true, false] } },
  { title: "Enthält aba", automaton: { next: [[1, 0], [1, 2], [3, 0], [3, 3]], accepting: [false, false, false, true] } },
]
