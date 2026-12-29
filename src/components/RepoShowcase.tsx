import { REPO_URL } from '../lib/assets'

const HIGHLIGHTS = [
  'Visual-First Workflow',
  'Auto-Rigged 3D Pipeline',
  'Zero-Slop Production Output',
]

export function RepoShowcase({ opacity }: { opacity: number }) {
  return (
    <section
      id="hitch"
      className="repo-showcase"
      style={{
        opacity,
        transform: `translateX(-50%) translateY(${(1 - opacity) * 28}px) scale(${0.96 + opacity * 0.04})`,
        pointerEvents: opacity > 0.4 ? 'auto' : 'none',
      }}
    >
      <div className="repo-strip">
        <div>
          <p className="repo-badge">OPEN SOURCE</p>
          <h2>kr8tiv-ai/hitchhikers-guide-to-web-design</h2>
          <p className="repo-sub">Spec-Driven 3D and scroll builder</p>
          <ul>
            {HIGHLIGHTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <a className="cta-ghost" href={REPO_URL} target="_blank" rel="noreferrer">
          View on GitHub
        </a>
      </div>
    </section>
  )
}
