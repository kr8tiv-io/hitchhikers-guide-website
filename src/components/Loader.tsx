import { useProgress } from '@react-three/drei'
import { useEffect, useState } from 'react'
import { experience } from '../state/experience'

export function Loader() {
  const { progress, active } = useProgress()
  const [visible, setVisible] = useState(true)
  const [videoReady, setVideoReady] = useState(false)

  useEffect(() => {
    const video = document.createElement('video')
    video.preload = 'auto'
    video.muted = true
    video.src = '/video/v2-03-wormhole-warp.mp4'
    const onReady = () => setVideoReady(true)
    video.addEventListener('loadeddata', onReady)
    video.load()
    const timeout = window.setTimeout(onReady, 4000)
    return () => {
      video.removeEventListener('loadeddata', onReady)
      window.clearTimeout(timeout)
    }
  }, [])

  const ready = progress >= 100 && !active && videoReady

  useEffect(() => {
    if (!ready) return
    experience.ready = true
    const id = window.setTimeout(() => setVisible(false), 420)
    return () => window.clearTimeout(id)
  }, [ready])

  if (!visible) return null

  return (
    <div className={`loader ${ready ? 'is-done' : ''}`} role="status" aria-live="polite">
      <div className="loader-mark" aria-hidden="true" />
      <p className="loader-kicker">The Hitchhiker&apos;s Guide to Web Design</p>
      <div className="loader-bar">
        <span style={{ width: `${Math.max(8, progress)}%` }} />
      </div>
      <p className="loader-value">{Math.round(progress)}%</p>
    </div>
  )
}
