'use client'

import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Application } from '@splinetool/runtime'
import { cn } from '@/lib/utils'

const Spline = lazy(() => import('@splinetool/react-spline'))

/** Without a graphics card the scene would block the page for seconds. */
function hasFastWebGL(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true })
  } catch {
    return false
  }
}

/** The live scene only adds pointer tracking, so skip it where that is useless or costly. */
function wantsLiveScene(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
  return (
    window.matchMedia('(min-width: 1024px) and (hover: hover) and (prefers-reduced-motion: no-preference)').matches &&
    !connection?.saveData &&
    hasFastWebGL()
  )
}

class SplineErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? null : this.props.children
  }
}

interface SplineSceneProps {
  scene: string
  /** Still image shown first, and permanently when the live scene is not loaded. */
  poster: string
  className?: string
}

/**
 * Shows the poster immediately and swaps in the live scene (about 2 MB with
 * its runtime) once the pointer reaches it. Starting the scene blocks the page
 * for a moment, so it must not happen while someone clicks or scrolls elsewhere.
 * Rendering stops off screen.
 */
export function SplineScene({ scene, poster, className }: SplineSceneProps) {
  const container = useRef<HTMLDivElement>(null)
  const [requested, setRequested] = useState(false)
  const [app, setApp] = useState<Application | null>(null)

  useEffect(() => {
    const element = container.current
    const start = () => {
      if (wantsLiveScene()) setRequested(true)
    }
    element?.addEventListener('pointerenter', start, { once: true })
    return () => element?.removeEventListener('pointerenter', start)
  }, [])

  useEffect(() => {
    if (!app || !container.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) app.play()
      else app.stop()
    })
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [app])

  return (
    <div ref={container} aria-hidden="true" className={cn('relative', className)}>
      <img
        src={poster}
        alt=""
        width={609}
        height={747}
        fetchPriority="high"
        className={cn('absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500', app && 'opacity-0')}
      />
      {requested && (
        <SplineErrorBoundary>
          <Suspense fallback={null}>
            <Spline
              scene={scene}
              onLoad={setApp}
              className={cn('absolute inset-0 h-full w-full transition-opacity duration-500', !app && 'opacity-0')}
            />
          </Suspense>
        </SplineErrorBoundary>
      )}
    </div>
  )
}
