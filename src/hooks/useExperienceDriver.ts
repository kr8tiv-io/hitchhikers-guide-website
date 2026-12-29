import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useState } from 'react'
import { sampleChoreography } from '../lib/choreography'
import { compactMedia, isCompactViewport } from '../lib/layout'
import { mixColor } from '../lib/math'
import { experience, motionEnabled, setPointer, setProgress } from '../state/experience'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function useExperienceDriver(enabled: boolean) {
  const [compact, setCompact] = useState(() => isCompactViewport())
  const [motion, setMotion] = useState(() => motionEnabled())
  const [heroActive, setHeroActive] = useState(true)
  const [navDark, setNavDark] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const applyMotion = () => {
      experience.reducedMotion = media.matches
      setMotion(motionEnabled())
    }
    applyMotion()
    media.addEventListener('change', applyMotion)

    const compactQuery = compactMedia()
    const onCompact = () => setCompact(compactQuery.matches)
    onCompact()
    compactQuery.addEventListener('change', onCompact)

    const onPointer = (event: PointerEvent) => {
      if (!motionEnabled()) return
      const x = (event.clientX / window.innerWidth) * 2 - 1
      const y = (event.clientY / window.innerHeight) * 2 - 1
      setPointer(x, y, true)
    }
    const onLeave = () => setPointer(0, 0, false)
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)

    const onVisibility = () => {
      experience.hidden = document.hidden
    }
    document.addEventListener('visibilitychange', onVisibility)

    const onMotionToggle = () => setMotion(motionEnabled())
    window.addEventListener('hh-motion-change', onMotionToggle)

    return () => {
      media.removeEventListener('change', applyMotion)
      compactQuery.removeEventListener('change', onCompact)
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('hh-motion-change', onMotionToggle)
    }
  }, [])

  useGSAP(() => {
    if (!enabled || !motionEnabled()) {
      setProgress(0)
      return
    }

    const trigger = ScrollTrigger.create({
      trigger: '.scroll-track',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        setProgress(self.progress)
      },
    })
    setProgress(trigger.progress)

    let lastHero = true
    let lastDark = false
    const sync = () => {
      if (experience.hidden) return
      const shot = sampleChoreography(experience.progress, isCompactViewport())
      const root = document.documentElement
      root.style.setProperty('--hero-opacity', String(shot.heroOpacity))
      root.style.setProperty('--hero-exit', String(shot.heroShift))
      const finaleLift = shot.finale * 0.08
      const bg = mixColor('#f4f7fa', '#05070c', Math.max(0, shot.darkness - finaleLift))
      root.style.setProperty('--page-bg', bg)
      root.style.setProperty('--ink', shot.darkness > 0.45 ? '#f8fafc' : '#0b1220')
      document.body.dataset.scene = String(shot.scene)
      document.body.dataset.progress = shot.progress.toFixed(3)
      const nextHero = shot.heroOpacity > 0.4
      const nextDark = shot.darkness > 0.45
      if (nextHero !== lastHero) {
        lastHero = nextHero
        setHeroActive(nextHero)
      }
      if (nextDark !== lastDark) {
        lastDark = nextDark
        setNavDark(nextDark)
      }
    }

    gsap.ticker.add(sync)
    ScrollTrigger.refresh()

    return () => {
      gsap.ticker.remove(sync)
      trigger.kill()
    }
  }, [compact, enabled, motion])

  return { compact, heroActive, navDark, motion }
}

export function setMotionOverride(value: boolean | null) {
  experience.motionOverride = value
  window.dispatchEvent(new Event('hh-motion-change'))
}
