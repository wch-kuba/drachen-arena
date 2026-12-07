// Child-facing German text, kept in one place so it can be reviewed (and translated later).

import type { ExerciseType, SpellPattern } from './engine/types.ts'

export const T = {
  updateReady: 'Neue Version verfügbar',
  updateNow: 'Aktualisieren',
  updating: 'Wird aktualisiert …',
  almostNoun: 'Fast! Nomen schreibt man groß.',
  almostCase: 'Fast! Achte auf große und kleine Buchstaben.',
  hintRule: (rule: string) => `Tipp: ${rule}`,
  hintStart: 'So fängt es an. Schreib weiter!',
  hintShow: 'So heißt es. Schreib es ab.',
  hintListen: 'Hör noch einmal genau hin.',
  hintChoice: 'So ist es richtig. Tipp darauf.',
  umlautRule: (from: string, to: string) => `Aus ${from} wird ${to}.`,
  /** Austernbank, step 1: "Bekommt das u zwei Punkte?" For au only the a gets them: "Wird aus au ein äu?" */
  pearlAsk: (vowel: string) => (vowel === 'au' ? 'Wird aus au ein äu?' : `Bekommt das ${vowel} zwei Punkte?`),
  pearlYes: 'Zwei Punkte',
  pearlNo: 'Bleibt so',
  /** Austernbank, the vowel rightly stays: "Richtig, das u bleibt." */
  pearlStays: (vowel: string) => `Richtig, das ${vowel} bleibt.`,
  /** Austernbank, rule hint after a wrong pearl choice. Said with the plural, never the answer letter. */
  pearlHint: 'Sag die Mehrzahl laut. Hörst du ä, ö, ü oder äu?',
  /** Strudel, after a right umlaut answer: "Wände mit ä, weil es von Wand kommt." */
  because: (plural: string, umlaut: string, singular: string) => `${plural} mit ${umlaut}, weil es von ${singular} kommt.`,
  /** Walbucht options (Part 16). */
  gross: 'groß',
  klein: 'klein',
  /** Walbucht, after the answer: "Hund ist ein Nomen. Nomen schreibt man groß." */
  kindLine: (word: string, kind: 'Nomen' | 'Verb' | 'Adjektiv') =>
    kind === 'Nomen'
      ? `${word} ist ein Nomen. Nomen schreibt man groß.`
      : kind === 'Verb'
        ? `${word} ist ein Verb. Verben schreibt man klein.`
        : `${word} ist ein Adjektiv. Adjektive schreibt man klein.`,
  satzMissed: 'Fast! Schau auf die Ringe.',
  satzColor: 'Die Ringe zeigen dir die Farbe.',
  satzShow: 'So ist es richtig. Tipp auf Fertig.',
  listen: 'Wort anhören',
  kurz: 'kurz',
  lang: 'lang',
  next: 'Weiter',
  done: 'Fertig',
  readAloud: 'Vorlesen',
  noVoice: 'Vorlesen geht auf diesem Gerät gerade nicht.',
  exit: 'Zurück zur Grotte',
  progress: (n: number, of: number) => `${n} von ${of}`,
  roundScore: (n: number, of: number) => `${n} von ${of}!`,
  roundCrystals: (n: number) => `+${n} Kristalle für deinen Schatz`,
  again: 'Noch eine Runde',
  home: 'Zur Grotte',
  empty: 'Hier gibt es noch keine Aufgaben.',
  // Rewards (Part 6)
  hello: (name: string) => (name ? `Hallo, ${name}!` : 'Hallo!'),
  askName: 'Wie heißt du?',
  start: 'Los geht’s!',
  /** Home caption: "Funkel schläft auf 412 Kristallen." */
  sleepsOn: (name: string) => `${name} schläft auf`,
  /** Home caption before the first dragon: the egg lies on the hoard. */
  eggLiesOn: 'Dein Ei liegt auf',
  /** Label of the tappable hoard on Home: tapping wakes the dragon (a lone egg uses tapEgg). */
  wakeDragon: (name: string) => `${name} aufwecken`,
  /** Alt text of a word picture that must not give the answer away. */
  picture: 'Bild',
  crystalsWord: (n: number) => (n === 1 ? 'Kristall' : 'Kristallen'),
  myDragons: 'Deine Drachen',
  locked: 'Noch verschlossen',
  nextEgg: 'Öffnet sich mit dem nächsten Ei',
  roundBonus: (n: number) => `+${n} extra für die ganze Runde!`,
  // Part 21: a wrong tap in a quiz costs crystals. Said at once and leading the hint pane.
  lossTwo: 'Das kostet zwei Kristalle.',
  lossOne: 'Das kostet einen Kristall.',
  lossNone: 'Lies genau, sonst kostet es Kristalle.',
  /** The line for what a wrong tap took: 2, 1 (the goal had only one left) or 0 (it was empty). */
  loss: (taken: number): string => (taken >= 2 ? T.lossTwo : taken === 1 ? T.lossOne : T.lossNone),
  roundLost: (n: number) => `−${n} ${n === 1 ? 'Kristall' : 'Kristalle'} verloren`,
  eggLeft: (n: number) => `Noch ${n} ${n === 1 ? 'Kristall' : 'Kristalle'}, dann schlüpft dein Ei.`,
  eggReady: 'Dein Ei wackelt! Gleich schlüpft es.',
  toEgg: 'Zum Ei!',
  tapEgg: 'Tipp auf das Ei!',
  hatched: 'Dein Ei ist geschlüpft!',
  askDragonName: 'Wie soll dein Drache heißen?',
  helloDragon: (name: string) => `Hallo, ${name}!`,
  newLand: (land: string) => `Eine neue Grotte ist offen: ${land}`,
  toGrotto: 'Zur Grotte',
  // Opening a saved game on another device (Part 20)
  back: 'Zurück',
  /** First start, under the name field: this device joins a game that already exists. */
  loginHave: 'Ich habe schon einen Drachenhort',
  /** Home, at the end of the path, while the game has no login yet. */
  loginEntry: 'Anmelden',
  loginTitle: 'Dein Drachenhort',
  loginLead: 'Frag deine Eltern nach Name und Passwort.',
  loginName: 'Anmeldename',
  loginPassword: 'Passwort',
  loginShow: 'Zeigen',
  loginHide: 'Verstecken',
  loginGo: 'Anmelden',
  loginBusy: 'Einen Moment …',
  loginProblem: {
    wrong: 'Das passt nicht. Schau noch einmal genau hin.',
    wait: 'Zu viele Versuche. Warte ein paar Minuten.',
    offline: 'Kein Internet. Versuch es später noch einmal.',
    update: 'Diese App ist zu alt. Aktualisiere sie zuerst.',
    error: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  dragonCount: (n: number) => (n === 1 ? '1 Drache' : `${n} Drachen`),
  stage: { hatchling: 'Drachenbaby', young: 'Junger Drache', grown: 'Großer Drache' },
  /** The dragon being fed (round summary): "Noch 40 Kristalle, dann wächst Funkel." */
  feedLeft: (n: number, name: string) => `Noch ${n} ${n === 1 ? 'Kristall' : 'Kristalle'}, dann wächst ${name}.`,
  /** The same, short, in the collection. */
  crystalsLeft: (n: number) => `Noch ${n} ${n === 1 ? 'Kristall' : 'Kristalle'}`,
  /** The stage inside a sentence: adjectives lowercase ("ein junger Drache"), unlike the stage label. */
  stageInText: { hatchling: 'Drachenbaby', young: 'junger Drache', grown: 'großer Drache' },
  /** Home, under the caption: crystals until the fed dragon reaches its next size. */
  growsInto: (n: number, name: string, stage: string) =>
    `Noch ${n} ${n === 1 ? 'Kristall' : 'Kristalle'}, dann wird ${name} ein ${stage}.`,
  /** Home, under the caption, when every dragon is found and grown. */
  fullGrown: (name: string, stage: string) => `${name} ist schon ein ${stage}!`,
  fed: (name: string) => `${name} ist satt!`,
  fedReady: (name: string) => `${name} ist satt und will wachsen!`,
  toDragon: (name: string) => `Zu ${name}!`,
  tapDragon: (name: string) => `Tipp auf ${name}!`,
  grew: (name: string) => `${name} ist gewachsen!`,
  grownEgg: (name: string) => `${name} ist groß und hat ein Ei gefunden!`,
  /** Read aloud on the grow screen. Name-free: clips are made at build time, the name is the child's. */
  fedSay: 'Dein Drache ist satt!',
  tapDragonSay: 'Tipp auf deinen Drachen!',
  grewSay: 'Dein Drache ist gewachsen!',
  /** A locked land while a dragon is being fed. */
  nextGrow: (name: string) => `Öffnet sich, wenn ${name} wächst`,
  /** The next egg's niche while a dragon is being fed. */
  eggAfter: (name: string) => `Kommt, wenn ${name} groß ist.`,
  egg: 'Dein Ei',
  sounds: 'Töne',
  music: 'Musik',
  noDragons: 'Noch kein Drache. Spiel Runden, dann schlüpft dein Ei!',
  // Living dragons (Part 6b)
  /** A round with every item right on the first try. Same crystals, a bigger show. */
  perfect: 'Alles beim ersten Mal! Wie ein echter Drachenmeister!',
  /** Home, while the fed dragon is young: its last step ends in the flight to the next egg. */
  fliesOff: (n: number, name: string) => `Noch ${n} ${n === 1 ? 'Kristall' : 'Kristalle'}, dann fliegt ${name} los!`,
  takeOff: 'Losfliegen!',
  /** Shown and read at the start of a flight. */
  flyHint: 'Zieh mit dem Finger. Dein Drache folgt dir.',
  foundEgg: (name: string) => `${name} hat ein Ei gefunden!`,
  foundEggSay: 'Dein Drache hat ein Ei gefunden!',
  landed: 'Gut geflogen!',
  fly: 'Fliegen!',
  toDragons: 'Zu deinen Drachen',
  /** Dragon cards in the collection. */
  showCard: (name: string) => `Karte von ${name} ansehen`,
  flipCard: 'Karte umdrehen',
  card: { art: 'Art', power: 'Kraft', home: 'Zuhause', size: 'Größe', word: 'Lieblingswort' },
  cardSize: { hatchling: 'Klein wie eine Katze', young: 'Groß wie ein Pferd', grown: 'Groß wie ein Haus' },
  /** The Arena (Part 18). Spoken lines are name-free: clips are made at build time. */
  arena: 'Arena',
  arenaWhat: 'Kampf gegen die Tintenkrake',
  arenaLocked: 'Erst brauchst du einen Drachen.',
  arenaBeaten: 'Besiegt! Noch einmal kämpfen?',
  arenaRises: 'Die Tintenkrake taucht auf!',
  arenaStory: 'Sie hat die Wörter verzaubert. Schreib sie richtig, dann trifft dein Drache!',
  arenaGo: 'Kämpfen!',
  arenaVs: (dragon: string) => `${dragon} gegen die Tintenkrake`,
  crit: 'Volltreffer!',
  /** A damage stage reached (Part 19): shown in the blow-up, not spoken. */
  stageBreak: ['Das hat gesessen!', 'Gleich ist es geschafft!'],
  /** The last hit: the finale before the monster flees. */
  finale: 'Super-Treffer!',
  /** A streak of first tries in the Arena: a number, no words. */
  streak: (n: number) => `×${n}`,
  blocked: 'Abgewehrt!',
  spellBroken: 'Zauber gebrochen!',
  monsterLeft: (n: number) => (n === 1 ? 'Noch 1 Treffer!' : `Noch ${n} Treffer`),
  arenaWon: 'Die Tintenkrake flieht!',
  arenaWonSay: 'Gewonnen! Die Tintenkrake flieht in die Tiefe!',
  trophyNew: 'Neue Trophäe: die Tintenkrake!',
  trophyAgain: 'Die Tintenkrake ist wieder geflohen!',
  trophies: 'Trophäen',
  trophyOpen: 'Noch nicht besiegt',
  trapKeep: 'Dieses Wort ist richtig. Such weiter!',
  /** Fangzahn (Part 19): the second Arena chamber, open from the start. */
  arenaDeep: 'Tiefsee-Arena',
  /** Before the first hatch the child's egg fights. */
  eggFights: 'Dein Ei leuchtet und kämpft mit!',
  /** Hördiktat: each wrong try shows one more letter of the word. */
  letterFirst: 'So fängt das Wort an.',
  letterMore: 'Noch ein Buchstabe für dich!',
  /** The free line has no cells; its label says what goes there. */
  freeLine: 'Hier schreiben',
  trapRing: 'Schau auf das Wort mit dem goldenen Ring.',
} as const

/**
 * The Drachenmarkt (Part 22): Oma Gischt's EDEKA. Shown lines may use the child's name (from the
 * profile); spoken lines (`…Say`) are name-free, because clips are made at build time.
 * EDEKA is a family joke for this personal app: rename `shop` and the drawn sign before any release.
 */
export const MARKET = {
  shop: 'EDEKA',
  /** The sign spells it out. */
  shopLong: ['Eisen', 'Drachenrüstungen', 'Edelsteine', 'Kram', 'Allerlei'],
  keeper: 'Oma Gischt',
  /** Her chamber on the grotto path. */
  place: 'Oma Gischts Laden',
  what: 'Rüstungen, Schätze, Kräfte',
  open: 'Zu Oma Gischts Laden',
  hello: (name: string) => (name ? `Na, ${name}? Was darf’s denn sein?` : 'Na? Was darf’s denn sein?'),
  helloSay: 'Na? Was darf’s denn sein?',
  shelves: { armor: 'Rüstung', lair: 'Hort', powers: 'Kräfte' },
  /** Under each category on the second step. */
  shelfWhat: { armor: 'Für große Drachen', lair: 'Für deine Grotte', powers: 'Feuer, Eis und Blitze' },
  /** The shop front's one gold button. */
  enter: 'Einkaufen',
  chooseSay: 'Was suchst du denn?',
  shelfSay: {
    armor: 'Rüstungen für große Drachen. Frisch geschmiedet!',
    lair: 'Schöne Sachen für deinen Hort.',
    powers: 'Drachenkräfte! Tipp drauf, dann zeig ich sie dir.',
  },
  spots: { bed: 'Zum Schlafen', light: 'Licht', wall: 'Für die Wand', floor: 'Für den Boden' },
  wallet: 'Deine Kristalle',
  price: (n: number) => `${n} ${n === 1 ? 'Kristall' : 'Kristalle'}`,
  buy: 'Kaufen',
  missing: (n: number) => `Noch ${n} ${n === 1 ? 'Kristall' : 'Kristalle'}`,
  /** On a shelf tile the child cannot afford yet: how close he is. */
  needShort: (n: number) => `noch ${n}`,
  notYetSay: 'Noch nicht genug Kristalle. Bald gehört es dir!',
  thanksSay: 'Bitte schön! Viel Spaß damit!',
  owned: 'Gehört dir',
  placed: 'Steht im Hort',
  setUp: 'Aufstellen',
  use: 'Benutzen',
  inUse: 'Ist an',
  back: 'Zurück',
  close: 'Schließen',
  forgingSay: 'Das schmiede ich noch! Komm bald wieder.',
  notGrownSay: 'Erst muss ein Drache groß werden.',
  allDoneSay: 'Mehr hab ich nicht! Dein Drache trägt schon die beste Rüstung.',
  step: (n: number) => `Stufe ${n}`,
  armorFor: (name: string) => `Rüstung für ${name}`,
  /** Under an armor step's name in the buy sheet. */
  forDragon: (name: string) => `für ${name}`,
  reveal: (name: string) => `${name} sieht jetzt richtig stark aus!`,
  revealSay: 'Dein Drache sieht jetzt richtig stark aus!',
  preview: 'Noch mal ansehen',
  takeAway: 'Wegräumen',
  armorNames: ['Muschelpanzer', 'Wrack-Bronze', 'Kristallrüstung', 'Goldene Hortrüstung'],
  lairNames: {
    'clam-bed': 'Muschelbett',
    'fur-slab': 'Fell-Lager',
    'velvet-cushion': 'Kapitänskissen',
    'crystal-lantern': 'Kristall-Laterne',
    'lava-stone': 'Lavastein',
    'shields-swords': 'Schilde und Schwerter',
    'coral-throne': 'Korallenthron',
    'kraken-skull': 'Krakenschädel',
    'christmas-tree': 'Weihnachtsbaum',
  } as Record<string, string>,
  powerNames: { bubbles: 'Blasensturm', fire: 'Feueratem', ice: 'Eisatem', lightning: 'Blitzatem' } as Record<string, string>,
  /** On a grown dragon's card. */
  wearArmor: 'Rüstung anziehen',
  takeOffArmor: 'Rüstung ablegen',
  makeGuard: 'Als Wächter wählen',
  isGuard: 'Hält Wache am Hort',
  /** Home caption when the guard keeps an empty hoard (all dragons found and grown). */
  guards: (name: string) => `${name} hält Wache bei`,
  toMarket: 'Zu Oma Gischt',
} as const

/** What each Arena monster says and shows (Parts 18, 19), by monster id. Spoken lines are name-free. */
export const MONSTER_LINES: Record<string, { place: string; what: string; rises: string; story: string; won: string; wonSay: string; trophyNew: string; trophyAgain: string }> = {
  krake: {
    place: T.arena,
    what: T.arenaWhat,
    rises: T.arenaRises,
    story: T.arenaStory,
    won: T.arenaWon,
    wonSay: T.arenaWonSay,
    trophyNew: T.trophyNew,
    trophyAgain: T.trophyAgain,
  },
  fangzahn: {
    place: T.arenaDeep,
    what: 'Kampf gegen Fangzahn',
    rises: 'Fangzahn taucht auf!',
    story: 'Er hat die Buchstaben verschluckt. Hör gut zu und schreib die Wörter!',
    won: 'Fangzahn flieht!',
    wonSay: 'Gewonnen! Fangzahn flieht in die Tiefe!',
    trophyNew: 'Neue Trophäe: Fangzahn!',
    trophyAgain: 'Fangzahn ist wieder geflohen!',
  },
}

/** Praise for a right answer. Rotates, never the same line twice in a row. */
export const PRAISE = [
  'Super!',
  'Stark gemacht!',
  'Richtig! Dein Schatz wächst.',
  'Du bist ein Drachenprofi!',
  'Toll gemacht!',
  'Genau so!',
  'Klasse!',
  'Prima, weiter so!',
]

/** First line after a wrong try: warm, never a "no". The hint follows. */
export const GENTLE = ['Noch nicht ganz.', 'Gleich hast du es!', 'Versuch es noch einmal.', 'Nicht schlimm. Probier es noch mal.']

const turn = new Map<readonly string[], number>()
/** Next line of a list, in turn, so the same line never shows twice in a row. */
export function pick(list: readonly string[]): string {
  const i = ((turn.get(list) ?? -1) + 1) % list.length
  turn.set(list, i)
  return list[i]
}

/** Default rule hint per exercise, used when an item has no own hint. */
export const DEFAULT_HINT: Record<ExerciseType, string> = {
  laute: 'Schau auf die Buchstaben auf den Farben.',
  mehrzahl: 'Wird aus a, o, u ein ä, ö, ü?',
  umlaut: 'Wird aus a, o, u, au ein ä, ö, ü, äu?',
  einzahl: 'Einzahl heißt: nur eins. Wie heißt das Wort dann?',
  // The school's article test; it names the rule for groß without giving this word's answer away.
  gross: 'Kannst du der, die oder das davor sagen? Dann schreibt man es groß.',
  luecke: 'Sprich das Wort langsam und hör genau hin.',
  kurzlang: 'Sprich das Wort laut. Klingt der Selbstlaut kurz oder lang?',
  // The land mixes ie and short-i words, so the rule names both and gives neither away.
  ie: 'Langes i schreibt man ie. Kurzes i schreibt man i.',
  fehler: 'Sprich das Wort langsam. Wo steckt der Fehler?',
  diktat: 'Sprich das Wort langsam mit.',
  hoeren: 'Hör noch einmal genau hin.',
  satz: 'Lies jedes Wort ganz genau.',
  lesen: 'Lies den ganzen Satz. Was passt?',
}

/** Arena: the rule for each spelling pattern (the first hint). Our own wording. */
export const SPELL_RULE: Record<SpellPattern, string> = {
  au: 'Hör genau hin: Hier schreibt man au.',
  ei: 'Man hört ai, aber man schreibt ei.',
  eu: 'Man hört oi, aber man schreibt eu.',
  ie: 'Langes i schreibt man ie.',
  i: 'Kurzes i schreibt man nur mit i.',
  sz: 'Nach einem langen Laut schreibt man ß.',
  ss: 'Nach einem kurzen Laut schreibt man ss.',
  double: 'Nach einem kurzen Selbstlaut kommt oft ein doppelter Mitlaut.',
  ck: 'Nach einem kurzen Selbstlaut schreibt man ck.',
  tz: 'Nach einem kurzen Selbstlaut schreibt man tz.',
  nk: 'Hör genau hin: Hier schreibt man nk.',
  ng: 'Hör genau hin: Hier schreibt man ng.',
  chk: 'Ein Merkwort: Man hört k, aber man schreibt Ch.',
  ch: 'Hier schreibt man ch.',
  ae: 'Hier schreibt man ä, nicht e.',
}

/** Spoken instruction per exercise (the read-aloud button on the task plaque). */
export const ASK: Record<ExerciseType, string> = {
  laute: 'Was ist das für ein Laut?',
  mehrzahl: 'Schreib die Mehrzahl.',
  umlaut: 'Schreib die Mehrzahl.',
  einzahl: 'Schreib die Einzahl.',
  gross: 'Groß oder klein?',
  luecke: 'Welcher Buchstabe fehlt?',
  kurzlang: 'Hör gut zu. Kurz oder lang?',
  ie: 'Schreib das Wort.',
  fehler: 'Brich den Zauber! Schreib das Wort richtig.',
  diktat: 'Hör gut zu. Schreib das Wort.',
  hoeren: 'Hör gut zu. Schreib das Wort.',
  satz: 'Ein Wort ist falsch. Tipp darauf.',
  lesen: 'Lies den Satz. Welches Wort passt?',
}

/** Flaschenpost, a sentence start with a picture: pick the ending. */
export const ASK_ENDE = 'Schau auf das Bild. Wie geht der Satz weiter?'
/** Flaschenpost, rule hint for a wrong ending. */
export const HINT_ENDE = 'Schau genau auf das Bild. Was passiert da?'

/** Laute in sentence mode (school-test style). */
export const ASK_SATZ = 'Tipp auf die Buchstaben. Dann auf die Farbe.'
/** Fehlende Buchstaben when the gap is a letter group. */
export const ASK_GROUP = 'Welche Buchstaben fehlen?'
