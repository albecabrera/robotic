"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

const BASE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/3d`

/** Every loop rendered by blender/render.py. */
export type LoopName =
  | "blocks" | "phone" | "browser" | "tree"
  | "bits" | "sorting" | "chip" | "network" | "lock" | "society"
  | "stack" | "hanoi" | "automaton" | "server" | "globe"
  | "book" | "heart" | "message"
  | "webpage" | "snake" | "weather" | "robot" | "database" | "chatbot"
  | "stage-materials" | "stage-projects" | "stage-videos"

interface BlenderLoopProps {
  name: LoopName
  /** Leave empty when the loop only illustrates adjacent text. */
  alt?: string
  className?: string
}

/**
 * Muted 3D loop rendered in Blender on pure black. Card loops blend into the
 * dark surface with `mix-blend-screen`; stage scenes fill their frame.
 * Card loops must share a stacking context with that surface: a z-index,
 * opacity or transform on a wrapper in between brings the black box back.
 *
 * Nothing is fetched until the loop approaches the viewport, playback stops
 * once it leaves, and with reduced motion only the still poster is shown.
 */
export function BlenderLoop({ name, alt = "", className }: BlenderLoopProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const isStage = name.startsWith("stage-")

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false

    const sync = () => {
      if (visible) video.poster = `${BASE}/${name}.webp`
      if (visible && !reduced.matches) {
        if (!video.src) video.src = `${BASE}/${name}.mp4`
        // Autoplay can be refused (e.g. iOS low power mode); the poster stays.
        video.play().catch(() => {})
      } else {
        video.pause()
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        sync()
      },
      { rootMargin: "120px" },
    )
    observer.observe(video)
    reduced.addEventListener("change", sync)
    return () => {
      observer.disconnect()
      reduced.removeEventListener("change", sync)
    }
  }, [name])

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="none"
      tabIndex={-1}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn(
        "pointer-events-none select-none",
        isStage ? "h-full w-full object-cover" : "aspect-square object-contain mix-blend-screen",
        className,
      )}
    />
  )
}
