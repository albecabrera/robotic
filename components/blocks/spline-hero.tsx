'use client'

import { SplineScene } from "@/components/ui/splite"
import { Card } from "@/components/ui/card"
import { Spotlight } from "@/components/ui/spotlight"
import { GlowingButton } from "@/components/ui/glowing-button"
import { GradePicker } from "@/components/ui/grade-picker"
import { planHref } from "@/content/plans"
import { gradeLabel, useGrade } from "@/contexts/grade-context"
import { url } from "@/lib/url"

export function SplineSceneBasic() {
  const { grade } = useGrade()

  return (
    <Card className="relative min-h-[520px] w-full overflow-hidden border border-white/10 bg-black/[0.96] shadow-2xl sm:min-h-[560px] lg:min-h-[500px]">
      <Spotlight size={300} />
      <div className="flex flex-col lg:min-h-[500px] lg:flex-row">
        <div className="relative z-10 flex flex-[3] flex-col justify-center p-6 sm:p-8 lg:pl-12 lg:pr-6">
          <p className="mb-4 w-fit rounded-full border border-white/15 px-3 py-1 text-sm font-medium text-neutral-300">
            Elisabeth-Selbert-Gesamtschule Bonn · Informatik
          </p>
          <h1 className="bg-gradient-to-b from-neutral-50 to-neutral-400 bg-clip-text text-[clamp(2rem,4.5vw,3.25rem)] font-bold leading-[1.1] tracking-tight text-transparent" style={{ fontFamily: 'var(--font-display)' }}>
            Informatik an der ESG
          </h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-neutral-300 sm:text-lg">
            Hier findest du Lehrpläne, Übungen, Projekte und Lernvideos für den Informatikunterricht bei Herrn Cabrera.
          </p>
          <p className="mt-6 text-base font-medium text-neutral-50">In welcher Klasse bist du?</p>
          <GradePicker className="mt-3" />
          <div className="mt-6 flex flex-wrap gap-3">
            <GlowingButton href="#materialien" glowColor="#a3e635">
              {grade ? `Materialien für ${gradeLabel(grade)}` : "Materialien ansehen"}
            </GlowingButton>
            <GlowingButton href={url(grade ? planHref(grade) : "/lehrplaene/")} glowColor="#22d3ee">
              {grade ? `Lehrplan ${gradeLabel(grade)}` : "Lehrpläne ansehen"}
            </GlowingButton>
          </div>
        </div>
        <div className="relative flex-[2] min-h-[260px] lg:min-h-0">
          <SplineScene
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            poster={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/hero-robot.webp`}
            className="h-full min-h-[260px] w-full"
          />
        </div>
      </div>
    </Card>
  )
}
