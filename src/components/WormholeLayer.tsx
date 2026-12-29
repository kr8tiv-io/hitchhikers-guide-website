import { useEffect, useRef } from 'react'
import { VIDEO, VIDEO_POSTER, VIDEO_WEBM } from '../lib/assets'
import { sampleChoreography } from '../lib/choreography'
import { experience } from '../state/experience'

export function WormholeLayer({ mobile }: { mobile: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const fallbackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.pause()
    let frame = 0

    const tick = () => {
      const shot = sampleChoreography(experience.progress, mobile)
      const wrap = wrapRef.current
      const fallback = fallbackRef.current
      if (wrap) {
        wrap.style.opacity = String(shot.wormhole)
        const local = Math.min(1, Math.max(0, (experience.progress - 0.52) / 0.26))
        wrap.style.transform = `scale(${1 + local * 0.06})`
      }
      if (fallback) fallback.style.opacity = String(shot.wormhole > 0.02 && video.readyState < 2 ? 1 : 0)

      const motionOff = experience.reducedMotion || experience.motionOverride === false
      if (shot.wormhole > 0.02 && !motionOff) {
        if (video.paused) void video.play().catch(() => undefined)
      } else if (!video.paused) {
        video.pause()
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [mobile])

  return (
    <div ref={wrapRef} className="wormhole-layer" aria-hidden="true">
      <video ref={videoRef} poster={VIDEO_POSTER} muted loop playsInline preload="auto" disablePictureInPicture>
        <source src={VIDEO_WEBM} type="video/webm" />
        <source src={VIDEO} type="video/mp4" />
      </video>
      <div ref={fallbackRef} className="wormhole-fallback" />
    </div>
  )
}
