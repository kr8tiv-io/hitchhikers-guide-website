import { FooterBar } from './components/FooterBar'
import { HeroCopy } from './components/HeroCopy'
import { Loader } from './components/Loader'
import { Nav } from './components/Nav'
import { RepoShowcase } from './components/RepoShowcase'
import { WormholeLayer } from './components/WormholeLayer'
import { useExperienceDriver } from './hooks/useExperienceDriver'
import { ExperienceCanvas } from './three/ExperienceCanvas'

export default function App() {
  const { mobile, ui } = useExperienceDriver()

  return (
    <>
      <Loader />
      <div className="experience">
        <WormholeLayer mobile={mobile} />
        <ExperienceCanvas mobile={mobile} />
        <div className="overlay">
          <Nav dark={ui.darkness > 0.45} />
          <HeroCopy opacity={ui.heroOpacity} />
          <RepoShowcase opacity={ui.finale} />
          <FooterBar opacity={ui.finale} />
        </div>
        <div className="scroll-track" aria-hidden="true" />
      </div>
    </>
  )
}
