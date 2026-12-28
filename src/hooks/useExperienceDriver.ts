import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useState } from 'react'
import { sampleChoreography } from '../lib/choreography'
import { mixColor } from '../lib/math'
import { experience, setPointer, setProgress } from '../state/experience'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function useExperienceDriver() {
  const [mobile, setMobile] = useState(() => window.innerWidth < 820)
  const [ui, setUi] = useState(() => sampleChoreography(0, window.innerWidth < 820))

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const applyMotion = () => {
      experience.reducedMotion = media.matches
    }
    applyMotion()
    media.addEventListener('change', applyMotion)

    const onResize = () => setMobile(window.innerWidth < 820)
    window.addEventListener('resize', onResize)

    const onPointer = (event: PointerEvent) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1
      const y = (event.clientY / window.innerHeight) * 2 - 1
      setPointer(x, y, true)
    }
    const onLeave = () => setPointer(0, 0, false)
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)

    return () => {
      media.removeEventListener('change', applyMotion)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
    }
  }, [])

  useGSAP(() => {
    const trigger = ScrollTrigger.create({
      trigger: '.scroll-track',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.35,
      onUpdate: (self) => {
        setProgress(self.progress)
      },
    })

    const sync = () => {
      const shot = sampleChoreography(experience.progress, window.innerWidth < 820)
      setUi(shot)
      const bg = mixColor('#f8fafc', '#05070c', shot.darkness)
      document.documentElement.style.setProperty('--page-bg', bg)
      document.documentElement.style.setProperty('--ink', shot.darkness > 0.45 ? '#f8fafc' : '#0b1220')
      document.body.dataset.scene = String(shot.scene)
    }

    gsap.ticker.add(sync)
    ScrollTrigger.refresh()

    return () => {
      gsap.ticker.remove(sync)
      trigger.kill()
    }
  }, [mobile])

  return { mobile, ui }
}
