import { useEffect, useRef, useState } from 'preact/hooks'
import { ARMOR_STEPS, LAIR, POWERS, type LairItem } from '../content/market.ts'
import { speak } from '../engine/audio.ts'
import { armorPrice, armorStep, buy, buyArmor, checkArmor, nextArmor, owns, place, setPower, type HasArmorArt } from '../engine/market.ts'
import { play } from '../engine/sfx.ts'
import type { Dragon, LairSpot, Profile } from '../engine/types.ts'
import { MARKET as M, T } from '../strings.ts'
import { DragonPic, GemPic, IconBack, IconClose } from '../ui/art.tsx'
import { Breath, type BreathKind } from '../ui/Breath.tsx'
import { mouthsOf } from '../content/mouths.ts'
import { armorPic, goodsPic, hasArmorArt, lairPic } from '../ui/images.ts'
import { Speak } from '../ui/Speak.tsx'
import { Sprite } from '../ui/Sprite.tsx'

// The Drachenmarkt (Part 22): Oma Gischt's EDEKA, a cluttered nook at the end of the grotto path.
// Three steps, one job each (decided with the parent 2026-12-06): the shop itself (her painted nook,
// Oma big in the middle, the EDEKA sign, one gold "Einkaufen"), then the three categories, then the
// goods of one category. A tap on a thing raises the buy sheet: price against his crystals, the one
// gold button; the crystals fly into the thing, she laughs or hands it over; an armor step ends in
// the reveal. Nothing here changes a rule: market.ts only spends.

export type Shelf = 'armor' | 'lair' | 'powers'
/** Where in the shop he is: the shop front, the categories, or one category's goods. */
export type View = 'shop' | 'shelves' | Shelf
const SHELVES: Shelf[] = ['armor', 'lair', 'powers']
const isShelf = (v: View): v is Shelf => (SHELVES as string[]).includes(v)
type Pick = { shelf: 'armor'; dragon: Dragon } | { shelf: 'lair'; item: LairItem } | { shelf: 'powers'; id: BreathKind }
type Clip = 'oma-idle' | 'oma-laugh' | 'oma-give' | 'oma-notyet' | 'oma-forge'

interface Props {
  profile: Profile
  /** Apply a market function (engine/market.ts) to the profile and save it. */
  onChange: (f: (p: Profile) => Profile) => void
  onBack: () => void
  /** Preview: open on this step. The real shop always opens on its front. */
  view?: View
  hasArt?: HasArmorArt
}

export function Market({ profile, onChange, onBack, view: first = 'shop', hasArt = hasArmorArt }: Props) {
  const [view, setView] = useState<View>(first)
  const [pick, setPick] = useState<Pick>()
  const [clip, setClip] = useState<Clip>('oma-idle')
  const [line, setLine] = useState<{ show: string; say: string }>({ show: M.hello(profile.childName), say: M.helloSay })
  const wallet = useRef<HTMLSpanElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const keeper = useRef<HTMLElement>(null)
  // The buy sheet opens below Oma Gischt (beside her pane on iPad landscape), so she, her line
  // and the wallet stay lit while the child buys: the crystals visibly leave the wallet.
  useEffect(() => {
    const box = root.current
    const k = keeper.current
    if (!box || !k) return
    const fit = () => {
      const b = box.getBoundingClientRect()
      const r = k.getBoundingClientRect()
      const side = r.width < b.width * 0.6
      box.dataset.keeper = side ? 'side' : 'top'
      box.style.setProperty('--keep-b', `${Math.round(r.bottom - b.top)}px`)
      box.style.setProperty('--keep-r', `${Math.round(r.right - b.left)}px`)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    ro.observe(k)
    return () => ro.disconnect()
    // Her strip exists only past the shop front: measure again whenever it appears.
  }, [view === 'shop'])

  // On the shop front she is never still for long: every 6–9 s one of her moves plays once
  // (a laugh, offering something, a turn at her anvil), then she is idle again. Not while a sheet
  // is open, and not with reduced motion.
  useEffect(() => {
    if (view !== 'shop' || pick || clip !== 'oma-idle') return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const moves: Clip[] = ['oma-laugh', 'oma-give', 'oma-forge']
    const t = window.setTimeout(() => setClip(moves[Math.floor(Math.random() * moves.length)]), 6000 + Math.random() * 3000)
    return () => clearTimeout(t)
  }, [view, pick, clip])

  const say = (show: string, sayIt = show, move?: Clip) => {
    setLine({ show, say: sayIt })
    speak(sayIt)
    if (move) setClip(move)
  }
  useEffect(() => {
    speak(M.helloSay)
  }, [])

  const grown = [...profile.dragons].filter((d) => d.stage === 'grown').reverse()

  const openShelf = (s: Shelf) => {
    setView(s)
    if (s === 'armor' && !grown.length) say(M.notGrownSay, M.notGrownSay, 'oma-notyet')
    else say(M.shelfSay[s])
  }
  const enter = () => {
    setView('shelves')
    say(M.chooseSay)
  }
  /** Back walks the steps: goods → categories → shop front → the grotto. */
  const back = () => {
    if (isShelf(view)) {
      setView('shelves')
      say(M.chooseSay)
    } else if (view === 'shelves') {
      setView('shop')
      setLine({ show: M.hello(profile.childName), say: M.helloSay })
    } else onBack()
  }
  const shelf = isShelf(view) ? view : undefined

  const oma = (
    <div class="oma">
      <Sprite name={clip} loop={clip === 'oma-idle' || (clip === 'oma-forge' && !!pick)} fallback="oma/oma" class="oma-sprite" onEnd={() => setClip('oma-idle')} />
    </div>
  )
  const bubble = (
    <div class="plaque market-say">
      <p>{line.show}</p>
      <Speak text={line.say} />
    </div>
  )

  return (
    <div class="market grotto" data-view={shelf ? 'goods' : view} ref={root}>
      <header class="market-top" inert={!!pick}>
        <button type="button" class="btn-round market-back" aria-label={view === 'shop' ? T.toGrotto : M.back} onClick={back}>
          <IconBack />
        </button>
        {view === 'shelves' && <ShopSign small />}
        {shelf && (
          <h1 class="market-title">
            <TabPicture shelf={shelf} />
            {M.shelves[shelf]}
          </h1>
        )}
        <span class="plaque counter market-wallet" ref={wallet} aria-label={`${M.wallet}: ${profile.crystals}`}>
          <GemPic />
          {profile.crystals}
        </span>
      </header>

      {view === 'shop' && (
        <section class="shop-front" aria-label={M.keeper}>
          <ShopSign />
          {/* A tap on her: she laughs. */}
          <button type="button" class="shop-stage" aria-label={M.keeper} onClick={() => setClip('oma-laugh')}>
            {oma}
          </button>
          {bubble}
          <button type="button" class="btn-gold shop-enter" onClick={enter}>
            {M.enter}
          </button>
        </section>
      )}

      {view !== 'shop' && (
        <section class="market-keeper" aria-label={M.keeper} ref={keeper}>
          {oma}
          {bubble}
        </section>
      )}

      {view === 'shelves' && (
        <nav class="shelf-picks" aria-label={M.keeper}>
          {SHELVES.map((s) => (
            <button type="button" class="shelf-pick" onClick={() => openShelf(s)}>
              <span class="niche-arch">
                <TabPicture shelf={s} />
              </span>
              <span class="shelf-pick-text">
                <b>{M.shelves[s]}</b>
                <span>{M.shelfWhat[s]}</span>
              </span>
            </button>
          ))}
        </nav>
      )}

      {shelf && (
        <div class="market-shelf" inert={!!pick}>
          {shelf === 'armor' && <ArmorShelf profile={profile} grown={grown} hasArt={hasArt} onPick={(d) => setPick({ shelf: 'armor', dragon: d })} />}
          {shelf === 'lair' && <LairShelf profile={profile} onPick={(item) => setPick({ shelf: 'lair', item })} />}
          {shelf === 'powers' && <PowerShelf profile={profile} onPick={(id) => setPick({ shelf: 'powers', id })} />}
        </div>
      )}

      {pick && (
        <BuySheet
          key={pick.shelf === 'armor' ? pick.dragon.id : pick.shelf === 'lair' ? pick.item.id : pick.id}
          pick={pick}
          profile={profile}
          hasArt={hasArt}
          wallet={wallet}
          onChange={onChange}
          onSay={say}
          onClose={() => {
            setPick(undefined)
            // Her forging loop has no end of its own: she puts the hammer down when the sheet closes.
            setClip((c) => (c === 'oma-forge' ? 'oma-idle' : c))
          }}
        />
      )}
    </div>
  )
}

/** Her shop sign: our own drawing, a gold plaque with an E whose middle bar is a gem (a family
 *  joke on the supermarket; never their logo or colors). */
function ShopSign({ small = false }: { small?: boolean }) {
  return (
    <div class="shop-sign" data-small={small ? '' : undefined}>
      <svg class="shop-e" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="3" y="3" width="58" height="58" rx="14" class="shop-e-plate" />
        <rect x="9" y="9" width="46" height="46" rx="9" class="shop-e-rim" />
        <path d="M20 16h25v8H29v16h16v8H20z" class="shop-e-bars" />
        <path d="M29 27.5h9l5.5 4.5-5.5 4.5h-9z" class="shop-e-gem" />
      </svg>
      <span class="shop-name">
        <span class="shop-title">{M.shop}</span>
        {!small && <span class="shop-long">
          {M.shopLong.map((w, i) => (
            <span>
              {i > 0 && ' · '}
              <b>{w[0]}</b>
              {w.slice(1)}
            </span>
          ))}
        </span>}
      </span>
    </div>
  )
}

function TabPicture({ shelf }: { shelf: Shelf }) {
  if (shelf === 'armor') {
    const p = armorPic('perle', 3)
    return p ? <img src={p.src} alt="" draggable={false} /> : <PowerIcon id="fire" />
  }
  if (shelf === 'lair') {
    const p = lairPic('crystal-lantern')
    return p ? <img src={p.src} alt="" draggable={false} /> : null
  }
  return <PowerIcon id="fire" />
}

function Price({ n }: { n: number }) {
  return (
    <span class="price plaque" aria-label={M.price(n)}>
      {n}
      <GemPic />
    </span>
  )
}

/** A shelf tile's price; when he cannot afford it yet, the pill dims and says how close he is. */
function TilePrice({ n, have }: { n: number; have: number }) {
  if (have >= n) return <Price n={n} />
  return (
    <span class="tile-price" data-short="">
      <Price n={n} />
      <span class="good-need">{M.needShort(n - have)}</span>
    </span>
  )
}

// ------------------------------------------------------------------------------------------------
// Shelves

function ArmorShelf({ profile, grown, hasArt, onPick }: { profile: Profile; grown: Dragon[]; hasArt: HasArmorArt; onPick: (d: Dragon) => void }) {
  if (!grown.length) {
    return (
      <div class="shelf-empty ledge">
        <span class="niche-arch" data-empty="">
          <svg viewBox="0 0 100 80" aria-hidden="true">
            <path d="M18 70 C 20 52, 30 40, 44 38 C 40 28, 44 18, 56 16 L 64 8 L 62 20 C 72 24, 76 34, 72 44 C 84 46, 90 58, 88 70 Z" class="ghost" />
          </svg>
        </span>
        <p>{M.notGrownSay}</p>
      </div>
    )
  }
  return (
    <ul class="armor-list">
      {grown.map((d) => {
        const have = armorStep(profile, d.kind)
        const next = nextArmor(profile, d.kind)
        const worn = profile.armor?.[d.kind]?.off ? 0 : have
        const now = worn ? armorPic(d.kind, worn) : undefined
        return (
          <li class="armor-row">
            <button type="button" class="armor-who" onClick={() => onPick(d)} aria-label={M.armorFor(d.name)}>
              <span class="niche-arch">{now ? <img class="dragon-pic" src={now.src} alt="" /> : <DragonPic kind={d.kind} />}</span>
              <span class="armor-name">{d.name}</span>
              <span class="armor-meta">{have ? M.armorNames[have - 1] : T.stage.grown}</span>
            </button>
            <ol class="armor-steps">
              {Array.from({ length: ARMOR_STEPS }, (_, i) => {
                const n = i + 1
                const state = n <= have ? 'owned' : n === next ? (hasArt(d.kind, n) ? 'next' : 'forging') : 'later'
                const p = armorPic(d.kind, n)
                return (
                  <li>
                    <button type="button" class="armor-step" data-state={state} onClick={() => onPick(d)} aria-label={`${M.step(n)}: ${M.armorNames[i]}`}>
                      <span class="armor-niche">{state === 'forging' || !p ? <Cloth /> : <img src={p.src} alt="" draggable={false} />}</span>
                      <span class="armor-step-tag" data-short={state === 'next' && profile.crystals < armorPrice(n) ? '' : undefined}>{state === 'next' ? <Price n={armorPrice(n)} /> : M.step(n)}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </li>
        )
      })}
    </ul>
  )
}

/** A step whose picture is not made yet: the armor under a cloth on Oma Gischt's anvil. */
function Cloth() {
  const p = goodsPic('forging')
  if (p) return <img class="cloth" src={p.src} alt="" draggable={false} />
  return (
    <svg class="cloth" viewBox="0 0 80 80" aria-hidden="true">
      <path d="M10 66 C 14 40, 24 18, 40 14 C 56 18, 66 40, 70 66 C 60 70, 52 64, 46 68 C 40 72, 34 64, 26 68 C 20 71, 14 68, 10 66 Z" />
      <path d="M40 14 C 36 30, 34 48, 34 66 M40 14 C 46 32, 50 46, 52 66" class="fold" />
    </svg>
  )
}

const SPOTS: LairSpot[] = ['bed', 'light', 'wall', 'floor']

function LairShelf({ profile, onPick }: { profile: Profile; onPick: (i: LairItem) => void }) {
  return (
    <div class="lair-shelf">
      {SPOTS.map((spot) => (
        <section class="lair-group ledge">
          <h2>{M.spots[spot]}</h2>
          <ul class="goods">
            {LAIR.filter((t) => t.spot === spot).map((t) => {
              const p = lairPic(t.id)
              const mine = owns(profile, t.id)
              const placed = profile.lair?.[spot] === t.id
              return (
                <li>
                  <button type="button" class="good" data-owned={mine ? '' : undefined} onClick={() => onPick(t)}>
                    <span class="niche-arch">{p && <img src={p.src} alt="" draggable={false} />}</span>
                    <span class="good-name">{M.lairNames[t.id]}</span>
                    {mine ? <span class="good-state">{placed ? M.placed : M.owned}</span> : <TilePrice n={t.price} have={profile.crystals} />}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

function PowerShelf({ profile, onPick }: { profile: Profile; onPick: (id: BreathKind) => void }) {
  return (
    <ul class="goods goods-powers ledge">
      {POWERS.map((t) => {
        const mine = owns(profile, t.id)
        return (
          <li>
            <button type="button" class="good" data-owned={mine ? '' : undefined} onClick={() => onPick(t.id as BreathKind)}>
              <span class="niche-arch">
                <PowerIcon id={t.id as BreathKind} />
              </span>
              <span class="good-name">{M.powerNames[t.id]}</span>
              {mine ? <span class="good-state">{profile.power === t.id ? M.inUse : M.owned}</span> : <TilePrice n={t.price} have={profile.crystals} />}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** A power's shelf picture: painted (`goods/power-<id>`); the drawn icon stands in if it is missing. */
function PowerIcon({ id }: { id: BreathKind }) {
  const p = goodsPic(`power-${id}`)
  if (p) return <img class="power-icon" src={p.src} alt="" draggable={false} />
  return (
    <svg class="power-icon" data-kind={id} viewBox="0 0 64 64" aria-hidden="true">
      {id === 'fire' && (
        <g>
          <path class="flame f1" d="M32 58 C 14 52, 12 34, 22 20 C 22 30, 28 32, 30 26 C 30 16, 36 10, 42 6 C 40 18, 52 24, 50 38 C 50 50, 42 57, 32 58 Z" />
          <path class="flame f3" d="M32 54 C 24 51, 23 42, 28 35 C 30 40, 34 38, 34 34 C 40 38, 42 44, 40 49 C 38 53, 35 54, 32 54 Z" />
        </g>
      )}
      {id === 'ice' && (
        <g>
          <path class="shard" d="M32 6 L40 26 L32 58 L24 26 Z" />
          <path class="shard" d="M12 22 L26 30 L30 44 L16 36 Z" />
          <path class="shard" d="M52 22 L38 30 L34 44 L48 36 Z" />
        </g>
      )}
      {id === 'lightning' && <path class="bolt-icon" d="M36 4 L14 36 H30 L24 60 L50 24 H34 Z" />}
      {id === 'bubbles' && (
        <g class="rings">
          <circle cx="24" cy="40" r="12" />
          <circle cx="44" cy="22" r="8" />
          <circle cx="46" cy="46" r="5" />
          <path d="M16 36 a8 8 0 0 1 6 -6" class="glint" />
        </g>
      )}
    </svg>
  )
}

// ------------------------------------------------------------------------------------------------
// The buy sheet

interface SheetProps {
  pick: Pick
  profile: Profile
  hasArt: HasArmorArt
  wallet: { current: HTMLSpanElement | null }
  onChange: (f: (p: Profile) => Profile) => void
  onSay: (show: string, say?: string, move?: Clip) => void
  onClose: () => void
}

function BuySheet({ pick, profile, hasArt, wallet, onChange, onSay, onClose }: SheetProps) {
  const [done, setDone] = useState(false)
  const [reveal, setReveal] = useState(false)
  const [shot, setShot] = useState(0)
  const [flying, setFlying] = useState<{ x: number; y: number; dx: number; dy: number; delay: number }[]>([])
  const windowEl = useRef<HTMLSpanElement>(null)

  // What it is, what it costs, and whether it can be had.
  let name: string
  /** A second title line (the dragon an armor step is for). */
  let sub: string | undefined
  /** What the speaker reads: the thing's name only (a clip exists for it; the dragon's name has none). */
  let sayName: string
  let price: number | undefined
  let state: 'buy' | 'missing' | 'owned' | 'placed' | 'inUse' | 'forging' | 'allDone'
  let picture: preact.JSX.Element
  if (pick.shelf === 'armor') {
    const d = pick.dragon
    const n = nextArmor(profile, d.kind)
    const check = checkArmor(profile, d.kind, hasArt)
    const step = done ? armorStep(profile, d.kind) : n ?? armorStep(profile, d.kind)
    name = n || done ? M.armorNames[step - 1] : M.armorFor(d.name)
    sub = n || done ? M.forDragon(d.name) : undefined
    sayName = M.armorNames[Math.max(0, step - 1)]
    price = n ? armorPrice(n) : undefined
    state = done ? 'owned' : check === 'ok' ? 'buy' : check === 'too-few' ? 'missing' : check === 'no-art' ? 'forging' : 'allDone'
    const after = armorPic(d.kind, step)
    picture =
      state === 'forging' ? (
        <Cloth />
      ) : (
        <span class="reveal" data-on={reveal || state === 'allDone' ? '' : undefined}>
          <DragonPic kind={d.kind} class="reveal-before" />
          {after && <img class="dragon-pic reveal-after" src={after.src} alt="" />}
        </span>
      )
  } else if (pick.shelf === 'lair') {
    const t = pick.item
    name = M.lairNames[t.id]
    sayName = name
    price = t.price
    const mine = owns(profile, t.id)
    state = mine ? (profile.lair?.[t.spot] === t.id ? 'placed' : 'owned') : profile.crystals >= t.price ? 'buy' : 'missing'
    const p = lairPic(t.id)
    picture = p ? <img src={p.src} alt="" draggable={false} /> : <span />
  } else {
    const id = pick.id
    name = M.powerNames[id]
    sayName = name
    price = POWERS.find((x) => x.id === id)!.price
    const mine = owns(profile, id)
    state = mine ? (profile.power === id ? 'inUse' : 'owned') : profile.crystals >= price ? 'buy' : 'missing'
    // The preview: the guard (or any grown dragon, or Perle) breathes it, free, as often as he likes.
    const who = profile.dragons.filter((d) => d.stage === 'grown').at(-1)?.kind ?? 'perle'
    const facesLeft = mouthsOf(who)[0].dir === -1
    picture = (
      <span class="breath-host" data-faces={facesLeft ? 'left' : 'right'}>
        <DragonPic kind={who} />
        <Breath kind={id} dragon={who} shot={shot} />
      </span>
    )
  }

  useEffect(() => {
    if (state === 'missing' && price !== undefined) onSay(M.missing(price - profile.crystals), M.notYetSay, 'oma-notyet')
    if (state === 'forging') onSay(M.forgingSay, M.forgingSay, 'oma-forge')
    if (state === 'allDone') onSay(M.allDoneSay, M.allDoneSay, 'oma-notyet')
    if (pick.shelf === 'powers') setShot(1)
  }, [])

  /** The crystals leave the wallet and arc into the thing, one after another. */
  const fly = () => {
    const from = wallet.current?.getBoundingClientRect()
    const to = windowEl.current?.getBoundingClientRect()
    if (!from || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return 0
    const count = Math.min(12, Math.max(4, Math.round((price ?? 40) / 40)))
    const x = from.left + 12
    const y = from.top + from.height / 2 - 12
    setFlying(Array.from({ length: count }, (_, i) => ({ x, y, dx: to.left + to.width / 2 - x - 12 + (i % 3) * 14 - 14, dy: to.top + to.height * 0.55 - y, delay: i * 90 })))
    for (let i = 0; i < count; i++) setTimeout(() => play('gem', 1 + i * 0.03), 520 + i * 90)
    return 520 + count * 90
  }

  const doBuy = () => {
    const wait = fly()
    if (pick.shelf === 'armor') onChange((p) => buyArmor(p, pick.dragon.kind, hasArt))
    else onChange((p) => buy(p, pick.shelf === 'lair' ? pick.item.id : pick.id))
    setDone(true)
    setTimeout(() => {
      setFlying([])
      play('round')
      if (pick.shelf === 'armor') {
        // The reveal: gold light from below, the armored picture settles in, a roar.
        setReveal(true)
        play('roar')
        onSay(M.reveal(pick.dragon.name), M.revealSay, 'oma-give')
      } else {
        onSay(M.thanksSay, M.thanksSay, 'oma-laugh')
        if (pick.shelf === 'powers') setShot((s) => s + 1)
      }
    }, wait)
  }

  const action = () => {
    if (done) return onClose()
    if (state === 'buy') return doBuy()
    if (pick.shelf === 'lair' && state === 'owned') {
      onChange((p) => place(p, pick.item.spot, pick.item.id))
      return onClose()
    }
    if (pick.shelf === 'powers' && state === 'owned') {
      onChange((p) => setPower(p, pick.id))
      return onClose()
    }
    onClose()
  }

  const label = done
    ? T.next
    : state === 'buy'
      ? M.buy
      : state === 'missing'
        ? M.missing((price ?? 0) - profile.crystals)
        : state === 'owned'
          ? pick.shelf === 'lair'
            ? M.setUp
            : M.use
          : state === 'placed'
            ? M.placed
            : state === 'inUse'
              ? M.inUse
              : M.back

  return (
    <div class="buy-view" role="dialog" aria-modal="true" aria-label={name}>
      <button type="button" class="buy-shade" aria-label={M.close} tabIndex={-1} onClick={onClose} />
      {/* A layer that rises from the bottom; everything it needs (title, speaker, ✕, the gold
          button) sits inside it, nothing on its edges. */}
      <div class="buy" data-shelf={pick.shelf}>
        <header class="buy-head">
          <span class="buy-title">
            {name}
            {sub && <small>{sub}</small>}
          </span>
          <Speak text={sayName} />
          <button type="button" class="btn-round buy-close" aria-label={M.close} onClick={onClose}>
            <IconClose />
          </button>
        </header>
        <span class="buy-window" ref={windowEl} data-done={done ? '' : undefined}>
          {picture}
        </span>
        <div class="buy-side">
          <span class="buy-price">
            {done ? M.owned : state === 'buy' || state === 'missing' ? <Price n={price!} /> : state === 'placed' ? M.placed : state === 'inUse' ? M.inUse : state === 'owned' ? M.owned : state === 'forging' ? M.forgingSay : M.allDoneSay}
          </span>
      <div class="buy-actions">
        <button type="button" class="btn-gold" disabled={!done && (state === 'missing' || state === 'placed' || state === 'inUse')} onClick={action}>
          {label}
        </button>
        {pick.shelf === 'powers' && !done && (
          <button type="button" class="reward-home" onClick={() => setShot((s) => s + 1)}>
            {M.preview}
          </button>
        )}
        {pick.shelf === 'lair' && state === 'placed' && !done && (
          <button
            type="button"
            class="reward-home"
            onClick={() => {
              onChange((p) => place(p, pick.item.spot, undefined))
              onClose()
            }}
          >
            {M.takeAway}
          </button>
        )}
      </div>
        </div>
      </div>
      {flying.map((f) => (
        <span class="fly-gem" style={{ left: `${f.x}px`, top: `${f.y}px`, '--dx': `${f.dx}px`, '--dy': `${f.dy}px`, animationDelay: `${f.delay}ms` }}>
          <GemPic />
        </span>
      ))}
    </div>
  )
}
