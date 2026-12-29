import { useEffect, useRef } from 'react'
import {
  DROP_POSTER,
  DROP_VIDEO_MP4,
  DROP_VIDEO_WEBM,
  HERO_POSTER,
  HERO_VIDEO_MP4,
  HERO_VIDEO_WEBM,
} from '../lib/assets'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

export function HeroBackdrop({ mobile }: { mobile: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const galleryRef = useRef<HTMLVideoElement>(null)
  const dropRef = useRef<HTMLVideoElement>(null)
  const galleryLayer = useRef<HTMLDivElement>(null)
  const dropLayer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const gallery = galleryRef.current
    const drop = dropRef.current
    const motionOff = experience.reducedMotion || experience.motionOverride === false
    if (gallery && !motionOff) void gallery.play().catch(() => undefined)
    if (drop && !motionOff) void drop.play().catch(() => undefined)

    let frame = 0
    const tick = () => {
      const shot = sampleChoreography(experience.progress, mobile)
      const wrap = wrapRef.current
      if (wrap) {
        wrap.style.opacity = String(Math.max(shot.galleryOn, shot.dropPlate))
        wrap.style.transform = 'none'
      }
      if (galleryLayer.current) {
        galleryLayer.current.style.opacity = String(shot.galleryOn)
        galleryLayer.current.style.transform = `translate3d(0, ${shot.heroShift * -8}%, 0) scale(${1 + shot.heroShift * 0.03})`
      }
      if (dropLayer.current) {
        dropLayer.current.style.opacity = String(shot.dropPlate)
        const tilt = shot.dropU
        dropLayer.current.style.transform = `translate3d(0, ${(-tilt * 4).toFixed(2)}%, 0) scale(${(1.14 + tilt * 0.04).toFixed(3)})`
      }

      const pauseAll = motionOff || (shot.galleryOn < 0.02 && shot.dropPlate < 0.02)
      if (gallery) {
        if (pauseAll || shot.galleryOn < 0.02) gallery.pause()
        else if (gallery.paused) void gallery.play().catch(() => undefined)
      }
      if (drop) {
        if (pauseAll || shot.dropPlate < 0.02) drop.pause()
        else if (drop.paused) void drop.play().catch(() => undefined)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [mobile])

  return (
    <div ref={wrapRef} className="hero-backdrop" aria-hidden="true">
      <div ref={galleryLayer} className="hero-plate">
        {experience.reducedMotion ? (
          <img src={HERO_POSTER} alt="" />
        ) : (
          <video ref={galleryRef} muted loop playsInline autoPlay poster={HERO_POSTER} preload="auto">
            <source src={HERO_VIDEO_WEBM} type="video/webm" />
            <source src={HERO_VIDEO_MP4} type="video/mp4" />
          </video>
        )}
        <div className="hero-cyan" />
      </div>
      <div ref={dropLayer} className="hero-plate drop-plate">
        {experience.reducedMotion ? (
          <img src={DROP_POSTER} alt="" />
        ) : (
          <video ref={dropRef} muted loop playsInline poster={DROP_POSTER} preload="auto">
            <source src={DROP_VIDEO_WEBM} type="video/webm" />
            <source src={DROP_VIDEO_MP4} type="video/mp4" />
          </video>
        )}
      </div>
    </div>
  )
}
