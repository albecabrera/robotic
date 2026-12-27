"use client"

import type { ReactNode } from "react"
import { LazyMotion } from "motion/react"

const loadFeatures = () => import("@/lib/motion-features").then((module) => module.default)

/**
 * Loads the animation code after the page is usable. `strict` makes a
 * `motion.*` element throw, because it would bring the full library back:
 * use `import * as m from "motion/react-m"` and `m.*` instead.
 *
 * Animations may move content but never hide it (`opacity: 0`): until this code
 * has loaded, or if it fails to load, the page has to be readable.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  )
}
