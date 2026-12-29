import { HERO_PITCH, HERO_SUPPORT, PRIMARY_CTA, SECONDARY_CTA, TRY_IT_URL } from '../lib/copy'

type HeroCopyProps = {
  active: boolean
}

export function HeroCopy({ active }: HeroCopyProps) {
  return (
    <section
      id="top"
      className="hero-copy"
      tabIndex={-1}
      inert={!active}
      aria-hidden={!active}
      style={{
        pointerEvents: active ? 'auto' : 'none',
      }}
    >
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
      <p className="hero-fallback-link">
        <a href={TRY_IT_URL} target="_blank" rel="noreferrer">
          Open the sample instructions
        </a>
      </p>
    </section>
  )
}
