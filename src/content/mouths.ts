// Where each dragon breathes from (Part 22, Drachenkräfte): the mouth on its grown idle picture
// (also its armor pictures, made with the same pose and framing), as a fraction of the picture's
// square canvas, and which way it faces (-1 left, 1 right). Read by eye from the 16 pictures on
// 2026-12-06. The two-headed dragon breathes from both heads.

export interface Mouth {
  x: number
  y: number
  dir: -1 | 1
}

export const MOUTHS: Record<string, Mouth[]> = {
  auster: [{ x: 0.24, y: 0.38, dir: -1 }],
  echo: [{ x: 0.22, y: 0.24, dir: -1 }],
  flasche: [{ x: 0.36, y: 0.24, dir: -1 }],
  koralle: [
    { x: 0.41, y: 0.4, dir: 1 },
    { x: 0.52, y: 0.4, dir: -1 },
  ],
  kristall: [{ x: 0.18, y: 0.3, dir: -1 }],
  lagune: [{ x: 0.27, y: 0.22, dir: -1 }],
  muschel: [{ x: 0.95, y: 0.4, dir: 1 }],
  perle: [{ x: 0.11, y: 0.32, dir: -1 }],
  schatz: [{ x: 0.88, y: 0.33, dir: 1 }],
  schaum: [{ x: 0.13, y: 0.29, dir: -1 }],
  strudel: [{ x: 0.2, y: 0.24, dir: -1 }],
  tang: [{ x: 0.43, y: 0.31, dir: -1 }],
  tiefsee: [{ x: 0.37, y: 0.31, dir: -1 }],
  wal: [{ x: 0.92, y: 0.29, dir: 1 }],
  welle: [{ x: 0.18, y: 0.31, dir: -1 }],
  wrack: [{ x: 0.09, y: 0.31, dir: -1 }],
}

/** A dragon without a reading breathes from the upper left, facing left (most do). */
export const mouthsOf = (kind: string): Mouth[] => MOUTHS[kind] ?? [{ x: 0.25, y: 0.3, dir: -1 }]
