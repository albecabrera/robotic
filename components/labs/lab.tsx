"use client"

import dynamic from "next/dynamic"
import type { ComponentType } from "react"
import type { LabId } from "@/content/labs"

// Each lab is its own download.
const components: Record<LabId, ComponentType> = {
  binaer: dynamic(() => import("./binary-lab").then((m) => m.BinaryLab)),
  caesar: dynamic(() => import("./caesar-lab").then((m) => m.CaesarLab)),
  sortieren: dynamic(() => import("./sorting-lab").then((m) => m.SortingLab)),
  automaten: dynamic(() => import("./automaton-lab").then((m) => m.AutomatonLab)),
  sql: dynamic(() => import("./sql-lab").then((m) => m.SqlLab)),
}

export function Lab({ id }: { id: LabId }) {
  const Component = components[id]
  return <Component />
}
