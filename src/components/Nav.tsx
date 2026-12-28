import { REPO_URL } from '../lib/assets'

type NavProps = {
  dark: boolean
}

function scrollToProgress(progress: number) {
  const max = document.documentElement.scrollHeight - window.innerHeight
  window.scrollTo({ top: max * progress, behavior: 'smooth' })
}

export function Nav({ dark }: NavProps) {
  return (
    <header className={`site-nav ${dark ? 'is-dark' : ''}`}>
      <a
        className="brand-mark"
        href="#top"
        aria-label="Guide home"
        onClick={(event) => {
          event.preventDefault()
          scrollToProgress(0)
        }}
      >
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="16" stroke="currentColor" strokeWidth="3" />
          <ellipse cx="32" cy="32" rx="24" ry="8" stroke="currentColor" strokeWidth="2.4" transform="rotate(-18 32 32)" />
          <circle cx="32" cy="32" r="3.5" fill="currentColor" />
        </svg>
      </a>
      <nav aria-label="Primary">
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault()
            scrollToProgress(0)
          }}
        >
          Guide
        </a>
        <a
          href="#showcase"
          onClick={(event) => {
            event.preventDefault()
            scrollToProgress(0.42)
          }}
        >
          Showcase
        </a>
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a
          href="#hitch"
          onClick={(event) => {
            event.preventDefault()
            scrollToProgress(1)
          }}
        >
          $HITCH
        </a>
      </nav>
    </header>
  )
}
