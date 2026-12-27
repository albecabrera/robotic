"use client"

import { useId, useRef } from "react"
import { cn } from "@/lib/utils"

/** Text field for code: Tab indents, Enter keeps the indentation. */
export function CodeEditor({ value, onChange, label, className }: { value: string; onChange: (code: string) => void; label: string; className?: string }) {
  // Escape lets keyboard users leave the field with Tab.
  const tabLeaves = useRef(false)
  const hint = useId()

  return (
    <>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => (tabLeaves.current = false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") tabLeaves.current = true
          const field = e.currentTarget
          const line = field.value.slice(field.value.lastIndexOf("\n", field.selectionStart - 1) + 1, field.selectionStart)
          let insert = ""
          if (e.key === "Tab" && !e.shiftKey && !tabLeaves.current) insert = "    "
          if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) {
            insert = "\n" + (line.match(/^ */)?.[0] ?? "") + (line.trimEnd().endsWith(":") ? "    " : "")
          }
          if (!insert) return
          e.preventDefault()
          // insertText keeps the browser's undo history, unlike setting the value.
          document.execCommand("insertText", false, insert)
        }}
        aria-label={label}
        aria-describedby={hint}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        className={cn("block h-[24rem] w-full resize-y rounded-xl border border-white/20 bg-black p-4 font-mono text-base leading-7 text-neutral-100", className)}
      />
      <p id={hint} className="mt-2 text-sm text-muted-foreground">
        Mit Esc und danach Tab verlässt du das Feld. Dein Code bleibt auf diesem Gerät gespeichert.
      </p>
    </>
  )
}
