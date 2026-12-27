import { turtleRecorder } from "@/components/exercises/turtle-recorder"

const embed = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c")

/**
 * Page that runs a Python program with Skulpt. It is meant for an iframe with
 * sandbox="allow-scripts": the program then has no access to this site, and
 * removing the iframe stops it.
 */
export function pythonFrame(engine: string, code: string, turtle: boolean) {
  return `<!doctype html><html lang="de"><meta charset="utf-8"><title>Ausgabe</title>
<style>
  body { margin: 0; padding: 16px; background: #0a0a0a; color: #fafafa; font: 16px/1.6 ui-monospace, Menlo, Consolas, monospace; }
  #out { white-space: pre-wrap; overflow-wrap: anywhere; }
  #turtle { display: ${turtle ? "block" : "none"}; position: relative; width: 340px; height: 300px; max-width: 100%; overflow: hidden; background: #fff; border-radius: 8px; margin-bottom: 12px; }
  #turtle canvas { position: absolute; inset: 0; }
  input { font: inherit; color: inherit; background: #262626; border: 1px solid #a3a3a3; border-radius: 6px; padding: 6px 10px; margin: 4px 0; }
  button { font: inherit; color: #0a0a0a; background: #fafafa; border: 0; border-radius: 6px; padding: 7px 14px; margin-left: 6px; }
  .error { color: #fca5a5; } .done { color: #a3a3a3; }
</style>
<div id="turtle"></div><div id="out" role="log" aria-live="polite">Python wird geladen …</div>
${engine}
<script>
  const out = document.getElementById("out"), LIMIT = 20000
  let written = 0
  function write(text, kind) {
    const span = document.createElement("span")
    if (kind) span.className = kind
    span.textContent = text
    out.append(span)
    scrollTo(0, document.body.scrollHeight)
  }
  const hints = {
    NameError: "Diesen Namen kennt Python nicht. Ist er überall gleich geschrieben?",
    SyntaxError: "Hier stimmt die Schreibweise nicht. Fehlt ein Doppelpunkt, eine Klammer oder ein Anführungszeichen?",
    IndentationError: "Die Einrückung passt nicht. Zeilen in einem Block beginnen gleich weit rechts.",
    TypeError: "Diese Werte passen nicht zusammen, zum Beispiel Text und Zahl. str() macht aus einer Zahl einen Text.",
    ValueError: "Mit diesem Wert kann Python hier nichts anfangen. Wurde eine Zahl erwartet?",
    ZeroDivisionError: "Durch null kann man nicht teilen.",
    IndexError: "Diese Stelle gibt es in der Liste nicht. Gezählt wird ab 0.",
  }
  Sk.configure({
    output(text) {
      written += text.length
      if (written > LIMIT) throw new Error("LIMIT")
      write(text)
    },
    read(file) {
      const source = Sk.builtinFiles && Sk.builtinFiles.files[file]
      if (source === undefined) throw new Error("File not found: " + file)
      return source
    },
    inputfun(prompt) {
      return new Promise((resolve) => {
        // Not a form: the sandbox blocks form submission.
        const row = document.createElement("div"), field = document.createElement("input"), send = document.createElement("button")
        write(prompt)
        field.setAttribute("aria-label", prompt || "Eingabe")
        field.autocomplete = "off"
        send.textContent = "Eingeben"
        row.append(field, send)
        out.append(row)
        field.focus()
        const submit = () => {
          row.remove()
          write(field.value + "\\n")
          resolve(field.value)
        }
        send.onclick = submit
        field.onkeydown = (event) => {
          if (event.key === "Enter") submit()
        }
      })
    },
    inputfunTakesPrompt: true,
    // Hands control back regularly, so an endless loop does not freeze the page.
    yieldLimit: 100,
    execLimit: null,
    __future__: Sk.python3,
  })
  Sk.TurtleGraphics = { target: "turtle", width: 340, height: 300 }
  out.textContent = ""
  Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, ${embed(code)}, true)).then(
    () => write("\\nProgramm beendet.", "done"),
    (error) => {
      const text = String(error)
      if (text.includes("LIMIT")) return write("\\nAngehalten: Das Programm gibt sehr viel aus. Endet deine Schleife?", "error")
      const hint = hints[text.split(":")[0]]
      write("\\n" + text.replace(/ on line (\\d+)/, " (Zeile $1)") + (hint ? "\\n" + hint : ""), "error")
    },
  )
</script></html>`
}

/**
 * Page that runs a program unseen with prepared inputs and reports what it
 * did. The turtle is replaced by one that writes down its lines.
 */
export function pythonCheckFrame(engine: string, code: string, inputs: string[]) {
  return `<!doctype html><meta charset="utf-8">${engine}
<script>
  let output = "", asked = 0
  const inputs = ${embed(JSON.stringify(inputs))}, waiting = JSON.parse(inputs)
  const report = (error) => parent.postMessage({ type: "python-check", output, asked, error }, "*")
  Sk.configure({
    output(text) {
      output += text
      if (output.length > 300000) throw new Error("LIMIT")
    },
    read(file) {
      if (file === "src/lib/turtle.js") throw new Error("File not found: " + file)
      if (file === "src/lib/turtle.py") return ${embed(turtleRecorder)}
      const source = Sk.builtinFiles && Sk.builtinFiles.files[file]
      if (source === undefined) throw new Error("File not found: " + file)
      return source
    },
    inputfun() {
      if (!waiting.length) throw new Error("INPUT")
      asked++
      return waiting.shift()
    },
    inputfunTakesPrompt: true,
    yieldLimit: 100,
    execLimit: null,
    __future__: Sk.python3,
  })
  Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, ${embed(code)}, true)).then(
    () => report(null),
    (error) => report(String(error)),
  )
</script>`
}
