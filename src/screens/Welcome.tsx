import { T } from '../strings.ts'
import { DRAGONS } from '../content/dragons.ts'
import { HoardScene } from '../ui/art.tsx'
import { NameEntry } from '../ui/NameEntry.tsx'

// First start: the child types their own name, so the grotto can greet them.
// In v2 the parent sets and changes the name in parent mode. The child's first egg already
// lies on the hoard: the story starts on the very first screen.

/** `onLogin`: the quiet way in for a device that should open a game saved on the server (Part 20). */
export function Welcome({ onName, onLogin }: { onName: (name: string) => void; onLogin?: () => void }) {
  return (
    <div class="welcome grotto">
      <div class="welcome-head">
        <h1>{T.hello('')}</h1>
        <div class="welcome-ledge">
          <HoardScene size={0.25} on={{ egg: DRAGONS[0].id }} />
        </div>
      </div>
      <div class="welcome-act">
        <NameEntry label={T.askName} onDone={onName} />
        {onLogin && (
          <button type="button" class="reward-home welcome-login" onClick={onLogin}>
            {T.loginHave}
          </button>
        )}
      </div>
    </div>
  )
}
