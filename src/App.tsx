import { useEffect, useState } from 'react'
import { ClosingSection } from './components/ClosingSection'
import { ErrorBoundary } from './components/ErrorBoundary'
import { FinaleBar } from './components/FinaleBar'
import { FooterBar } from './components/FooterBar'
import { HeroBackdrop } from './components/HeroBackdrop'
import { HeroCopy } from './components/HeroCopy'
import { HeroPoster } from './components/HeroPoster'
import { Nav } from './components/Nav'
import { ProofSlot } from './components/ProofSlot'
import { StillExperience } from './components/StillExperience'
import { WormholeLayer } from './components/WormholeLayer'
import { useExperienceDriver } from './hooks/useExperienceDriver'
import { canUseWebGL } from './lib/webgl'
import { experience } from './state/experience'
import { ExperienceCanvas } from './three/ExperienceCanvas'

export default function App() {
  const [webgl, setWebgl] = useState(() => canUseWebGL())
  const [canvasKey, setCanvasKey] = useState(0)
  const [firstFrame, setFirstFrame] = useState(false)
  const { compact, heroActive, navDark, motion } = useExperienceDriver(true)
  const live = motion && webgl && !experience.webglFailed

  useEffect(() => {
    document.getElementById('static-shell')?.setAttribute('hidden', '')
    const onFirst = () => setFirstFrame(experience.firstFrame)
    window.addEventListener('hh-first-frame', onFirst)
    const onRetry = () => {
      experience.webglFailed = false
      setWebgl(true)
      setCanvasKey((value) => value + 1)
    }
    window.addEventListener('hh-webgl-retry', onRetry)
    return () => {
      window.removeEventListener('hh-first-frame', onFirst)
      window.removeEventListener('hh-webgl-retry', onRetry)
    }
  }, [])

  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    if (!hash) return
    const node = document.getElementById(hash === 'top' ? 'top' : hash)
    if (node) {
      node.scrollIntoView({ block: 'start' })
      if (node instanceof HTMLElement) node.focus({ preventScroll: true })
    }
  }, [live, motion])

  if (!motion) {
    return (
      <>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav dark={false} motion={motion} />
        <main id="main">
          <StillExperience />
        </main>
      </>
    )
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav dark={navDark} motion={motion} />
      <div className="experience">
        <HeroPoster hidden={firstFrame && live} />
        {live ? <HeroBackdrop mobile={compact} /> : null}
        {live ? <WormholeLayer mobile={compact} /> : null}
        {live ? <FinaleBar mobile={compact} /> : null}
        {live ? (
          <ErrorBoundary
            fallback={
              <p className="webgl-fallback">The 3D scene could not start. The page content is still available below.</p>
            }
            onError={() => {
              experience.webglFailed = true
              setWebgl(false)
            }}
          >
            <ExperienceCanvas key={canvasKey} mobile={compact} />
          </ErrorBoundary>
        ) : (
          <p className="webgl-fallback">3D is unavailable in this browser. The guide, sample, and links still work.</p>
        )}
        <div className="overlay">
          <HeroCopy active={heroActive} />
        </div>
        <div className="scroll-track" aria-hidden="true" />
      </div>
      <main id="main" className="after-stage">
        <ProofSlot />
        <ClosingSection />
        <FooterBar />
      </main>
    </>
  )
}
