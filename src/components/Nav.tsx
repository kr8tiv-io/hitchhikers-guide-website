import { DOCS_URL, GITHUB_URL } from '../lib/copy'
import { setMotionOverride } from '../hooks/useExperienceDriver'

type NavProps = {
  dark: boolean
  motion: boolean
}

function scrollToId(id: string) {
  const node = document.getElementById(id)
  if (!node) return
  node.scrollIntoView({ behavior: motionSafe(), block: 'start' })
  if (node instanceof HTMLElement) {
    node.focus({ preventScroll: true })
  }
}

function motionSafe(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

export function Nav({ dark, motion }: NavProps) {
  return (
    <header className={`site-nav ${dark ? 'is-dark' : ''}`}>
      <a
        className="brand-mark"
        href="#top"
        aria-label="Guide home"
        onClick={(event) => {
          event.preventDefault()
          scrollToId('top')
          history.replaceState(null, '', '#top')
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
          href="#showcase"
          onClick={(event) => {
            event.preventDefault()
            scrollToId('showcase')
            history.pushState(null, '', '#showcase')
          }}
        >
          Showcase
        </a>
        <a href={DOCS_URL} target="_blank" rel="noreferrer">
          Docs
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <button
          type="button"
          className="motion-toggle"
          aria-pressed={motion}
          onClick={() => setMotionOverride(!motion)}
        >
          {motion ? 'Less motion' : 'More motion'}
        </button>
      </nav>
    </header>
  )
}
