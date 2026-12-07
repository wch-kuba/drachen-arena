import { useEffect, useState } from 'preact/hooks'
import { UpdatePrompt } from './UpdatePrompt.tsx'
import { LANDS, type LandId } from './lands.ts'
import { SEED } from './content/seed.ts'
import { ARENA } from './content/arena-words.ts'
import { GameProvider, useGame } from './engine/game.tsx'
import { arenaOpen, eggKind, goalFill, goalLeft, goalOf, isUnlocked, nextLand, pickDragon, STAGES, stepDue, UNLOCK_ORDER } from './engine/rewards.ts'
import { armorWorn, earned, guardOf, setGuard, wearArmor } from './engine/market.ts'
import { atmosphereHere } from './engine/sfx.ts'
import { emptyProfile, saveProfile } from './engine/storage.ts'
import type { Dragon, Profile } from './engine/types.ts'
import { Collection } from './screens/Collection.tsx'
import { Market, type View } from './screens/Market.tsx'
import { Flight } from './screens/Flight.tsx'
import { Grow } from './screens/Grow.tsx'
import { Hatch } from './screens/Hatch.tsx'
import { Home } from './screens/Home.tsx'
import { Login } from './screens/Login.tsx'
import type { Guard, OnHoard } from './ui/art.tsx'
import type { BreathKind } from './ui/Breath.tsx'
import { T } from './strings.ts'
import { Reward, type RewardGoal } from './screens/Reward.tsx'
import { Session } from './screens/Session.tsx'
import { Welcome } from './screens/Welcome.tsx'
import { Arena } from './screens/Arena.tsx'
import { MONSTERS } from './content/monsters.ts'
import { MONSTER_LINES } from './strings.ts'

// The game runs on the engine with the seed content (Part 5) and the reward loop (Part 6).
// `#/vorschau` lists every key screen with demo data for review; `#/<screen>` opens one.

const SCREENS = {
  home: 'Grotte',
  laute: 'Laute',
  mehrzahl: 'Mehrzahl',
  lesen: 'Flaschenpost',
  umlaut: 'Austernbank',
  einzahl: 'Strudel',
  gross: 'Walbucht',
  luecke: 'Fehlende Buchstaben',
  kurzlang: 'Kurz oder lang',
  ie: 'i oder ie?',
  drachen: 'Drachen',
  willkommen: 'Erster Start',
  anmelden: 'Anmelden',
  'anmelden-fehler': 'Anmelden, falsche Daten (Demo)',
  belohnung: 'Belohnung',
  'belohnung-ei': 'Belohnung, Ei voll',
  'belohnung-drache': 'Belohnung, Drache wird gefüttert',
  'belohnung-satt': 'Belohnung, Drache satt',
  schluepfen: 'Ei schlüpft',
  wachsen: 'Drache wächst',
  'wachsen-gross': 'Drache wird groß, neues Ei',
  'grotte-drache': 'Grotte, Drache wird gefüttert (Demo)',
  'grotte-ei': 'Grotte, großer Drache mit Ei (Demo)',
  'drachen-demo': 'Drachen (Demo)',
  'belohnung-perfekt': 'Belohnung, alles beim ersten Mal',
  'belohnung-ei-90': 'Belohnung, Ei fast voll',
  'grotte-ei-90': 'Grotte, Ei fast voll (Demo)',
  'grotte-hort': 'Grotte mit Hort-Wächter in Rüstung und Hort-Sachen (Demo)',
  karte: 'Drachenkarte (Demo)',
  'karte-ruestung': 'Drachenkarte mit Rüstung (Demo)',
  flug: 'Drachenflug zum Ei',
  'flug-wieder': 'Drachenflug von der Karte',
  arena: 'Arena',
  'arena-intro': 'Arena, Krake taucht auf (Demo)',
  'arena-kampf': 'Arena, Kampf (Demo)',
  'arena-sieg': 'Arena, Krake flieht (Demo)',
  'arena-pokal': 'Arena, Belohnung mit Trophäe (Demo)',
  tiefsee: 'Tiefsee-Arena',
  'tiefsee-intro': 'Tiefsee-Arena, Fangzahn taucht auf (Demo)',
  'tiefsee-ei': 'Tiefsee-Arena, das Ei kämpft (Demo)',
  'tiefsee-kampf': 'Tiefsee-Arena, Kampf (Demo)',
  'tiefsee-kampf-ei': 'Tiefsee-Arena, Kampf mit dem Ei (Demo)',
  'tiefsee-sieg': 'Tiefsee-Arena, Fangzahn flieht (Demo)',
  markt: 'Drachenmarkt',
  'markt-laden': 'Drachenmarkt, der Laden (Demo)',
  'markt-kategorien': 'Drachenmarkt, Kategorien (Demo)',
  'markt-ruestung': 'Drachenmarkt, Rüstung (Demo)',
  'markt-hort': 'Drachenmarkt, Hort (Demo)',
  'markt-kraefte': 'Drachenmarkt, Kräfte (Demo)',
  'markt-leer': 'Drachenmarkt, noch kein großer Drache (Demo)',
  'demo-drache': 'Testprofil: großer Drache (nur Dev)',
} as const
type Screen = keyof typeof SCREENS

const route = () => location.hash.replace(/^#\/?/, '')

function useRoute() {
  const [r, setR] = useState(route())
  useEffect(() => {
    const on = () => setR(route())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r
}

/** Land items and the Arena's (Part 18), loaded and stored together. */
const ITEMS = [...SEED, ...ARENA]

const go = (r: string) => (location.hash = `#/${r}`)

const noop = () => {}

/** Home, with the moments that come first: naming the child, a ready egg, a dragon that grew. */
function HomeScreen() {
  const game = useGame()
  const { data, setChildName, hatchDragon } = game
  const p = data.profile
  // Keeps the hatch open for its last beat ("Hallo, Funkel!") after the egg is saved as a dragon.
  const [hatching, setHatching] = useState<string>()
  // The atmosphere (music + water) plays on Home, not over the welcome or the hatch.
  const due = !!p.childName && !hatching && stepDue(p)
  const home = !!p.childName && !p.pendingHatch && !p.pendingGrowth && !hatching && !due
  useEffect(() => (home ? atmosphereHere() : undefined), [home])
  // A goal filled outside a finished round (the child left a round early): take the step here,
  // so the egg hatches or the dragon grows instead of waiting for the next full round.
  useEffect(() => {
    if (due) game.takeStep()
  }, [due])
  // A saved game can be opened here while this one has no login of its own (Part 20).
  const onLogin = game.account && !game.account.hasLogin ? () => go('anmelden') : undefined
  if (!p.childName) return <Welcome onName={setChildName} onLogin={onLogin} />
  if (due) return null
  const kind = p.pendingHatch ?? hatching
  if (kind) {
    return (
      <Hatch
        key={kind}
        kind={kind}
        onName={(name) => {
          const open = nextLand(p)
          setHatching(kind)
          hatchDragon(name)
          return LANDS.find((l) => l.id === open)
        }}
        onDone={() => setHatching(undefined)}
      />
    )
  }
  const grew = p.pendingGrowth && p.dragons.find((d) => d.id === p.pendingGrowth!.id)
  if (p.pendingGrowth && grew) {
    const land = p.pendingGrowth.land
    return (
      <Grow
        key={`${grew.id}-${grew.stage}`}
        dragon={grew}
        land={LANDS.find((l) => l.id === land)}
        nextEgg={'egg' in goalOf(p) ? eggKind(p) : undefined}
        onDone={game.seeGrowth}
      />
    )
  }
  const last = p.lastLand && isUnlocked(p, p.lastLand) ? p.lastLand : UNLOCK_ORDER[0]
  const { on, hint, step } = homeGoal(p)
  const guard = guardFor(p)
  return (
    <Home
      name={p.childName}
      crystals={p.crystals}
      pile={earned(p)}
      on={on}
      goalFill={goalFill(p)}
      isOpen={(l) => isUnlocked(p, l)}
      next={nextLand(p)}
      nextHint={hint}
      nextStep={step}
      onStart={() => go(last)}
      onLand={go}
      onDragons={() => go('drachen')}
      sound={p.sound}
      ambient={p.ambient}
      onSound={game.setSound}
      onAmbient={game.setAmbient}
      arenas={arenasOf(p)}
      onArena={(id) => go(ARENA_ROUTE[id])}
      onMarket={() => go('markt')}
      guard={guard}
      lair={p.lair}
      onLogin={onLogin}
    />
  )
}

/** Route of each monster's chamber. */
const ARENA_ROUTE: Record<string, string> = { krake: 'arena', fangzahn: 'tiefsee' }

/** The Arena chambers on Home's path, one per monster. */
const arenasOf = (p: Profile) =>
  MONSTERS.map((m) => ({ id: m.id, place: MONSTER_LINES[m.id].place, what: MONSTER_LINES[m.id].what, open: arenaOpen(p, m.fromStart), beaten: !!p.trophies?.includes(m.id) }))

/** The goal on the hoard: the dragon being fed, or the egg (against the newest dragon, if any). */
/** The Hort-Wächter for Home (Part 22): the chosen grown dragon, or the newest grown one. */
function guardFor(p: Profile): Guard | undefined {
  const kind = guardOf(p)
  const d = kind ? p.dragons.find((x) => x.kind === kind) : undefined
  return d && { kind: d.kind, name: d.name, armor: armorWorn(p, d.kind), power: p.power as BreathKind | undefined }
}

/** What lies on the hoard. With a guard standing beside it, the guard takes the place of the
 *  newest dragon that used to sleep by the egg (or on an empty hoard once all are grown). */
function homeGoal(p: Profile, guard = guardFor(p)?.kind): { on: OnHoard; hint: string; step: string } {
  const goal = goalOf(p)
  const newest = p.dragons.at(-1)
  const left = goalLeft(p)
  if ('dragon' in goal) {
    const d = goal.dragon
    const next = STAGES[STAGES.indexOf(d.stage) + 1]
    // Its last step ends in the flight to the next egg, when there is one left to find.
    const flies = next === 'grown' && !!pickDragon(p)
    return { on: { dragon: d }, hint: T.nextGrow(d.name), step: flies ? T.fliesOff(left, d.name) : T.growsInto(left, d.name, T.stageInText[next]) }
  }
  if ('egg' in goal) return { on: guard ? { egg: goal.egg } : { dragon: newest, egg: goal.egg }, hint: T.nextEgg, step: T.eggLeft(left) }
  // 'done' always has a newest dragon: every dragon is found and grown.
  return { on: guard && guard === newest?.kind ? {} : { dragon: newest }, hint: T.locked, step: newest ? T.fullGrown(newest.name, T.stageInText.grown) : '' }
}

/** Opens a saved game on this device. Without a sync server there is nothing to log in to. */
function LoginScreen() {
  const { account, login } = useGame()
  useEffect(() => {
    if (!account) go('')
  }, [])
  return account ? <Login onLogin={login} onDone={() => go('')} onBack={() => go('')} /> : null
}

/** A land the child hasn't opened yet (e.g. an old bookmark) goes back home. */
function LandScreen({ land }: { land: LandId }) {
  const { profile } = useGame().data
  useEffect(() => {
    if (!isUnlocked(profile, land)) go('')
  }, [])
  return isUnlocked(profile, land) ? <Session key={land} type={land} onExit={() => go('')} /> : null
}

/**
 * Dev server only: gives this browser's profile a grown dragon, so the real Arena (and the
 * flight from its card) can be tried without playing to the first hatch. Never in a build.
 */
function DevDragon() {
  const { profile } = useGame().data
  useEffect(() => {
    if (!import.meta.env.DEV) {
      go('')
      return
    }
    const has = profile.dragons.some((d) => d.stage === 'grown')
    const dragon: Dragon = { id: `dev-${Date.now()}`, kind: 'perle', name: 'Perla', hatchedAt: Date.now(), stage: 'grown' }
    const next: Profile = {
      ...profile,
      childName: profile.childName || 'Testkind',
      dragons: has ? profile.dragons : [...profile.dragons, dragon],
      unlockedWorlds: profile.unlockedWorlds.includes('umlaut') ? profile.unlockedWorlds : [...profile.unlockedWorlds, 'umlaut'],
    }
    void saveProfile(next).then(() => {
      location.hash = '#/'
      location.reload()
    })
  }, [])
  return null
}

function CollectionScreen() {
  const game = useGame()
  const { profile } = game.data
  // A grown dragon's card can fly it again; landing brings its card back.
  const [flying, setFlying] = useState<Dragon>()
  const [card, setCard] = useState<string>()
  if (flying) return <Flight kind={flying.kind} name={flying.name} onDone={() => setFlying(undefined)} />
  return (
    <Collection
      key={card}
      profile={profile}
      card={card}
      onBack={() => go('')}
      onFly={(d) => {
        setCard(d.id)
        setFlying(d)
      }}
      onWear={(kind, on) => game.market((p) => wearArmor(p, kind, on))}
      onGuard={(kind) => game.market((p) => setGuard(p, kind))}
    />
  )
}

function MarketScreen() {
  const game = useGame()
  return <Market profile={game.data.profile} onChange={game.market} onBack={() => go('')} />
}

/** A grown dragon's card with armor (Part 22): wearing and the guard work, nothing is saved. */
function CardDemo() {
  const [p, setP] = useState<Profile>({ ...DEMO, armor: { perle: { step: 2 } } })
  return <Collection profile={p} card="a" onBack={noop} onFly={noop} onWear={(k, on) => setP((x) => wearArmor(x, k, on))} onGuard={(k) => setP((x) => setGuard(x, k))} />
}

/** A market preview on a demo profile: buying works, nothing is saved. */
function MarketDemo({ profile, view }: { profile: Profile; view: View }) {
  const [p, setP] = useState(profile)
  return <Market profile={p} onChange={(f) => setP(f)} onBack={noop} view={view} />
}

const DEMO: Profile = {
  ...emptyProfile(),
  childName: 'Kim',
  crystals: 412,
  goalCrystals: 64,
  rounds: 30,
  dragons: [
    { id: 'a', kind: 'perle', name: 'Perla', hatchedAt: 0, stage: 'grown' },
    { id: 'b', kind: 'wrack', name: 'Funkel', hatchedAt: 0, stage: 'grown' },
    { id: 'c', kind: 'tang', name: 'Blubb', hatchedAt: 0, stage: 'young' },
  ],
  unlockedWorlds: ['mehrzahl', 'lesen', 'umlaut', 'einzahl', 'luecke', 'ie', 'laute', 'kurzlang'],
}

/** The demo after Blubb is grown too: the next egg fills. */
const DEMO_EGG: Profile = { ...DEMO, dragons: DEMO.dragons.map((d) => ({ ...d, stage: 'grown' })) }

/** A grown dragon for the Arena previews (the profile may have none yet). */
const DEMO_FIGHTER: Dragon = { id: 'demo', kind: 'perle', name: 'Perla', hatchedAt: 0, stage: 'grown' }

const demoReward = (goal: RewardGoal, filled: number, ready = false, perfect = false) => (
  <Reward perfect={perfect} score={perfect ? 10 : 9} total={10} crystals={26} bonus={10} goal={goal} filled={filled} of={100} ready={ready} onAgain={noop} onHome={noop} onReady={noop} />
)

const demoHome = (p: Profile) => (
  <Home
    name={p.childName}
    crystals={p.crystals}
    pile={earned(p)}
    on={homeGoal(p).on}
    goalFill={goalFill(p)}
    isOpen={(l) => isUnlocked({ ...p, unlockedWorlds: ['mehrzahl', 'luecke'] }, l)}
    next="ie"
    nextHint={homeGoal(p).hint}
    nextStep={homeGoal(p).step}
    onStart={noop}
    onLand={noop}
    onDragons={noop}
    sound
    ambient={false}
    onSound={noop}
    onAmbient={noop}
    arenas={arenasOf(p)}
    onArena={noop}
    onMarket={noop}
    guard={guardFor(p)}
    lair={p.lair}
    onLogin={noop}
  />
)

function render(s: Screen) {
  switch (s) {
    case 'home':
      return <HomeScreen />
    case 'laute':
    case 'mehrzahl':
    case 'umlaut':
    case 'einzahl':
    case 'gross':
    case 'luecke':
    case 'kurzlang':
    case 'ie':
    case 'lesen':
      return <LandScreen land={s} />
    case 'drachen':
      return <CollectionScreen />
    case 'willkommen':
      return <Welcome onName={noop} onLogin={noop} />
    case 'anmelden':
      return <LoginScreen />
    case 'anmelden-fehler':
      return <Login initial="wrong" onLogin={async () => 'wrong'} onDone={noop} onBack={noop} />
    case 'belohnung':
      return demoReward({ egg: 'tang' }, 64)
    case 'belohnung-ei':
      return demoReward({ egg: 'tang' }, 100, true)
    case 'belohnung-drache':
      return demoReward({ dragon: { kind: 'wrack', name: 'Funkel', stage: 'hatchling' } }, 60)
    case 'belohnung-satt':
      return demoReward({ dragon: { kind: 'wrack', name: 'Funkel', stage: 'young' } }, 100, true)
    case 'schluepfen':
      return <Hatch kind="welle" onName={() => LANDS[2]} onDone={noop} />
    case 'wachsen':
      return <Grow key={s} dragon={{ kind: 'wrack', name: 'Funkel', stage: 'young' }} land={LANDS[2]} onDone={noop} />
    case 'wachsen-gross':
      return <Grow key={s} dragon={{ kind: 'wrack', name: 'Funkel', stage: 'grown' }} land={LANDS[3]} nextEgg="tang" onDone={noop} />
    case 'grotte-drache':
      return demoHome(DEMO)
    case 'grotte-ei':
      return demoHome(DEMO_EGG)
    case 'drachen-demo':
      return <Collection profile={DEMO} onBack={noop} onFly={noop} />
    case 'belohnung-perfekt':
      return demoReward({ dragon: { kind: 'wrack', name: 'Funkel', stage: 'young' } }, 60, false, true)
    case 'belohnung-ei-90':
      return demoReward({ egg: 'tang' }, 93)
    case 'grotte-hort':
      return demoHome({ ...DEMO, guard: 'perle', armor: { perle: { step: 4 } }, power: 'fire', owned: ['fur-slab', 'crystal-lantern', 'shields-swords', 'christmas-tree', 'fire'], lair: { bed: 'fur-slab', light: 'crystal-lantern', wall: 'shields-swords', floor: 'christmas-tree' } })
    case 'grotte-ei-90':
      return demoHome({ ...DEMO_EGG, goalCrystals: 93 })
    case 'karte-ruestung':
      return <CardDemo />
    case 'karte':
      return <Collection profile={{ ...DEMO, dragons: DEMO.dragons.map((d) => (d.id === 'a' ? { ...d, word: 'Hüte' } : d)) }} card="a" onBack={noop} onFly={noop} />
    case 'flug':
      return <Flight key={s} kind="wrack" name="Funkel" egg="tang" onDone={noop} />
    case 'flug-wieder':
      return <Flight key={s} kind="perle" name="Perla" onDone={noop} />
    case 'arena':
      return <Arena onExit={() => go('')} />
    case 'arena-intro':
      return <Arena key={s} demo={DEMO_FIGHTER} onExit={noop} />
    case 'arena-kampf':
      return <Arena key={s} start="fight" demo={DEMO_FIGHTER} onExit={noop} />
    case 'arena-sieg':
      return <Arena key={s} start="won" demo={DEMO_FIGHTER} onExit={noop} />
    case 'tiefsee':
      return <Arena monster="fangzahn" onExit={() => go('')} />
    case 'tiefsee-intro':
      return <Arena key={s} monster="fangzahn" demo={DEMO_FIGHTER} onExit={noop} />
    case 'tiefsee-ei':
      return <Arena key={s} monster="fangzahn" demo={{ egg: 'tang' }} onExit={noop} />
    case 'tiefsee-kampf':
      return <Arena key={s} monster="fangzahn" start="fight" demo={DEMO_FIGHTER} onExit={noop} />
    case 'tiefsee-kampf-ei':
      return <Arena key={s} monster="fangzahn" start="fight" demo={{ egg: 'tang' }} onExit={noop} />
    case 'tiefsee-sieg':
      return <Arena key={s} monster="fangzahn" start="won" demo={DEMO_FIGHTER} onExit={noop} />
    case 'markt':
      return <MarketScreen />
    case 'markt-laden':
      return <MarketDemo key={s} profile={DEMO} view="shop" />
    case 'markt-kategorien':
      return <MarketDemo key={s} profile={DEMO} view="shelves" />
    case 'markt-ruestung':
      return <MarketDemo key={s} profile={DEMO} view="armor" />
    case 'markt-hort':
      return <MarketDemo key={s} profile={{ ...DEMO, owned: ['clam-bed', 'crystal-lantern'], lair: { bed: 'clam-bed' } }} view="lair" />
    case 'markt-kraefte':
      return <MarketDemo key={s} profile={{ ...DEMO, owned: ['bubbles'], power: 'bubbles' }} view="powers" />
    case 'markt-leer':
      return <MarketDemo key={s} profile={{ ...DEMO, crystals: 90, dragons: DEMO.dragons.map((d) => ({ ...d, stage: 'young' })) }} view="armor" />
    case 'demo-drache':
      return <DevDragon />
    case 'arena-pokal':
      return <Reward score={8} total={10} crystals={24} bonus={10} goal={{ egg: 'tang' }} filled={64} of={100} ready={false} trophy={{ name: 'Tintenkrake', line: T.trophyNew }} onAgain={noop} onHome={noop} onReady={noop} />
  }
}

export function App() {
  const r = useRoute()

  let body
  if (r === 'vorschau') {
    body = (
      <>
        <nav class="preview-nav" aria-label="Vorschau">
          {(Object.keys(SCREENS) as Screen[]).map((s) => (
            <a href={`#/${s}`}>{SCREENS[s]}</a>
          ))}
        </nav>
        {(Object.keys(SCREENS) as Screen[]).filter((s) => s !== 'demo-drache' && s !== 'anmelden').map((s) => (
          <div class="preview-screen" id={`v-${s}`}>
            {render(s)}
          </div>
        ))}
      </>
    )
  } else if (r in SCREENS) {
    body = render(r as Screen)
  } else {
    body = render('home')
  }

  return (
    <GameProvider seed={ITEMS}>
      {body}
      <UpdatePrompt />
    </GameProvider>
  )
}
