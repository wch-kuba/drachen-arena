// Arena spelling (Part 18): made mistakes for Fehlerzauber, and whether a stored wrong answer
// is close enough to the word to show as the monster's spell. Pure, no content imports.

import type { SpellPattern } from './types.ts'

/**
 * Candidate mistakes per pattern, tried in order on the first match. The first one that changes
 * the word into something that is not a real word wins (Klinke → "Klinge" is a real word, so it
 * becomes "Klincke"). The mistakes are the ones children make: ß → ss, ck → k, ei → ai, ie → i.
 */
const RULES: Record<SpellPattern, [RegExp, string][]> = {
  au: [[/au/, 'ou'], [/au/, 'ao']],
  ei: [[/ei/, 'ai']],
  eu: [[/eu/, 'oi']],
  ie: [[/ie/, 'i']],
  i: [[/i/, 'ie']],
  sz: [[/ß/, 'ss'], [/ß/, 's']],
  ss: [[/ss/, 'ß']],
  double: [[/([bdfgklmnprst])\1/, '$1']],
  ck: [[/ck/, 'k'], [/ck/, 'kk']],
  tz: [[/tz/, 'z']],
  nk: [[/nk/, 'ng'], [/nk/, 'nck']],
  ng: [[/ng/, 'nk'], [/ng/, 'n']],
  chk: [[/^ch/, 'k']],
  ch: [[/ch/, 'sch'], [/ch/, 'g']],
  ae: [[/ä/, 'e']],
}

const capital = (s: string) => s.charAt(0) === s.charAt(0).toUpperCase() && s.charAt(0) !== s.charAt(0).toLowerCase()

/**
 * One mistake in the pattern's place, keeping the first letter's case. `known` holds real words
 * (lowercase) the mistake must not turn into. Undefined if no rule fits the word.
 */
export function misspell(word: string, pattern: SpellPattern, known: ReadonlySet<string> = new Set()): string | undefined {
  const lower = word.toLowerCase()
  for (const [re, to] of RULES[pattern]) {
    if (!re.test(lower)) continue
    const out = lower.replace(re, to)
    if (out === lower || known.has(out)) continue
    return capital(word) ? out.charAt(0).toUpperCase() + out.slice(1) : out
  }
  return undefined
}

/** Edit distance (insert, delete, change one letter). Short words only. */
export function distance(a: string, b: string): number {
  const x = [...a]
  const y = [...b]
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j)
  for (let i = 1; i <= x.length; i++) {
    const row = [i]
    for (let j = 1; j <= y.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1))
    }
    prev = row
  }
  return prev[y.length]
}

/**
 * A stored wrong answer is worth showing as the spell when it is a real try at the word:
 * not the word itself (in any case), and only a few letters off ("Hauten" for "Hüte" is,
 * "x" is not).
 */
export function isNearMiss(wrong: string | undefined, word: string): wrong is string {
  if (!wrong) return false
  const w = wrong.trim()
  if (!w || w.toLowerCase() === word.toLowerCase()) return false
  return distance(w.toLowerCase(), word.toLowerCase()) <= Math.max(3, Math.ceil(word.length / 2))
}
