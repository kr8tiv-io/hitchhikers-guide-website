import { HERO_POSTER } from '../lib/assets'
import { HERO_PITCH, HERO_SUPPORT, PRIMARY_CTA, SECONDARY_CTA } from '../lib/copy'
import { ClosingSection } from './ClosingSection'
import { FooterBar } from './FooterBar'
import { ProofSlot } from './ProofSlot'

export function StillExperience() {
  return (
    <div className="still-experience">
      <section id="top" className="still-hero" tabIndex={-1}>
        <img src={HERO_POSTER} alt="Bright gallery studio used as the opening still." width={1920} height={1080} />
        <div className="still-hero-copy">
          <h1>
            The Hitchhiker&apos;s
            <br />
            Guide to
            <br />
            Web Design
          </h1>
          <p>{HERO_PITCH}</p>
          <p className="hero-support">{HERO_SUPPORT}</p>
          <div className="hero-actions">
            <a className="cta-pill" href="#try">
              {PRIMARY_CTA}
            </a>
            <a className="cta-text" href="#showcase">
              {SECONDARY_CTA}
            </a>
          </div>
        </div>
      </section>
      <ProofSlot />
      <ClosingSection />
      <FooterBar />
    </div>
  )
}
