import { REPO_URL } from '../lib/assets'

export function HeroCopy({ opacity }: { opacity: number }) {
  return (
    <section
      id="top"
      className="hero-copy"
      style={{ opacity, pointerEvents: opacity > 0.4 ? 'auto' : 'none' }}
    >
      <h1>
        The Hitchhiker&apos;s
        <br />
        Guide to
        <br />
        Web Design
      </h1>
      <span className="hero-rule" aria-hidden="true" />
      <p>Visual-first 3D web experiences built at light speed.</p>
      <a className="cta-pill" href={REPO_URL} target="_blank" rel="noreferrer">
        Start Building
      </a>
    </section>
  )
}
