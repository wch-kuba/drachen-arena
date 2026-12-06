import { mouthsOf } from '../content/mouths.ts'
import { goodsPic } from './images.ts'

// Drachenkräfte (Part 22): a dragon's breath, drawn in SVG over its square picture and played
// once per `shot`. Gold and turquoise only (the Two Treasures Rule), every shape inked. Looks only.
// The parent sizes this layer exactly over the picture's canvas (same box, `position: absolute`).
// Reduced motion: the global rule collapses the animation; nothing else depends on it.

export type BreathKind = 'fire' | 'ice' | 'lightning' | 'bubbles'

interface Props {
  kind: BreathKind
  /** The dragon whose mouth it comes from (`content/mouths.ts`). */
  dragon: string
  /** Change it to play the breath again. */
  shot: number
}

export function Breath({ kind, dragon, shot }: Props) {
  if (!shot) return null
  return (
    <svg class="breath" data-kind={kind} viewBox="0 0 100 100" aria-hidden="true" key={shot}>
      <BreathShapes kind={kind} dragon={dragon} />
    </svg>
  )
}

/** The breath on the picture's 0..100 canvas, for drawing inside another SVG (the hoard scene). */
export function BreathShapes({ kind, dragon, tilt = 0, reach = 58 }: { kind: BreathKind; dragon: string; tilt?: number; reach?: number }) {
  return (
    <g class="breath">
      {mouthsOf(dragon).map((m, i) => (
        // The shapes point right from the mouth; scale(-1) turns them for a dragon facing left.
        <g transform={`translate(${m.x * 100} ${m.y * 100}) scale(${m.dir} 1) rotate(${tilt})`} key={i}>
          <Stream kind={kind} reach={reach} />
        </g>
      ))}
    </g>
  )
}

/** The painted stream (`goods/breath-<kind>`), its left edge at the mouth, growing out of it.
 *  Drawn shapes stand in if the picture is missing. */
function Stream({ kind, reach }: { kind: BreathKind; reach: number }) {
  const p = goodsPic(`breath-${kind}`)
  if (!p) return <g transform="scale(1.35)">{SHAPES[kind]}</g>
  const w = reach
  const h = (w * p.h) / p.w
  return <image class="breath-paint" href={p.src} x="-2" y={-h / 2} width={w} height={h} />
}

/** Shapes drawn pointing right (+x) from the mouth at 0,0, in canvas percent (the fallback). */
const SHAPES: Record<BreathKind, preact.JSX.Element> = {
  fire: (
    <g class="breath-fire">
      <path class="flame f1" d="M0 0 C 10 -9, 26 -10, 40 -4 C 30 -2, 30 2, 40 4 C 26 10, 10 9, 0 0 Z" />
      <path class="flame f2" d="M2 0 C 10 -5, 20 -6, 30 -2 C 23 0, 23 1, 30 2 C 20 6, 10 5, 2 0 Z" />
      <path class="flame f3" d="M4 0 C 9 -2.5, 14 -3, 19 -1 C 15 0, 15 0.5, 19 1 C 14 3, 9 2.5, 4 0 Z" />
    </g>
  ),
  ice: (
    <g class="breath-ice">
      {[
        [10, -6, 18],
        [16, 3, -12],
        [24, -2, 30],
        [30, 7, -25],
        [36, -8, 10],
      ].map(([x, y, r], i) => (
        <path class="shard" style={{ '--x': `${x}px`, '--y': `${y}px`, animationDelay: `${i * 60}ms` }} transform={`rotate(${r})`} d="M0 -4 L2 0 L0 4 L-2 0 Z" />
      ))}
      <ellipse class="frost" cx="18" cy="0" rx="18" ry="7" />
    </g>
  ),
  lightning: (
    <g class="breath-bolt">
      <path class="bolt b1" d="M0 0 L12 -5 L10 -1 L24 -6 L20 -1 L38 -4" />
      <path class="bolt b2" d="M0 0 L14 4 L11 7 L26 5 L22 9 L36 8" />
    </g>
  ),
  bubbles: (
    <g class="breath-bubbles">
      {[
        [8, -2, 2.6],
        [15, 3, 3.4],
        [22, -4, 2.2],
        [28, 2, 3.8],
        [35, -3, 2.8],
      ].map(([x, y, r], i) => (
        <circle class="ring" style={{ '--x': `${x}px`, '--y': `${y}px`, animationDelay: `${i * 70}ms` }} r={r} />
      ))}
    </g>
  ),
}
