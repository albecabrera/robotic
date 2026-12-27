"use client"

import { useState } from "react"
import { Choice, labPanel } from "@/components/labs/controls"
import { ALPHABET, shift } from "@/lib/labs/caesar"

function Disc({ shiftBy }: { shiftBy: number }) {
  const ring = (radius: number, className: string) =>
    [...ALPHABET].map((letter, i) => {
      const angle = (i / 26) * 2 * Math.PI - Math.PI / 2
      return (
        <text
          key={letter}
          // Rounded, because server and browser may differ in the last digits.
          x={(Math.cos(angle) * radius).toFixed(2)}
          y={(Math.sin(angle) * radius).toFixed(2)}
          transform={`rotate(${((i / 26) * 360).toFixed(2)} ${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)})`}
          textAnchor="middle"
          dominantBaseline="central"
          className={className}
        >
          {letter}
        </text>
      )
    })

  return (
    <svg viewBox="-150 -150 300 300" role="img" aria-label={`Aus A wird ${ALPHABET[shiftBy]}`} className="mx-auto block w-full max-w-80">
      <circle r="145" className="fill-neutral-900 stroke-white/20" />
      {ring(127, "fill-neutral-100 text-[17px] font-semibold")}
      <circle r="108" className="fill-amber-300" />
      <g style={{ transform: `rotate(${(-shiftBy / 26) * 360}deg)` }} className="transition-transform duration-300">
        {ring(90, "fill-black text-[17px] font-semibold")}
      </g>
      <circle r="68" className="fill-black" />
      <text textAnchor="middle" y="-6" className="fill-neutral-400 text-[14px]">Schlüssel</text>
      <text textAnchor="middle" y="28" className="fill-neutral-100 text-[34px] font-bold">{shiftBy}</text>
    </svg>
  )
}

export function CaesarLab() {
  const [mode, setMode] = useState<"encrypt" | "crack">("encrypt")
  const [text, setText] = useState("Treffen um drei im Computerraum")
  const [secret, setSecret] = useState("KDSSB GHU FRPSXWHU LVW DQ")
  const [key, setKey] = useState(3)

  return (
    <div>
      <Choice
        label="Was möchtest du tun?"
        value={mode}
        onChange={setMode}
        options={[{ value: "encrypt", label: "Verschlüsseln" }, { value: "crack", label: "Knacken" }]}
      />

      {mode === "encrypt" ? (
        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1fr_20rem]">
          <div>
            <label className="block text-base font-medium" htmlFor="caesar-text">Deine Nachricht</label>
            <textarea
              id="caesar-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              className="mt-2 block w-full rounded-xl border border-white/20 bg-black p-4 text-lg"
            />
            <label className="mt-6 block text-base font-medium" htmlFor="caesar-key">Schlüssel: {key}</label>
            <input
              id="caesar-key"
              type="range"
              min={0}
              max={25}
              value={key}
              onChange={(e) => setKey(Number(e.target.value))}
              className="mt-2 h-11 w-full accent-amber-300"
            />
            <p className="mt-4 text-base text-muted-foreground">Verschlüsselt</p>
            <output htmlFor="caesar-text caesar-key" className={`${labPanel} mt-2 block break-words font-mono text-lg leading-8`}>
              {shift(text, key) || "…"}
            </output>
          </div>
          <Disc shiftBy={key} />
        </div>
      ) : (
        <div className="mt-6">
          <label className="block text-base font-medium" htmlFor="caesar-secret">Geheimtext</label>
          <textarea
            id="caesar-secret"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            rows={2}
            className="mt-2 block w-full rounded-xl border border-white/20 bg-black p-4 font-mono text-lg"
          />
          <p className="mt-6 text-lg">Alle 25 Möglichkeiten auf einmal. Welche ergibt einen Sinn?</p>
          <ol className="mt-3 border-b border-border">
            {Array.from({ length: 25 }, (_, i) => i + 1).map((k) => (
              <li key={k} className="grid grid-cols-[2.5rem_1fr] border-t border-border py-2 text-base leading-7">
                <span className="tabular-nums text-muted-foreground">{k}</span>
                <span className="break-words font-mono">{shift(secret, -k)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
