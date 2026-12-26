"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"

interface MaterialCardProps {
  level: string
  title: string
  items: string
  index?: number
}

export function MaterialCard({ level, title, items, index = 0 }: MaterialCardProps) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-50px 0px" })

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 22, scale: 0.93 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ type: "spring", stiffness: 260, damping: 22, delay: index * 0.08 }}
      className="relative rounded-2xl border bg-card p-5 sm:p-6 shadow-sm overflow-hidden"
    >
      <p className="relative z-10 text-sm font-medium text-muted-foreground">{level}</p>
      <h3 className="relative z-10 mt-1 heading-3 sm:mt-3">{title}</h3>
      <p className="relative z-10 mt-1 text-base sm:mt-3 leading-7 text-muted-foreground">{items}</p>
    </motion.article>
  )
}
