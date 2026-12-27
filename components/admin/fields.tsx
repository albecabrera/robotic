import { useId, type InputHTMLAttributes, type ReactNode } from "react"

const control = "mt-1.5 block min-h-12 w-full rounded-lg border border-white/25 bg-black px-3 text-lg"

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-base font-medium">{label}</label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1 text-base text-muted-foreground">{hint}</p>}
    </div>
  )
}

interface Props<T> {
  label: string
  hint?: string
  value: T
  onChange: (value: T) => void
}

export function TextField({ label, hint, value, onChange, ...input }: Props<string> & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  const id = useId()
  return (
    <Field id={id} label={label} hint={hint}>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint && `${id}-hint`} className={control} {...input} />
    </Field>
  )
}

/** One entry per line. */
export function ListField({ label, hint, value, onChange }: Props<string>) {
  const id = useId()
  return (
    <Field id={id} label={label} hint={hint}>
      <textarea id={id} rows={4} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint && `${id}-hint`} className={`${control} py-2 leading-7`} />
    </Field>
  )
}

export function SelectField({ label, hint, value, onChange, options }: Props<string> & { options: { value: string; label: string }[] }) {
  const id = useId()
  return (
    <Field id={id} label={label} hint={hint}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={control}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </Field>
  )
}

export function Problem({ children }: { children: string | null }) {
  return <p role="alert" className="min-h-7 text-lg text-red-300">{children}</p>
}
