import { CLOSING_LINE, CLOSING_SUPPORT, GITHUB_URL, PRIMARY_CTA, TRY_IT_URL } from '../lib/copy'

export function ClosingSection() {
  return (
    <section id="try" className="closing" tabIndex={-1}>
      <h2>{CLOSING_LINE}</h2>
      <p>{CLOSING_SUPPORT}</p>
      <div className="hero-actions">
        <a className="cta-pill" href={TRY_IT_URL} target="_blank" rel="noreferrer">
          {PRIMARY_CTA}
        </a>
        <a className="cta-text" href={GITHUB_URL} target="_blank" rel="noreferrer">
          View the builder on GitHub
        </a>
      </div>
      <ol className="try-steps">
        <li>Install Node 22 or newer.</li>
        <li>
          Clone <a href={GITHUB_URL}>kr8tiv-ai/hitchhikers-guide-to-web-design</a>.
        </li>
        <li>
          Run <code>node scripts/start.mjs</code>.
        </li>
        <li>Choose Try the Guided Sample (Mostly Towels). No Grok key is needed.</li>
      </ol>
    </section>
  )
}
