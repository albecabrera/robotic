export type SortMethod = "bubble" | "selection" | "insertion"

export interface SortFrame {
  values: number[]
  /** Positions being looked at. */
  active: number[]
  swapped: boolean
  /** Positions that already hold their final value. */
  sorted: number[]
  text: string
  comparisons: number
  swaps: number
}

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i)

/** Every step of a sorting method, so that the lab can go back and forth. */
export function sortFrames(input: number[], method: SortMethod): SortFrame[] {
  const values = [...input]
  const n = values.length
  const frames: SortFrame[] = []
  let comparisons = 0, swaps = 0

  const add = (text: string, active: number[], sorted: number[], swapped = false) =>
    frames.push({ values: [...values], active, swapped, sorted, text, comparisons, swaps })
  const swap = (a: number, b: number) => {
    ;[values[a], values[b]] = [values[b], values[a]]
    swaps++
  }

  add("So liegt die Liste am Anfang.", [], [])

  if (method === "bubble") {
    for (let end = n - 1; end > 0; end--) {
      let changed = false
      for (let i = 0; i < end; i++) {
        const [a, b] = [values[i], values[i + 1]]
        const done = range(end + 1, n)
        comparisons++
        if (a > b) {
          add(`${a} ist größer als ${b}: tauschen.`, [i, i + 1], done)
          swap(i, i + 1)
          changed = true
          add(`${b} und ${a} haben die Plätze getauscht.`, [i, i + 1], done, true)
        } else add(`${a} ist nicht größer als ${b}: beide bleiben.`, [i, i + 1], done)
      }
      if (!changed) break
    }
  } else if (method === "selection") {
    for (let start = 0; start < n - 1; start++) {
      let smallest = start
      for (let i = start + 1; i < n; i++) {
        comparisons++
        const better = values[i] < values[smallest]
        add(
          better ? `${values[i]} ist kleiner als ${values[smallest]}: neuer kleinster Wert.` : `${values[i]} ist nicht kleiner als ${values[smallest]}.`,
          [smallest, i],
          range(0, start),
        )
        if (better) smallest = i
      }
      const value = values[smallest]
      if (smallest !== start) swap(start, smallest)
      add(`${value} ist der kleinste übrige Wert und kommt an Platz ${start + 1}.`, [start], range(0, start + 1), smallest !== start)
    }
  } else {
    for (let next = 1; next < n; next++) {
      const value = values[next]
      add(`${value} soll in den linken Teil einsortiert werden.`, [next], [])
      let i = next
      while (i > 0) {
        comparisons++
        if (values[i - 1] <= value) {
          add(`${values[i - 1]} ist nicht größer als ${value}: hier bleibt ${value} stehen.`, [i - 1, i], [])
          break
        }
        const bigger = values[i - 1]
        swap(i - 1, i)
        i--
        add(`${bigger} ist größer als ${value} und rückt nach rechts.`, [i, i + 1], [], true)
      }
    }
  }

  add("Fertig sortiert.", [], range(0, n))
  return frames
}
