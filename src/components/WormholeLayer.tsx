import { useEffect, useRef } from 'react'
import { VIDEO } from '../lib/assets'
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
    let lastSeek = 0

    const tick = () => {
      const shot = sampleChoreography(experience.progress, mobile)
      const wrap = wrapRef.current
      const fallback = fallbackRef.current
      if (wrap) wrap.style.opacity = String(shot.wormhole)
      if (fallback) fallback.style.opacity = String(experience.videoLagging ? shot.wormhole : 0)

      if (shot.wormhole > 0.01 && video.duration) {
        const local = Math.min(1, Math.max(0, (experience.progress - 0.58) / 0.2))
        const target = local * Math.max(0, video.duration - 0.05)
        const now = performance.now()
        if (Math.abs(video.currentTime - target) > 0.04 && now - lastSeek > 30) {
          const started = performance.now()
          video.currentTime = target
          lastSeek = now
          experience.videoLagging = performance.now() - started > 24
        } else if (Math.abs(video.currentTime - target) <= 0.08) {
          experience.videoLagging = false
        }
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [mobile])

  return (
    <div ref={wrapRef} className="wormhole-layer" aria-hidden="true">
      <video
        ref={videoRef}
        src={VIDEO}
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
      />
      <div ref={fallbackRef} className="wormhole-fallback" />
    </div>
  )
}
