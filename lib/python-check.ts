import { pythonCheckFrame } from "@/components/exercises/python-frame"
import { LINE_MARK } from "@/components/exercises/turtle-recorder"
import { loadPythonEngine } from "@/lib/python-engine"

export type Line = [x1: number, y1: number, x2: number, y2: number]

export interface PythonRun {
  /** Printed text without the questions of input(). */
  output: string
  /** How many inputs the program read. */
  asked: number
  /** Lines drawn by the turtle. */
  lines: Line[]
  /** Message from Python, "TIMEOUT", or null. */
  error: string | null
}

const TIMEOUT = 8000

/** Runs a program out of sight with prepared inputs. */
export async function runPython(code: string, inputs: string[] = []): Promise<PythonRun> {
  const page = pythonCheckFrame(await loadPythonEngine(), code, inputs)
  const frame = document.createElement("iframe")
  frame.setAttribute("sandbox", "allow-scripts")
  frame.setAttribute("aria-hidden", "true")
  frame.tabIndex = -1
  frame.style.cssText = "position:fixed;width:1px;height:1px;left:-10px;top:0;border:0"
  frame.srcdoc = page

  return new Promise((resolve) => {
    const finish = (output: string, asked: number, error: string | null) => {
      clearTimeout(timer)
      window.removeEventListener("message", onMessage)
      frame.remove()
      const lines: Line[] = []
      const text = output.replace(new RegExp(`${LINE_MARK}([^\\n]*)\\n`, "g"), (_, numbers: string) => {
        lines.push(numbers.split(" ").map(Number) as Line)
        return ""
      })
      resolve({ output: text, asked, lines, error })
    }
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow || event.data?.type !== "python-check") return
      finish(String(event.data.output), Number(event.data.asked), event.data.error === null ? null : String(event.data.error))
    }
    const timer = setTimeout(() => finish("", 0, "TIMEOUT"), TIMEOUT)
    window.addEventListener("message", onMessage)
    document.body.append(frame)
  })
}
