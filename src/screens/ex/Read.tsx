import { useEffect, useState } from 'preact/hooks'
import { askOf, askParts, ruleOf } from '../../content/speech.ts'
import { speak } from '../../engine/audio.ts'
import { play } from '../../engine/sfx.ts'
import { gapParts, isGapSentence, sentenceOf } from '../../engine/words.ts'
import { pick, PRAISE, T } from '../../strings.ts'
import { Speak } from '../../ui/Speak.tsx'
import { WordPicture } from '../../ui/WordPicture.tsx'
import { Feedback, HintFeedback, NextButton, type Play } from '../Exercise.tsx'
import { useChoice } from './Choice.tsx'

// Flaschenpost (Part 16): read a whole sentence and tap what fits. Two school formats:
//   Wort wählen  a sentence with a gap and two look-alike words; the other one is struck through.
//   Ende finden  a picture and a sentence start; one of three endings fits the picture.
// The speaker reads only the instruction: reading the sentence is the task. After a right
// answer the whole sentence is read aloud as the model. Wrong picks follow the shared option
// states (Choice.tsx › useChoice): a hint, then the one left is pointed out.

export function Read(p: Play) {
  const { item, attempt: a, next, anchor } = p
  const gap = isGapSentence(item)
  // Shown in a fixed shuffle per item, so the right one is not always first.
  const [options] = useState(() => shuffle(item.options ?? [item.answer]))
  const c = useChoice(p, options)
  const [before, after] = gap ? gapParts(item.prompt) : [item.prompt, '']
  // The gap is as wide as the longest option, so it never gives the answer away by its size.
  const slotCh = Math.max(...options.map((o) => [...o].length))
  // Two words: one wrong tap leaves one, so the tip and the pointer come together (as Austernbank).
  const rule = T.hintRule(ruleOf(item))
  const feedback =
    gap && c.lastOne ? (
      <HintFeedback say={[rule, T.hintChoice]}>
        {rule} <span class="nw">{T.hintChoice}</span>
      </HintFeedback>
    ) : (
      c.feedback
    )

  return (
    <>
      <div class="ex-left">
        <div class="plaque ex-card">
          <div class="ex-ask">
            <Speak text={askParts(item)} />
            {askOf(item)}
          </div>
          {!gap && <WordPicture image={item.image} label={T.picture} />}
          <p class="read-sentence" data-gap={gap ? '' : undefined} ref={anchor} key={c.nudge} data-nudge={c.nudge && !a.done ? '' : undefined}>
            {before}
            {!gap && ' '}
            <span class="read-slot" data-filled={a.done ? '' : undefined} style={{ '--slot-ch': slotCh }}>
              {a.done ? item.answer : ''}
            </span>
            {after}
          </p>
        </div>
        {a.done ? <SentenceFeedback sentence={sentenceOf(item)} /> : feedback && <div key={c.nudge}>{feedback}</div>}
      </div>

      <div class="ex-right">
        <div class="read-options" data-gap={gap ? '' : undefined}>
          {options.map((o) => (
            <button
              type="button"
              class="mark-btn read-btn"
              data-wrong={c.wrong.includes(o) ? '' : undefined}
              data-last={c.lastOne === o ? '' : undefined}
              data-chosen={a.done && item.answer === o ? '' : undefined}
              data-struck={gap && a.done && item.answer !== o ? '' : undefined}
              disabled={c.wrong.includes(o) || (a.done && item.answer !== o)}
              onClick={() => c.pick(o)}
            >
              <span>{o}</span>
            </button>
          ))}
        </div>
        {a.done && <NextButton onClick={next} />}
      </div>
    </>
  )
}

/** Right: a praise line, and the whole sentence read aloud as the model. */
function SentenceFeedback({ sentence }: { sentence: string }) {
  const [line] = useState(() => pick(PRAISE))
  useEffect(() => {
    play('right')
    speak(sentence)
  }, [])
  return (
    <Feedback tone="right" say={[sentence]}>
      {line}
    </Feedback>
  )
}

function shuffle<T>(xs: T[]): T[] {
  const out = [...xs]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
