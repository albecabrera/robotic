"use client"

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"

export const GRADES = ["5/6", "7/8", "9/10", "EF–Q2"] as const
export type Grade = (typeof GRADES)[number]

const STORAGE_KEY = "esg-informatik-klasse"

interface GradeContextType {
  /** null means "all grades". */
  grade: Grade | null
  setGrade: (grade: Grade | null) => void
}

const GradeContext = createContext<GradeContextType>({ grade: null, setGrade: () => {} })

export const useGrade = () => useContext(GradeContext)

export const gradeLabel = (grade: Grade) => (grade === "EF–Q2" ? "Oberstufe" : `Klasse ${grade}`)

/** Shares the visitor's grade between sections and remembers it on this device. */
export function GradeProvider({ children }: { children: ReactNode }) {
  const [grade, setState] = useState<Grade | null>(null)

  // Read after hydration: the exported HTML is the same for every visitor.
  useEffect(() => {
    try {
      const stored = GRADES.find((g) => g === localStorage.getItem(STORAGE_KEY))
      if (stored) setState(stored)
    } catch {
      // Storage can be blocked; the choice then lasts for this visit only.
    }
  }, [])

  const setGrade = useCallback((next: Grade | null) => {
    setState(next)
    try {
      if (next) localStorage.setItem(STORAGE_KEY, next)
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // See above.
    }
  }, [])

  return <GradeContext.Provider value={{ grade, setGrade }}>{children}</GradeContext.Provider>
}
