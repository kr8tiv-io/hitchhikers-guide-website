import { useEffect, useRef } from 'react'
import { REPO_URL } from '../lib/assets'
import { DOCS_URL, GITHUB_URL, PANIC_SIGNATURE, SITE_TITLE } from '../lib/copy'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

export function FinaleBar({ mobile }: { mobile: boolean }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const tick = () => {
      const shot = sampleChoreography(experience.progress, mobile)
      if (ref.current) {
        ref.current.style.opacity = String(shot.finale)
        ref.current.style.pointerEvents = shot.finale > 0.6 ? 'auto' : 'none'
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [mobile])

  return (
    <div ref={ref} className="finale-bar">
      <p>{SITE_TITLE}</p>
      <nav aria-label="Finale">
        <a href={DOCS_URL}>Docs</a>
        <a href={GITHUB_URL}>GitHub</a>
        <a href={REPO_URL}>Open Source</a>
      </nav>
      <p className="panic">{PANIC_SIGNATURE}</p>
    </div>
  )
}
