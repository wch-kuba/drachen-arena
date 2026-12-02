import { useEffect, useState } from 'preact/hooks'
import { askOf, askParts, becauseLine, ruleOf } from '../../content/speech.ts'
import { revealCount } from '../../engine/attempt.ts'
import { speak } from '../../engine/audio.ts'
import { play } from '../../engine/sfx.ts'
import { bare, becauseOf, gapParts, sentenceWords, indefinite, singularChange, umlautChange, withoutArticle, wordOf } from '../../engine/words.ts'
import { T } from '../../strings.ts'
import { Keyboard } from '../../ui/Keyboard.tsx'
import { Speak } from '../../ui/Speak.tsx'
import { hasPicture, WordPicture } from '../../ui/WordPicture.tsx'
import { ARENA_SAY_ALOUD } from '../../content/arena-words.ts'
import { Feedback, HintFeedback, NextButton, RightFeedback, type Play } from '../Exercise.tsx'

// The typed exercises: Einzahl und Mehrzahl (2), Fehlende Buchstaben (3), Wörter mit ie (5),
// the typing step of Austernbank and the singular of Strudel (Part 15).
// The child builds the answer in letter cells on the custom keyboard. Feedback: right,
// almost (capitals), graded hints after wrong tries, copy step at the end.

const isUpper = (ch: string | undefined) => !!ch && ch !== ch.toLowerCase()

export function Typed({ item, attempt: a, submit, next, anchor }: Play) {
  const gap = item.type === 'luecke'
  const [before, after] = gap ? gapParts(item.prompt) : ['', '']
  // Nouns start with a capital; a gap inside a word starts small.
  const startUpper = gap ? before === '' && isUpper(item.answer[0]) : isUpper(item.answer[0])
  const word = wordOf(item)
  const plural = item.type === 'mehrzahl' || item.type === 'umlaut'
  const single = item.type === 'einzahl'
  // Arena: the monster's misspelled spell stands on the plaque; the child types the word right.
  // Satzfalle: the spell sits in its sentence. Zauberspruch: the spell is only heard.
  const spell = item.type === 'fehler'
  const trap = item.type === 'satz'
  const heard = item.type === 'diktat'
  // Fangzahn's Hördiktat (Part 19): the word is heard, its picture glows in the monster's lure,
  // and it is typed on a free line with no cells, so nothing gives its length away. Each wrong
  // try shows one more letter of the word.
  const lure = item.type === 'hoeren'
  // Wörter mit ie without a picture yet (Part 7): the spoken word carries the task.
  const listenFirst = (item.type === 'ie' && !hasPicture(item.image)) || item.type === 'diktat' || lure

  const [text, setText] = useState('')
  const [upper, setUpper] = useState(startUpper)
  const [nudge, setNudge] = useState(0)
  // Editing after feedback hides the verdict until the next try.
  const [fresh, setFresh] = useState(false)

  // Fehlerzauber without a picture that names the word: the word is read, so the spell can't pass for another word.
  const saySpell = spell && (!hasPicture(item.image) || ARENA_SAY_ALOUD.has(item.answer))
  useEffect(() => {
    if (listenFirst || saySpell) speak([askOf(item), word])
  }, [])

  const verdict = a.last
  const right = a.done
  const showVerdict = verdict && !fresh
  const ans = [...item.answer]
  /** Room for a few extra letters past the answer, so a wrong (longer) try can be typed. */
  const max = lure ? FREE_MAX : ans.length + (gap ? 1 : 3)

  // Functional updates: a fast hardware keyboard can send several keys before one render.
  const type = (ch: string) => {
    if (right) return
    setText((t) => ([...t].length >= max ? t : t + ch))
    setUpper(false)
    setFresh(true)
  }

  const back = () => {
    if (right) return
    setText((t) => {
      const rest = [...t].slice(0, -1).join('')
      if (rest.length === 0) setUpper(startUpper)
      return rest
    })
    setFresh(true)
  }

  const check = () => {
    const at = submit(text)
    setFresh(false)
    if (at.done) return
    setNudge((n) => n + 1)
    // Once letters are revealed (or the answer is shown) the child starts fresh on top of the
    // model; before that (rule hint, "almost") the typed letters stay so they can be fixed.
    if (at.last?.kind === 'wrong' && (at.hint >= 2 || lure)) {
      setText('')
      setUpper(startUpper)
    }
    // A single-letter gap has no letters to reveal: the word is read again instead.
    if (gap && at.hint === 2 && revealCount(item) === 0) speak(word)
  }

  // Cells: one per letter of the answer (plus room while typing past it).
  const typed = [...text]
  const reveal = lure ? Math.min(a.wrongs, ans.length) : a.hint >= 3 ? ans.length : a.hint >= 2 ? revealCount(item) : 0
  const flagged = new Set(showVerdict && verdict.kind === 'almost' ? verdict.flag : [])
  const width = Math.max(ans.length, typed.length)
  const cells = Array.from({ length: width }, (_, i) => {
    const ch = typed[i]
    const model = !ch && i < reveal ? ans[i] : undefined
    return { ch, model, flag: flagged.has(i), cursor: i === typed.length && !right }
  })

  // Mehrzahl: the vowel that changes, highlighted in the rule hint and in the singular.
  // Strudel: the same, backwards (ä → a), in the plural.
  const change = item.hint ? undefined : plural ? umlautChange(item.prompt, item.answer) : single ? singularChange(item) : undefined
  const rule = change ? (
    <>
      Tipp: Aus <b class="hl">{change.from}</b> wird <b class="hl">{change.to}</b>.
    </>
  ) : (
    T.hintRule(ruleOf(item))
  )
  const ruleSay = [T.hintRule(ruleOf(item))]

  let feedback = null
  const because = single && right ? becauseOf(item) : undefined
  if (because) feedback = <BecauseFeedback item={item} />
  else if (right) feedback = spell || trap || heard ? <RightFeedback line={T.spellBroken} /> : <RightFeedback />
  else if (lure && showVerdict && verdict.kind === 'almost')
    feedback = <Feedback tone="almost">{verdict.reason === 'noun-case' ? T.almostNoun : T.almostCase}</Feedback>
  else if (lure && reveal > 0) {
    const line = reveal >= ans.length ? T.hintShow : reveal === 1 ? T.letterFirst : T.letterMore
    feedback = (
      <Feedback tone="almost" say={[line, word]}>
        {line}
      </Feedback>
    )
  }
  else if (showVerdict && verdict.kind === 'almost')
    feedback = <Feedback tone="almost">{verdict.reason === 'noun-case' ? T.almostNoun : T.almostCase}</Feedback>
  else if (a.hint === 1)
    feedback = (
      <HintFeedback say={item.type === 'ie' ? [word] : ruleSay}>{rule}</HintFeedback>
    )
  else if (a.hint === 2)
    feedback =
      reveal > 0 ? (
        <Feedback tone="almost">{T.hintStart}</Feedback>
      ) : (
        <Feedback tone="almost" say={[word]}>
          {T.hintListen}
        </Feedback>
      )
  else if (a.hint === 3) feedback = <Feedback tone="almost">{T.hintShow}</Feedback>

  const singular = withoutArticle(item.prompt)
  // Strudel: the singular's article stands before the cells; only the noun is typed.
  const lead = single ? item.article : undefined
  // Austernbank: the pearls already decided the vowel, so it is marked from the start.
  const hl = change && (a.hint >= 1 || (item.type === 'umlaut' && change)) ? change : undefined

  return (
    <>
      <div class="ex-left">
        <div class="plaque ex-card">
          <div class="ex-ask">
            <Speak text={askParts(item)} />
            {askOf(item)}
          </div>
          {spell ? (
            <>
              <WordPicture image={item.image} label={word} />
              <Spell text={item.prompt} broken={right} />
            </>
          ) : trap ? (
            <TrapSentence item={item} broken={right} />
          ) : lure ? (
            <Lure image={item.image} word={word} caught={right} />
          ) : heard ? (
            <p class="spell spell-heard" data-broken={right ? '' : undefined}>
              <SpellBlot />
              <Speak big text={[word]} label={T.listen} />
            </p>
          ) : listenFirst ? (
            <Speak big text={[word]} label={T.listen} />
          ) : (
            <WordPicture image={item.image} label={plural || single ? word : T.picture} />
          )}
          {single && (
            <p class="ex-word strudel-word" data-right={right ? '' : undefined}>
              <span class="nw">
                <small>viele</small>{' '}
                {because ? (
                  <>
                    {[...because.plural].slice(0, change!.at).join('')}
                    <mark class="hl">{[...because.plural].slice(change!.at, change!.at + change!.from.length).join('')}</mark>
                    {[...because.plural].slice(change!.at + change!.from.length).join('')}
                  </>
                ) : hl ? (
                  <>
                    {[...singular].slice(0, hl.at).join('')}
                    <mark class="hl">{[...singular].slice(hl.at, hl.at + hl.from.length).join('')}</mark>
                    {[...singular].slice(hl.at + hl.from.length).join('')}
                  </>
                ) : (
                  singular
                )}
              </span>{' '}
              <small>– {item.article === 'die' ? 'eine' : 'ein'} …</small>
            </p>
          )}
          {item.type === 'umlaut' && change && (
            <p class="ex-change" aria-hidden="true">
              <b class="hl">{change.from}</b> → <b class="hl">{change.to}</b>
            </p>
          )}
          {plural && (
            <p class="ex-word">
              {/* "eine Hand" stays on one line; "– viele …" may wrap below it. */}
              <span class="nw">
                <small>{indefinite(item.prompt)}</small>{' '}
                {hl ? (
                  <>
                    {[...singular].slice(0, hl.at).join('')}
                    <mark class="hl">{[...singular].slice(hl.at, hl.at + hl.from.length).join('')}</mark>
                    {[...singular].slice(hl.at + hl.from.length).join('')}
                  </>
                ) : (
                  singular
                )}
              </span>{' '}
              <small>– viele …</small>
            </p>
          )}
        </div>

        {feedback && <div key={`${a.hint}-${nudge}-${right}`}>{feedback}</div>}
      </div>

      <div class="ex-right">
        {lure ? (
          <FreeLine typed={typed} ghost={ans.slice(typed.length, reveal)} right={right} nudge={nudge} anchor={anchor} />
        ) : (
        <div
          class="cells"
          ref={anchor}
          data-gap={gap ? '' : undefined}
          data-state={right ? 'right' : nudge ? 'nudge' : undefined}
          // Cell units across the row: the cells, plus the given letters (each ~0.6 of a cell).
          style={{ '--n': width + 0.6 * [...before, ...after].length + (lead ? 0.6 * (lead.length + 1) : 0) }}
          key={nudge}
          aria-live="polite"
        >
          {lead && <span class="cell-fixed cell-article">{lead}</span>}
          {before && <span class="cell-fixed">{before}</span>}
          {cells.map((c) => (
            <span
              class="cell"
              data-filled={c.ch ? '' : undefined}
              data-flag={c.flag ? '' : undefined}
              data-reveal={c.model ? '' : undefined}
              data-cursor={c.cursor && !c.model ? '' : undefined}
            >
              {c.ch ?? c.model ?? ''}
            </span>
          ))}
          {after && <span class="cell-fixed">{after}</span>}
        </div>
        )}

        {right ? (
          <NextButton onClick={next} />
        ) : (
          <Keyboard
            upper={upper}
            onKey={type}
            onBackspace={back}
            onShift={() => setUpper(!upper)}
            onDone={check}
            canSubmit={text.length > 0}
          />
        )}
      </div>
    </>
  )
}

/** Room on the free line: enough for any word, so the line itself never hints at the length. */
const FREE_MAX = 16

/**
 * Hördiktat: Fangzahn's lure, a glowing bulb on a bent stalk with the word's picture inside.
 * Without a picture the bulb holds the speaker. Caught (typed right): the light turns gold.
 */
function Lure({ image, word, caught }: { image?: string; word: string; caught: boolean }) {
  const pic = hasPicture(image)
  return (
    <div class="lure" data-caught={caught ? '' : undefined}>
      <svg class="lure-stalk" viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M118 4C80-2 44 6 60 58" />
      </svg>
      <span class="lure-bulb">{pic ? <WordPicture image={image} label={word} /> : <Speak big text={[word]} label={T.listen} />}</span>
      {pic && <Speak big text={[word]} label={T.listen} />}
    </div>
  )
}

/**
 * Hördiktat: one free writing line instead of letter cells. Typed letters sit on an ink baseline;
 * the letters a hint has shown wait as gold ghosts after them, to be typed over.
 */
function FreeLine({ typed, ghost, right, nudge, anchor }: { typed: string[]; ghost: string[]; right: boolean; nudge: number; anchor: Play['anchor'] }) {
  return (
    <div class="free-line" ref={anchor} data-state={right ? 'right' : nudge ? 'nudge' : undefined} key={nudge} role="textbox" aria-readonly="true" aria-label={T.freeLine} aria-live="polite" lang="de">
      <span class="free-text">
        {typed.map((ch, i) => (
          <span style={{ '--i': i }}>{ch}</span>
        ))}
      </span>
      {!right && <span class="free-caret" aria-hidden="true" />}
      {ghost.length > 0 && <span class="free-ghost" aria-hidden="true">{ghost.join('')}</span>}
    </div>
  )
}

/**
 * Fehlerzauber: the monster's spell, the word as it wrote it, in dark ink on a blot of ink.
 * Broken (the child typed it right): the ink cracks and drains away, the letters fall apart.
 */
const SpellBlot = () => (
  <svg class="spell-blot" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true">
    <path d="M14 40c-6-14 6-28 24-30 12-8 34-6 46-2 16-6 40-6 54 0 18-4 40 2 46 16 10 10 8 26-4 34-6 12-26 16-42 12-14 6-38 6-52 0-16 6-40 4-50-6-16 0-26-12-22-24z" />
  </svg>
)

/** Satzfalle, typing step: the sentence with the found word as the monster's spell in it. */
function TrapSentence({ item, broken }: { item: Play['item']; broken: boolean }) {
  return (
    <p class="trap-line" lang="de">
      {sentenceWords(item).map((t, i) =>
        i === item.at ? (
          <>
            <Spell text={bare(t)} broken={broken} small />
            {t.length > bare(t).length && <span class="trap-punct">{t.slice(bare(t).length)}</span>}{' '}
          </>
        ) : (
          <>{t} </>
        ),
      )}
    </p>
  )
}

function Spell({ text, broken, small = false }: { text: string; broken: boolean; small?: boolean }) {
  return (
    <span class="spell" data-small={small ? '' : undefined} data-broken={broken ? '' : undefined} lang="de">
      <SpellBlot />
      <span class="spell-word">
        {[...text].map((ch, i) => (
          <span style={{ '--i': i }}>{ch}</span>
        ))}
      </span>
    </span>
  )
}

/** Strudel, right on an umlaut word: the link to the plural, "Wände mit ä, weil es von Wand kommt.", read aloud. */
function BecauseFeedback({ item }: { item: Play['item'] }) {
  const line = becauseLine(item)!
  useEffect(() => {
    play('right')
    speak(line)
  }, [])
  return (
    <Feedback tone="right" say={[line]}>
      {line}
    </Feedback>
  )
}
