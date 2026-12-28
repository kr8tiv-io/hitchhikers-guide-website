import { REPO_URL } from '../lib/assets'

export function FooterBar({ opacity }: { opacity: number }) {
  return (
    <footer className="site-footer" style={{ opacity, pointerEvents: opacity > 0.4 ? 'auto' : 'none' }}>
      <p>The Hitchhiker&apos;s Guide to Web Design</p>
      <nav aria-label="Footer">
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          Docs
        </a>
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          Open Source
        </a>
        <a href="#hitch">$HITCH</a>
      </nav>
      <p className="panic">DON&apos;T PANIC.</p>
    </footer>
  )
}
