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

function scrubVideo(video: HTMLVideoElement | null, local: number, active: boolean) {
  if (!video) return
  if (!video.paused) video.pause()
  if (!active || !Number.isFinite(video.duration) || video.duration <= 0) return
  const target = Math.min(1, Math.max(0, local)) * Math.max(0, video.duration - 0.04)
  if (Math.abs(video.currentTime - target) > 0.03) video.currentTime = target
}

export function HeroBackdrop({ mobile }: { mobile: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const galleryRef = useRef<HTMLVideoElement>(null)
  const dropRef = useRef<HTMLVideoElement>(null)
  const galleryLayer = useRef<HTMLDivElement>(null)
  const dropLayer = useRef<HTMLDivElement>(null)
  const cyanRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const gallery = galleryRef.current
    const drop = dropRef.current
    gallery?.pause()
    drop?.pause()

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
      if (cyanRef.current) {
        const wave = Math.sin(shot.progress * Math.PI * 2)
        cyanRef.current.style.transform = `translate3d(${(wave * 2.5).toFixed(2)}%, ${(wave * 0.8).toFixed(2)}%, 0)`
        cyanRef.current.style.opacity = String(0.7 + 0.3 * (0.5 + 0.5 * wave))
      }

      const motionOff = experience.reducedMotion || experience.motionOverride === false
      scrubVideo(gallery, shot.plateLocal, !motionOff && shot.galleryOn > 0.02)
      scrubVideo(drop, shot.dropU, !motionOff && shot.dropPlate > 0.02)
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
          <video ref={galleryRef} muted playsInline poster={HERO_POSTER} preload="auto">
            <source src={HERO_VIDEO_WEBM} type="video/webm" />
            <source src={HERO_VIDEO_MP4} type="video/mp4" />
          </video>
        )}
        <div ref={cyanRef} className="hero-cyan" />
      </div>
      <div ref={dropLayer} className="hero-plate drop-plate">
        {experience.reducedMotion ? (
          <img src={DROP_POSTER} alt="" />
        ) : (
          <video ref={dropRef} muted playsInline poster={DROP_POSTER} preload="auto">
            <source src={DROP_VIDEO_WEBM} type="video/webm" />
            <source src={DROP_VIDEO_MP4} type="video/mp4" />
          </video>
        )}
      </div>
    </div>
  )
}
