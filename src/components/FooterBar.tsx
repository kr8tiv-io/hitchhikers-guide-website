import { DOCS_URL, GITHUB_URL, PANIC_SIGNATURE, SITE_TITLE } from '../lib/copy'

export function FooterBar() {
  return (
    <footer className="site-footer">
      <p>{SITE_TITLE}</p>
      <nav aria-label="Footer">
        <a href={DOCS_URL} target="_blank" rel="noreferrer">
          Docs
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </nav>
      <p className="panic">{PANIC_SIGNATURE}</p>
    </footer>
  )
}
