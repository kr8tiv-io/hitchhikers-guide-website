import { HERO_POSTER } from '../lib/assets'

export function HeroPoster({ hidden }: { hidden: boolean }) {
  return (
    <div className={`hero-poster ${hidden ? 'is-hidden' : ''}`} aria-hidden="true">
      <img src={HERO_POSTER} alt="" width={1920} height={1080} />
    </div>
  )
}
