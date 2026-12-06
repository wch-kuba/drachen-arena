import { useEffect, useLayoutEffect, useRef } from 'preact/hooks'
import sheets from '../content/arena-manifest.json'
import { pic } from './images.ts'

// Arena sprites (Part 18): a sheet of frames cut from a short generated clip (scripts/gen-flap.ts
// › arena). The monster's idle loops; a hit, an attack and the flee play once. A small frame
// player instead of CSS steps, because a play-once sheet must stop on its last frame.
// Reduced motion: the first frame stands still (and `onEnd` still comes, after the clip's time).

interface Sheet {
  src: string
  w: number
  h: number
  cols: number
  rows: number
  frames: number
  ms: number
}

export const sheetOf = (name: string): Sheet | undefined => {
  const s = (sheets as Record<string, Sheet>)[name]
  return s && { ...s, src: import.meta.env.BASE_URL + s.src }
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  name: string
  loop?: boolean
  /** Played once: called when the last frame has shown. */
  onEnd?: () => void
  /** Shown when the sheet is missing: a still picture key (e.g. "boss/krake"). */
  fallback?: string
  class?: string
}

export function Sprite({ name, loop = false, onEnd, fallback, class: cls }: Props) {
  const s = sheetOf(name)
  const img = useRef<HTMLImageElement>(null)
  const end = useRef(onEnd)
  end.current = onEnd

  // A new sheet starts on its first frame before it is painted; otherwise it shows for a moment
  // at the old sheet's offset (half frames when the two sheets have a different number of rows).
  useLayoutEffect(() => {
    if (img.current) img.current.style.transform = ''
  }, [name])

  useEffect(() => {
    if (!s) {
      const t = window.setTimeout(() => end.current?.(), 900)
      return () => clearTimeout(t)
    }
    if (still()) {
      const t = window.setTimeout(() => end.current?.(), s.ms)
      return () => clearTimeout(t)
    }
    let raf = 0
    let shown = -1
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = (now - t0) / s.ms
      if (!loop && t >= 1) {
        end.current?.()
        return
      }
      const f = Math.floor((loop ? t % 1 : t) * s.frames)
      if (f !== shown && img.current) {
        shown = f
        const col = f % s.cols
        const row = Math.floor(f / s.cols)
        img.current.style.transform = `translate(${(-col * 100) / s.cols}%, ${(-row * 100) / s.rows}%)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [name])

  if (!s) {
    const p = fallback ? pic(fallback) : undefined
    return p ? <img class={cls} src={p.src} width={p.w} height={p.h} alt="" draggable={false} /> : null
  }
  return (
    <span class={cls ? `sprite ${cls}` : 'sprite'} style={{ aspectRatio: `${s.w} / ${s.h}` }}>
      <img ref={img} src={s.src} width={s.w * s.cols} height={s.h * s.rows} style={{ width: `${s.cols * 100}%` }} alt="" draggable={false} />
    </span>
  )
}
