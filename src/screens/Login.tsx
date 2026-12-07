import { useState } from 'preact/hooks'
import type { LoginResult } from '../engine/sync.ts'
import { T } from '../strings.ts'
import { IconBack } from '../ui/art.tsx'

// Opening a saved game on this device (Part 20, phase B). The parent sets the login in the
// admin panel and hands it over; it is typed here once per device, then the device stays in.
// Native inputs on purpose: the login may hold digits and "-", and a password manager can
// fill them. The form sits at the top, so the system keyboard never covers the button.

interface Props {
  onLogin: (login: string, password: string) => Promise<LoginResult>
  /** The game arrived on this device. */
  onDone: () => void
  onBack: () => void
  /** Preview only: start with this answer's message. */
  initial?: Exclude<LoginResult, 'ok'>
}

export function Login({ onLogin, onDone, onBack, initial }: Props) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [shown, setShown] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState(initial)
  const ready = login.trim().length > 0 && password.length > 0

  const submit = async (e: Event) => {
    e.preventDefault()
    if (!ready || busy) return
    setBusy(true)
    setProblem(undefined)
    const r = await onLogin(login.trim().toLowerCase(), password)
    if (r === 'ok') return onDone()
    setBusy(false)
    setProblem(r)
  }

  return (
    <div class="login grotto">
      <header class="login-top">
        <button type="button" class="btn-round" aria-label={T.back} onClick={onBack}>
          <IconBack />
        </button>
        <h1>{T.loginTitle}</h1>
      </header>

      <form class="plaque login-form" onSubmit={submit}>
        <p class="login-lead">{T.loginLead}</p>

        <label class="login-field">
          <span>{T.loginName}</span>
          <input
            type="text"
            name="username"
            value={login}
            autocomplete="username"
            autocapitalize="none"
            autocorrect="off"
            spellcheck={false}
            enterkeyhint="next"
            maxLength={64}
            onInput={(e) => setLogin(e.currentTarget.value)}
          />
        </label>

        <div class="login-field">
          <label for="login-password">{T.loginPassword}</label>
          <div class="login-secret">
            <input
              id="login-password"
              // One input, two faces; preact's types want a single literal here.
              type={(shown ? 'text' : 'password') as 'text'}
              name="password"
              value={password}
              autocomplete="current-password"
              autocapitalize="none"
              autocorrect="off"
              spellcheck={false}
              enterkeyhint="go"
              maxLength={128}
              onInput={(e) => setPassword(e.currentTarget.value)}
            />
            <button type="button" class="login-show" aria-pressed={shown} onClick={() => setShown(!shown)}>
              {shown ? T.loginHide : T.loginShow}
            </button>
          </div>
        </div>

        <p class="login-problem" role="alert" data-empty={problem ? undefined : ''}>
          {problem && T.loginProblem[problem]}
        </p>

        <button type="submit" class="btn-gold" disabled={!ready || busy}>
          {busy ? T.loginBusy : T.loginGo}
        </button>
      </form>
    </div>
  )
}
