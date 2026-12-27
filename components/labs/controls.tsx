import type { ButtonHTMLAttributes, ReactNode } from "react"
import { cn } from "@/lib/utils"

export function LabButton({ primary, className, ...props }: { primary?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 text-base font-medium transition-colors disabled:opacity-40",
        primary ? "border-primary bg-primary text-primary-foreground hover:bg-primary/85" : "border-white/20 hover:border-white/60",
        className,
      )}
      {...props}
    />
  )
}

/** One choice out of a few, as a row of buttons. */
export function Choice<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-11 rounded-full border px-4 text-base transition-colors",
            option.value === value ? "border-primary bg-primary font-medium text-primary-foreground" : "border-white/20 hover:border-white/60",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export const labPanel = "rounded-2xl border border-white/15 bg-black p-4 sm:p-6"

export function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-base text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums sm:text-3xl">{children}</dd>
    </div>
  )
}
