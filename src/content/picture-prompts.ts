// What each word picture shows, in English, for the image generator (scripts/gen-images.ts).
// Keys are the `image` keys from seed.ts. Not imported by the app, so it never ships in the bundle.
// Each description must make the object unmistakable (Hut ≠ Mütze, Biene ≠ Fliege). Plural keys
// (baeume, maeuse, …) show a small group of three.

export const PICTURE_PROMPTS: Record<string, string> = {
  // Mehrzahl (the singular is shown)
  hut: 'a brown felt hat with a round crown and a wide brim (not a knitted cap)',
  laus: 'a single cute cartoon head louse, a tiny six-legged insect, greatly enlarged',
  korb: 'an empty woven wicker basket with a curved handle',
  wand: 'a short free-standing section of a brick wall',
  ball: 'a round play ball with two colored stripes',
  baum: 'one leafy deciduous tree with a brown trunk and a round green crown',
  haus: 'a small house with a red roof, a door and two windows',
  maus: 'one small grey mouse with round ears and a long thin tail',
  topf: 'a metal cooking pot with two handles and a lid',
  zahn: 'one white tooth (molar) with a happy shine',
  stuhl: 'one wooden chair with four legs and a backrest',
  fuss: "one bare child's foot seen from the side, five toes",
  hand: "one open child's hand, palm facing the viewer, five fingers spread",
  kopf: "a child's head and neck only, smiling, short hair",
  fuchs: 'one red fox with a white-tipped bushy tail, sitting',
  zug: 'a friendly steam locomotive with one carriage on a short piece of track',
  kuh: 'one black-and-white spotted cow standing, with udder and small horns',
  gans: 'one white farm goose with an orange beak, standing',
  wurst: 'one sausage (bratwurst), no plate',
  nuss: 'one whole walnut in its shell',
  buch: 'one closed hardcover book with a plain cover and no letters',
  glas: 'one empty clear drinking glass',
  rad: 'one bicycle wheel with spokes and a tire, no bicycle',
  frosch: 'one green frog sitting',
  turm: 'one round stone castle tower with a pointed roof',
  apfel: 'one red apple with a stem and a leaf',
  vogel: 'one small songbird (sparrow) sitting',
  zaun: 'a short wooden picket fence',
  bauch: "a child's round tummy with a belly button, shirt pulled up, cropped from chest to hips",
  wolf: 'one grey wolf standing, friendly',
  mann: 'one grown-up man standing, full figure, friendly',
  dach: 'a house roof only, red tiles, with a chimney, no walls',
  blatt: 'one single green leaf',
  baer: 'one brown bear sitting',
  tuer: 'one closed wooden door in its frame, with a door handle',
  katze: 'one cat sitting, tail curled',
  auto: 'one small red car seen from the side',
  hund: 'one dog sitting, floppy ears',
  fisch: 'one fish swimming, side view, fins and tail',
  blume: 'one flower with petals, a stem and two leaves',
  tisch: 'one wooden table with four legs, empty',
  schuh: 'one lace-up shoe (sneaker), side view',
  ei: "one plain white hen's egg lying on its side (not a dragon egg), alone, nothing behind it",
  kind: 'one small child standing, full figure, smiling',
  bett: "one child's bed with pillow and blanket",
  hose: 'one pair of trousers (long pants), laid flat',
  pferd: 'one horse standing, side view, mane and tail',
  schaf: 'one fluffy white sheep standing',
  uhr: 'one round wall clock with hands and tick marks, no numbers',

  // Fehlende Buchstaben (the full word is shown)
  muetze: 'one knitted wool beanie cap with a pompom (not a brimmed hat)',
  birne: 'one green-yellow pear fruit (not a light bulb)',
  kirsche: 'two red cherries joined at the stems',
  koenig: 'one king with a gold crown, red cape and beard, standing',
  buerste: 'one hairbrush with a handle and bristles',
  kuerbis: 'one orange pumpkin',
  schuessel: 'one empty round bowl',
  kueche: 'a small kitchen corner with a stove, a pot on it and a cupboard',
  bruecke: 'one arched stone bridge over a small stream',
  muecke: 'one cute cartoon mosquito with thin long legs and a long snout',
  fluegel: 'one single feathered bird wing, no bird',
  gemuese: 'a small pile of vegetables: a carrot, a tomato, a broccoli and a cucumber',
  loewe: 'one lion with a big mane, sitting',
  voegel: 'three small songbirds sitting side by side on a branch',
  moehre: 'one orange carrot with green leaves',
  loeffel: 'one plain metal spoon lying diagonally, no face',
  broetchen: 'one crusty bread roll (Brötchen) with a split top, alone, no plate',
  moewe: 'one white seagull with grey wings, standing',
  kaese: 'one wedge of yellow cheese with holes',
  kaefer: 'one round shiny beetle with six legs and antennae, seen from above (not a ladybird)',
  zaehne: 'a smiling mouth showing a row of white teeth',
  maedchen: 'one girl standing, full figure, smiling, with pigtails',
  milch: 'one glass of white milk',
  pilz: 'one brown forest mushroom (porcini)',
  zirkus: 'one striped circus tent with a flag on top',
  ziege: 'one goat with a little beard and small horns, standing',
  spiegel: 'one hand mirror with a round glass and a handle',
  brief: 'one closed envelope with a stamp, no writing',
  kleid: "one girl's dress, laid flat",
  geige: 'one violin with its bow',
  seife: 'one bar of soap with a few bubbles',
  freund: 'two children (friends) standing side by side with an arm around each other, smiling',
  feuer: 'one small campfire with logs and flames',
  teufel: 'one cute friendly cartoon little red devil with small horns and a pointed tail, smiling, not scary',
  kaiser: 'one emperor on a throne with a tall crown and a scepter',
  hai: 'one friendly shark swimming, side view',
  baeume: 'three leafy trees side by side',
  maeuse: 'three small grey mice side by side',
  haeuser: 'three small houses side by side with red roofs',

  // Wörter mit ie (picture, then type the word)
  biene: 'one honeybee with yellow and black stripes and see-through wings (not a fly)',
  tier: 'a group of three different animals together: a cat, a rabbit and a dog',
  fliege: 'one grey housefly with big red eyes and see-through wings (not a bee)',
  wiese: 'a green meadow with grass and a few small flowers, no trees',
  riese: 'one friendly giant, very tall, standing next to a tiny house for scale',
  knie: "one child's bent knee with a plaster on it, leg only",
  sieb: 'one round kitchen sieve with a handle',
  stiefel: 'one tall rubber boot',
  papier: 'a small stack of blank white paper sheets, slightly fanned, no writing, no person',
  klavier: 'one upright piano with its keys showing',
  zwiebel: 'one brown onion',
  stier: 'one strong bull with big horns, standing',
  giesskanne: 'one green watering can',
  riesenrad: 'one Ferris wheel with little cabins',
  radiergummi: 'one rubber eraser, no writing',
  fliegenpilz: 'one fly agaric mushroom: red cap with white dots',
  kissen: 'one soft square pillow',
  brille: 'one pair of eyeglasses',
  pinsel: 'one paintbrush with paint on the tip',
  ritter: 'one knight in armor with a shield, standing, friendly',
  schiff: 'one big ship on a small wave',
  finger: 'one hand with only the index finger pointing up, close-up',
  zimmer: "a child's bedroom: a bed, a window and a rug",
  insel: 'one small island with sand and one palm tree, sea around it',
  // Flaschenpost, Ende finden (Part 17): a scene that shows the right ending, keyed satz-<id>.
  // Each scene must rule out the other two endings at a glance (they are listed in seed.ts).
  'satz-katze': 'one cat curled up asleep on a big soft square pillow, eyes closed, no mouse, no ladder',
  'satz-eule': 'one owl sitting on a branch of a tree at night, wings folded, not flying, no mouse',
  'satz-mann': 'one grown-up man climbing up a wooden ladder leaning against a house wall, no bench, no suitcase',
  'satz-maedchen': 'one girl sitting on a swing hanging from a tree, holding the ropes, nothing in her hands, no doll, no food',
  'satz-junge': 'one boy on a windy meadow holding the string of a colorful paper kite flying high in the sky, no ice cream, no stairs',
  'satz-schnecke': 'one garden snail with a shell sitting on a step of an outdoor stone staircase, no hedge, no lettuce',
  'satz-taube': 'one grey pigeon sitting on top of a short wooden garden fence, no water, no bread',
  'satz-spinne': 'one spider in the middle of a round spider web it is spinning, between two twigs, no bucket, no plate',
  'satz-kinder': 'a small group of four children standing in a row singing together from song sheets, mouths open, in a school hall, no desks, no water',
  'satz-baer': 'one brown bear standing in a shallow river holding a fish in its mouth, no cave, no tree climbing',
  'satz-maus': 'one small grey mouse sitting inside a metal bucket, peeking over the rim, no cheese, no plate',
  'satz-kind': 'one child lying sick in bed under a blanket with a thermometer in its mouth and red cheeks, no suitcase, no toothbrush',
  'satz-opa': 'one bald grandfather with glasses sitting on a park bench reading a newspaper, no bicycle, no watering can',
  'satz-floss': 'two children on a small wooden raft made of logs floating down a calm river, one with a long pole, no sand castle',
  'satz-lehrerin': 'one woman teacher writing with chalk on a green school blackboard, the board shows only squiggles, no letters, no coffee cup',
  'satz-hund': 'one dog in mid-jump over a low wooden garden fence, no blanket, no postman',
  'satz-vater': 'one father carrying a big heavy suitcase with both hands, leaning to one side, no table, no knife',
  'satz-oma': 'one grandmother setting plates on a kitchen table, no armchair, no onion',
  'satz-drache': 'one big fierce grown-up dragon like a real dragon from a legend, sharp horns, spiky back, strong claws, wings folded, standing on rocks and breathing a long stream of fire to the side; powerful and cool, not a baby, not cuddly, not smiling; not flying, no treasure',
  'satz-mutter': 'one mother at a kitchen counter cutting a brown onion on a wooden board with a knife, a little tear on her cheek, no cake, no flowers',
}

/**
 * Each dragon's type, colors and signature feature, added to the dragon base note in
 * scripts/gen-images.ts. Keys are the ids in dragons.ts. The twelve must be told apart at a
 * glance: a different kind of dragon (body plan), a different main color, one signature feature.
 * Perle is the classic turquoise-and-gold reference.
 */
export const DRAGON_LOOKS: Record<string, string> = {
  flasche: 'Type: kraken dragon, a dragon head and neck on a strong octopus-like body with eight long curling tentacle arms, two webbed fin-wings on its back, no legs. Colors: deep ink-indigo with dark-teal suckers and a pale sea-green underside. Signature: glowing gold ink trails along its tentacle tips, like writing in the water.',
  auster: 'Type: crab dragon, a heavily armored dragon low on six jointed legs like a giant crab, two huge pincer claws in front, short powerful wings folded on its back. Colors: dark slate blue-grey armor plates, pearl-white belly and claw tips. Signature: two glowing white pearls set side by side on its brow.',
  strudel: 'Type: hammerhead sea dragon, a muscular shark-like body with a wide hammer-shaped head, a tall dorsal fin, two strong front legs and two fin-wings, a powerful shark tail. Colors: steel-grey back, deep teal flanks, pale belly. Signature: a glowing turquoise whirlpool spiral pattern swirling down its back to the tail.',
  wal: 'Type: whale dragon, a huge heavy sea dragon built like a sperm whale: a massive blunt square head, a long narrow lower jaw with a row of strong teeth, two clawed front flippers, broad wings shaped like whale flukes, a wide fluke tail. Colors: dark slate-blue back, pale grey-white belly with old pale scars. Signature: a blowhole on top of its head spouting a glowing turquoise spray.',
  perle: 'Type: classic western dragon, four legs and two wings. Colors: turquoise scales, light turquoise wings, gold belly plates, gold horns and spines. Signature: a small pearl on its forehead.',
  wrack: 'Type: dragon turtle, four sturdy legs, no wings, a huge domed shell on its back. Colors: dark navy-blue skin, rusty bronze shell, dull gold belly. Signature: barnacles and an old ship lantern hanging from the shell, a tail ending in an anchor-shaped fluke.',
  tang: 'Type: eastern long dragon (like a Chinese lung), very long snake-like body that curves in S-shapes, four short legs, no wings, long whiskers. Colors: deep emerald green and olive, pale green belly. Signature: a flowing mane of kelp leaves along its whole back.',
  kristall: 'Type: wyvern, standing on two strong hind legs, its wings are its arms. Colors: icy white-silver scales, pale lavender, clear glassy wing membranes. Signature: clear crystal spikes growing from its spine and horns.',
  echo: 'Type: winged serpent (amphiptere), no legs at all, a long coiled snake body with one pair of big feathered wings. Colors: deep violet-purple with gold belly and gold-edged wings. Signature: huge round sea-fin ears, as if listening to an echo.',
  muschel: 'Type: drake, a heavy wingless dragon on four thick legs, low to the ground like a giant lizard. Colors: sandy beige scales, coral-pink and cream armor. Signature: its back is covered with ribbed scallop-shell armor plates.',
  welle: 'Type: sea serpent (leviathan), four flippers instead of legs, no wings, sleek and streamlined like a dolphin. Colors: cobalt-blue, white belly, white foam-tipped fins. Signature: a tail that curls like a breaking wave with white foam.',
  koralle: 'Type: two-headed dragon (a friendly hydra): one body with four legs and two wings, two necks and two heads that look at each other and grin. Colors: bright red-orange, coral-pink belly. Signature: big branching coral horns on both heads.',
  tiefsee: 'Type: lindworm, two strong front legs and a long serpent body behind them, small fin-wings. Colors: midnight black-blue with glowing cyan spots and lines (bioluminescence). Signature: big glowing eyes and a glowing lantern on a curved antenna above its head, like an anglerfish.',
  schaum: 'Type: feathered dragon (like a quetzalcoatl), long slim body with four legs, feathers instead of scales on its neck, wings and tail. Colors: white with sky-blue feather tips. Signature: a crest of fluffy white sea-foam feathers on its head.',
  schatz: 'Type: four-winged great dragon, big and heavy, four legs and two pairs of wings. Colors: shiny gold scales, ruby-red belly and wings. Signature: gems and gold coins set into its scales, horns shaped like a crown.',
  lagune: 'Type: manta dragon, flat wide body with huge manta-ray fins as wings, four short webbed legs, a long thin whip tail. Colors: lime-green and aqua, yellow belly. Signature: frilly pink axolotl gills on both sides of its head.',
}

/** One background per land (lands.ts). Opaque, wide, no characters. */
export const LAND_PROMPTS: Record<string, string> = {
  laute: 'Kristallhöhle: an underwater crystal cave with large glowing turquoise and sea-glass crystals growing from the rock.',
  mehrzahl: 'Perlenriff: a sunny shallow reef with giant open shells full of pearls, soft corals and sand.',
  lesen: 'Flaschenpost: a quiet sandy cove on the sea floor where old glass bottles with rolled paper messages inside lie half buried in the sand and drift in the water, glowing softly. No text, no letters.',
  umlaut: 'Austernbank: an oyster bed on the sea floor, big rough oysters lying open with glowing pearls inside, pairs of pearls glinting in the sand.',
  einzahl: 'Strudel: a swirling whirlpool in a teal sea cave, a spiral current pulling sand, shells and bubbles toward one glowing center.',
  gross: 'Walbucht: a wide sheltered bay under the sea, one giant whale gliding far in the back, a shoal of tiny silver fish in front, kelp and smooth round rocks, soft light from above.',
  luecke: 'Schiffswrack: a friendly old wooden shipwreck on the sea floor, with an open treasure chest and seaweed.',
  kurzlang: 'Echo-Grotte: a round echoing grotto with arches, soft gold light and ripples in the water.',
  ie: 'Tiefsee-Garten: a calm deep-sea garden with glowing sea plants, jellyfish lights and soft dark-teal water.',
  map: 'World map: a cozy treasure map of an undersea world seen from above, five places connected by a dotted path: a crystal cave, a pearl reef, a shipwreck, a round grotto and a deep-sea garden. No text, no letters.',
}

/** Painted world pieces (scripts/gen-images.ts groups prop, cave, backdrop). */
export const HOARD_PROMPT =
  'A treasure hoard: a wide, low mound of gold coins with a few turquoise cut gems and pearls, glowing warm gold from within. Seen from the front and slightly from above. About three times wider than tall, with a gently rounded top where a dragon could lie. No dragon, no chest, nothing else.'

/** Smaller hoards are made from the picked big one, so all sizes match. Index 1..3. */
export const HOARD_SIZES = [
  '',
  'Make it a small hoard: just a low scatter of coins and two gems, still wide and flat.',
  'Make it a modest hoard: a low pile, about half as high as the reference.',
  'Make it a big hoard: almost as big as the reference, slightly lower.',
]

export const PROP_PROMPTS: Record<string, string> = {
  gem: 'One turquoise cut gem, a faceted crystal seen from the front, with a small white glint.',
  coin: 'One gold coin, slightly tilted, with an engraved ring and a soft shine.',
}

export const CAVE_PROMPT = (inside: string) =>
  `A cave entrance in dark sea-teal grotto rock: a rounded stone arch seen straight from the front, framed by thick rock. Through the opening you see: ${inside} The opening glows softly from inside. Only the rock arch and the view through it, nothing around it.`

export const BACKDROP_PROMPT =
  'Background for a children\'s game screen: the inside of an underwater sea grotto. Dark sea-teal rock walls and a jagged stalactite roof at the top; darkest at the top, stepping lighter toward the bottom, where warm gold treasure light glows up from below the frame. Calm and low in detail, with large quiet areas so text can sit on it. No characters, no treasure, no text.'

/** Strudel (Part 15): the plural picture, "many" of a Mehrzahl noun, keyed `<noun>-viele`. */
const MANY = ['wand', 'hut', 'laus', 'korb', 'baum', 'haus', 'maus', 'zahn', 'hand', 'fuss', 'glas', 'rad', 'apfel', 'vogel', 'dach', 'blatt', 'zug', 'topf', 'hund', 'fisch', 'kind', 'katze', 'blume']
/** Nouns where "three of the same" came out as one thing: said more plainly. */
const MANY_OWN: Record<string, string> = {
  wand: 'three separate short sections of brick wall standing apart from each other in a row, with clear gaps between them',
  hand: 'three separate open hands raised side by side, three hands clearly apart from each other, no arms',
  zug: 'three separate small toy trains in a row, each a short locomotive, with clear gaps between them',
}
for (const noun of MANY)
  PICTURE_PROMPTS[`${noun}-viele`] =
    MANY_OWN[noun] ?? `three of the same thing in a small group, side by side and slightly overlapping, clearly more than one: ${PICTURE_PROMPTS[noun]}`

/** The Drachenflug (Part 6b): each grown dragon in flight, made from its reference picture. */
export const FLY_POSE =
  'Show it fully grown, flying fast toward the right, seen exactly from the side: body stretched out level, head forward, a determined grin, tail streaming behind. If it has wings, they are spread wide in mid-beat, one raised high. If it has no wings, it glides like a swimming sea creature, body in a flowing wave, fins, flippers or legs tucked back. Nothing under it: no ground, no gold, no water, no shadow. Full body, nothing cut off.'

/** Picked flying poses that came out facing left; the build mirrors them (checked by eye). */
export const FLY_FACES_LEFT = ['perle', 'wrack', 'tang', 'kristall', 'welle', 'tiefsee', 'schaum', 'lagune', 'auster', 'strudel']

/** Single pieces of the sea grotto the dragon flies past. Transparent, no characters. */
const ROCK = 'Dark sea-teal grotto rock (#0b3540, #10444f, #165562) with the thick dark-teal outline, lit faintly warm from below.'
export const FLIGHT_PROMPTS: Record<string, string> = {
  stalactites: `A cluster of five stalactites of different lengths hanging down from a cave ceiling, joined by a strip of rock along the top edge, cut flat at the very top. ${ROCK} Only rock, nothing else.`,
  rocks: `A rock formation rising from a sea cave floor: three pointed stalagmites of different heights with a few small glowing turquoise crystals and one branch of coral, cut flat at the very bottom. ${ROCK}`,
  pillar: `One tall natural rock column, wider at the top and the bottom and narrow in the middle, as if a stalactite and a stalagmite grew together, with a few barnacles. Cut flat at the very top and bottom. ${ROCK} Only the column.`,
  jelly: 'One glowing jellyfish seen from the side: a round turquoise bell with soft light inside, short frilly arms and long trailing tentacles. Calm and magical.',
  wreck: 'The bow of an old sunken wooden sailing ship lying tilted on the sea floor: broken planks, a snapped mast with a torn scrap of sail, a ship lantern glowing warm gold, seaweed growing on it. Cut flat at the very bottom. No treasure, no characters.',
  ledge: `A low, wide, flat-topped rock ledge in a sea cave, like a natural stone table. On its top lies a small ring-shaped nest of gold coins and a few turquoise cut gems, glowing warm gold, empty in the middle where an egg could sit. ${ROCK} No egg, no characters.`,
  kelp: 'A tall bunch of kelp seaweed growing straight up from the bottom, six long wavy leaves in olive and emerald green with small air bladders. Cut flat at the very bottom.',
  fish: 'A small school of five little silver-turquoise fish swimming toward the left, seen from the side, spread out loosely.',
}

/** Arena monsters (Part 18): wild sea monsters the child's dragon fights. Menacing, never gory;
 *  dark ink against the dragon's gold light. Each faces left (it sits on the right of the fight). */
export const BOSS_PROMPTS: Record<string, string> = {
  krake:
    "A giant ink-dark deep-sea octopus monster, the villain of an adventure story for a 7-year-old boy who loves dragons. Huge domed head, deep indigo and ink-black skin with rows of small pale glowing bioluminescent spots, cold pale turquoise eyes that glow, a sly menacing frown. Eight thick curling tentacles with pale suckers, two raised as if ready to strike, the rest curling below it. Wisps of dark ink cloud drift around its tentacles. Seen from the side, facing left. Menacing and powerful, but not gory and not horror: no blood, no teeth dripping, no gore. Full figure, floating, nothing else in the picture.",
  fangzahn:
    "A giant deep-sea anglerfish monster, the villain of an adventure story for a 7-year-old boy who loves dragons. A huge heavy head and a short armored body, dark charcoal and deep plum-purple skin with rough knobby scales and a few pale sickly-green glowing spots along its side. An enormous wide-open underbite jaw with long crooked needle teeth, small cruel glowing pale-green eyes and a sneering grin. A long bent fishing-rod spine rises from its forehead and arches forward, ending in a big round glowing lantern bulb of cold pale-green light. Ragged dark fins, a short whip tail. Seen from the side, facing left. Menacing and powerful, but not gory and not horror: no blood, no gore. Full figure, floating, nothing else in the picture.",
}

/**
 * Arena word pictures (Part 18): Fehlerzauber shows the word's picture over the monster's spell,
 * so a misspelling can never be read as another word. Our own descriptions. Every arena word has
 * one (Part 19); words a picture can't name alone are also read aloud (`ARENA_SAY_ALOUD`).
 */
export const ARENA_PICTURES: Record<string, string> = {
  auge: 'one big friendly cartoon eye with a turquoise iris and eyelashes, seen from the front, nothing else',
  schaukel: 'a wooden swing seat hanging on two ropes from a short wooden frame',
  taube: 'a grey pigeon standing, seen from the side',
  daumen: 'a hand making a thumbs-up gesture, the thumb clearly pointing up',
  eimer: 'a red plastic bucket with a handle',
  leiter: 'a wooden ladder standing upright, leaning slightly',
  bein: 'one cartoon leg in short trousers with a sneaker, from the knee down to the foot, standing',
  eis: 'an ice cream cone with two scoops, strawberry and vanilla',
  eule: 'a brown owl with big round eyes sitting on a short branch',
  euro: 'one shiny gold euro coin with a large € sign on it',
  fieber: 'a medical thermometer showing a high red reading, with small heat lines around it',
  briefe: 'three paper envelopes with stamps, fanned out, clearly more than one letter',
  diebe: 'two sneaky cartoon burglars in striped shirts and black eye masks tiptoeing with a sack, funny, not scary',
  schiene: 'a short straight piece of railway track: two metal rails on wooden sleepers',
  ziegel: 'one red clay roof tile, slightly curved',
  stift: 'one colored pencil with a sharpened tip',
  strasse: 'a short piece of asphalt road with white dashed lines in the middle, seen from above at an angle',
  floss: 'a small raft made of tied wooden logs with a little mast and a square sail, floating on a bit of water',
  fluss: 'a blue river winding through green grass between two banks, a small landscape strip',
  wetter: 'a weather symbol: a sun half behind a cloud, with a few raindrops falling from the cloud',
  wasser: 'a big clear blue water drop with a small splash',
  sonne: 'a bright yellow sun with rays and a friendly smile',
  teller: 'an empty round white plate, seen from slightly above',
  treppe: 'a short wooden staircase with five steps and a handrail, seen from the side',
  schluessel: 'one old golden key',
  butter: 'a block of yellow butter on a small dish, a knife resting beside it',
  puppe: 'a toy doll with yellow braids in a blue dress',
  suppe: 'a bowl of steaming orange soup with a spoon in it',
  himmel: 'a piece of bright blue sky with two small white clouds, framed like a window into the sky',
  koffer: 'a brown travel suitcase with a handle and two straps',
  messer: 'one kitchen knife with a wooden handle, lying flat',
  spinne: 'a black cartoon spider hanging from a silk thread, eight legs, friendly',
  hecke: 'a green trimmed garden hedge, a short rectangular bush wall',
  decke: 'a folded blue wool blanket with a pattern, lying flat',
  schnecke: 'a snail with a spiral shell, crawling, feelers up',
  jacke: 'a red zip-up jacket with a hood, laid flat',
  glatze: 'the head of a smiling old man with a shiny bald head and a little grey hair at the sides',
  klinke: 'a metal door handle (lever) on a small piece of wooden door',
  bank: 'a wooden park bench with a backrest, seen from the front at an angle',
  schrank: 'a tall wooden wardrobe with two doors, slightly open',
  zangen: 'two metal pliers with red handles, lying crossed, clearly two of them',
  engel: 'a small Christmas tree ornament angel with golden wings and a white dress',
  stange: 'a long thin metal pole standing upright on a small round base',
  christbaum: 'a decorated Christmas tree with colorful baubles and a star on top',
  chor: 'a small choir of four children singing together, mouths open, holding song books',
  gesicht: 'a happy child face seen from the front, simple, smiling',
  kirche: 'a small white village church with a tall pointed tower and a bell',
  // Part 19 (user's ask, 2026-12-02): 8 more of Fangzahn's words get a picture.
  reise: 'a packed travel suitcase with colorful travel stickers, a rolled-up map and a small toy airplane beside it, ready for a trip',
  sommer: 'a bright summer beach scene: a big round sun above golden sand, a sunhat and a striped beach ball on the sand',
  essen: 'a full dinner plate with potatoes, carrots, peas and a sausage, a fork and a knife beside the plate, warm steam rising',
  chaos: 'a big wild messy heap of toys, clothes, books, shoes and building blocks all jumbled together, total mess',
  singen: 'one single child singing loudly alone, mouth wide open, eyes closed, colorful musical notes flying out of the mouth; no microphone, no other children',
  winken: 'a smiling child waving hello with one raised open hand, little motion lines next to the hand',
  klasse: 'a school classroom: rows of small desks with children sitting at them, seen from behind, a blank green chalkboard at the front with no writing',
  mutter: 'a mother kneeling and hugging her small child, both smiling, warm and loving',
  // The rest of Fangzahn's words (user's ask, 2026-12-02: a picture for every word). The word is
  // always heard as well, so a picture only has to support it, never to name it alone. No text.
  lieben: 'two people in love holding hands, a big red heart floating above them',
  liegen: 'a child lying flat on its back in soft green grass, relaxed, eyes closed, hands behind the head',
  gruessen: 'two friendly adults greeting each other on the street with a handshake and a polite nod',
  bitten: 'a small child asking nicely with both hands pressed together, big hopeful eyes, looking up',
  bringen: 'a child carrying a wrapped present in both arms, walking towards someone, motion lines behind',
  dienstag: 'a wall calendar page with seven day boxes in a row and NO letters or numbers anywhere; the second box from the left glows golden with a star in it',
  april: 'spring weather: a small rain cloud and a bright sun side by side, rain drops and a little rainbow over fresh spring flowers and tulips',
  spass: 'two children laughing happily while sliding down a big playground slide, arms up',
  dank: 'a child giving a bunch of flowers to an older woman, both smiling, the woman holds her hand on her heart in thanks',
  tochter: 'a father holding his young daughter on his shoulders, both smiling',
  enkel: 'a grandmother with grey hair and glasses hugging her small grandson on her lap',
  chlor: 'a bright blue swimming pool corner with a white plastic chlorine bottle with a blue cap and a few round white chlorine tablets beside the water',
  klinge: 'one shining steel blade lying on its own, only the long polished blade with a glint of light, no handle',
  wange: 'a child face seen from the side, the round rosy cheek glowing pink, a small golden arrow pointing at the cheek',
  christina: 'a girl of about eight with long brown hair in a braid and a friendly smile, upper body, waving',
  drachen: 'a colorful diamond-shaped paper kite flying, with a long tail of bows on its string',
}

for (const [key, what] of Object.entries(ARENA_PICTURES)) PICTURE_PROMPTS[key] ??= what

// ------------------------------------------------------------------------------------------------
// Drachenmarkt (Part 22). Words as in the review batch of 2026-12-06 (art-raw/armor-steps-perle-prompts.json,
// art-raw/market-prompts.json), which the user approved.

/** Armor on a grown dragon: an edit of its reference, same pose and framing. */
export const ARMOR_BASE =
  'Now it wears armor forged to fit its body exactly. Keep the same pose, the same framing and the same size as in the reference. Painted with the same gouache texture and thick dark-teal outlines. Its signature features stay visible. Full body.'

/** The 4 armor steps (sea theme); coverage rises step by step, step 1 still shows most of the dragon. */
export const ARMOR_STEP_PROMPTS: Record<number, string> = {
  1: 'Step 1 of 4, a light first armor: a few overlapping scallop shells and sea-glass plates tied on with leather straps, on its chest, its shoulders and the top of its head. Most of its own scales stay visible.',
  2: 'Step 2 of 4, a sturdy armor: riveted bronze plates salvaged from a shipwreck, a chest plate, shoulder guards, guards on its legs and a bronze head plate, with old rivets and a few barnacles. Its wings stay free.',
  3: 'Step 3 of 4, a magical armor: plates of glowing turquoise crystal set in dark steel on its chest, shoulders, legs, neck and tail; the crystals glow softly from inside. Its wings stay free.',
  4: 'Step 4 of 4, the most magnificent armor: polished gold plates with turquoise and ruby gems on its chest, shoulders, neck, legs and tail, a helmet shaped like a crown with openings for its horns, and a short deep-red cape. Its wings stay free.',
}

/** One thing for the hoard chamber (content/market.ts LAIR), floating alone on transparency. */
export const LAIR_ITEM = (what: string) =>
  `Treasure item for a dragon's lair, one object only: ${what} No dragon, no character, no background shape, no frame: the object floats on a fully transparent background.`

export const LAIR_PROMPTS: Record<string, string> = {
  'clam-bed': "a giant open clam shell used as a dragon's bed, lined with a soft sea-green seaweed cushion, a pearl in the corner.",
  'fur-slab': "a flat stone slab covered with thick dark furs and a folded woven blanket, a dragon's sleeping place.",
  'velvet-cushion': "a huge captain's cushion of dark red velvet with gold tassels at the corners and gold embroidery, salvaged from a shipwreck, slightly worn.",
  'lava-stone': 'a warming lava stone: a dark rock with glowing orange cracks, giving off a warm glow and a little heat shimmer.',
  'crystal-lantern': 'a lantern made of a large glowing turquoise crystal in a dark iron frame, standing on the ground.',
  'coral-throne': 'a throne grown from red and orange coral, with a high back of branching coral and a seat worn smooth.',
  'shields-swords': 'two old round shields with dragon crests and two crossed swords behind them, a wall trophy.',
  'kraken-skull': 'the huge skull of a sea monster with a curved beak and empty eye holes, half buried in sand with a starfish on it. Impressive, not gory.',
  'christmas-tree': 'a Christmas tree for a sea grotto: a dark green fir decorated with turquoise glass balls, small gold starfish, shells and pearl garlands, a gold star on top, standing in an old iron-banded ship\'s bucket.',
}

/** Oma Gischt (Part 22): keeps the Drachenmarkt and forges the armor. User's ask: "old funny lady, weird", "make it cool". */
export const OMA_PROMPT =
  'Oma Gischt, the keeper of a treasure market in a sea grotto, who also forges armor for dragons: a tiny, very old, funny and slightly weird sea lady. Wild white hair standing up like sea foam, full of kelp strands, with a starfish hair clip and a tiny hermit crab living in it. Huge round spectacles of turquoise sea glass that make her eyes look enormous. A big crooked grin with one gold tooth, a long pointy nose, rosy cheeks. A shawl of old fishing net with little shells and a small brass bell, a patched coral-red dress, a thick leather smith\'s apron with soot marks, oversized rubber boots. She leans on a huge smith\'s hammer almost as tall as she is. Full figure, standing, three-quarter view facing right, lively and full of character. Painted with the same soft gouache texture and thick dark-teal outlines as the rest of the picture book.'

/** Her other stills, edits of the picked reference (`oma/oma`). */
export const OMA_POSES: Record<string, string> = {
  'oma-laugh': 'She throws her head back and cackles with laughter, eyes squeezed shut behind the big spectacles, one hand on her belly, the hammer raised high in the other hand. Full figure.',
  'oma-forge': 'She stands at a small black anvil and hammers a glowing turquoise armor plate, a few gold sparks flying, the tip of her tongue sticking out in concentration. Full figure, the anvil included, seen from the side, facing right.',
}

/** The inside of her market (opaque, behind the shelves): calm in the middle, where the shelves sit. */
export const MARKET_BACKDROP_PROMPT =
  'A background scene with no characters and no text: the inside of a cozy, cluttered treasure nook in a dark sea-teal grotto. Rough rock shelves carved into the side walls, crowded with glass jars of pearls, old helmets, coiled ropes, fishing nets with shells, bottles with ships inside, and in one lower corner a small glowing forge with an anvil. Warm lantern light. Darkest at the top under stalactites, warm gold light from below. The middle of the picture stays calm, plain rock, not busy, because the market\'s shelves are shown on top of it.'

/** Its entrance on the grotto path, after the Arena. */
export const MARKET_CAVE = 'a cluttered little treasure shop lit by a warm lantern: shelves of glass jars and pearls, an old helmet, nets with shells, an anvil glowing at the back.'

/** Drachenmarkt goods drawn as painted pictures instead of flat vectors (finish review, 2026-12-06). */
export const GOODS_PROMPTS: Record<string, string> = {
  ledge: 'A long, low, horizontal ledge of dark sea-teal grotto rock seen straight from the front, like a stone shelf carved out of the cave wall: a flat top surface to stand things on and a tall, rough, dark rocky front face, with a few small shells, barnacles and a strand of kelp, lit warmly from below. Only the ledge, nothing standing on it, very wide and low. Transparent background.',
  'power-fire': 'A swirling ball of gold and amber dragon fire, flames curling upward, a bright warm core. One object, no dragon. Transparent background.',
  'power-ice': 'A cluster of glowing turquoise ice crystals with pale frost around their base, sharp and sparkling. One object, no dragon. Transparent background.',
  'power-lightning': 'A crackling gold lightning bolt with a few small side sparks, bright and sharp. One object, no dragon. Transparent background.',
  'power-bubbles': 'A cluster of big round turquoise sea bubbles with white highlights, one large and several small. One object, no dragon. Transparent background.',
  forging: "A black smith's anvil with a piece of dragon armor on it, covered by an old patched canvas cloth, a smith's hammer leaning against the anvil, a few warm sparks. Only the anvil, the cloth and the hammer. Transparent background.",
  'breath-fire': 'A stream of dragon fire breath flowing from the left edge to the right: gold and amber flames, wider and wilder toward the right, a bright warm core near the left. Only the fire, no dragon, no mouth. Transparent background.',
  'breath-ice': 'A blast of icy dragon breath flowing from the left edge to the right: turquoise and pale sea-glass ice shards and frost mist, spreading out toward the right. Only the ice breath, no dragon, no mouth. Transparent background.',
  'breath-lightning': 'Crackling gold lightning bolts shooting from the left edge to the right, branching and spreading toward the right. Only the lightning, no dragon, no mouth. Transparent background.',
  'breath-bubbles': 'A stream of turquoise sea bubbles flowing from the left edge to the right, small at the left and bigger toward the right, with white highlights. Only the bubbles, no dragon, no mouth. Transparent background.',
}

/** The EDEKA family joke painted into her shop (the parent's ask, 2026-12-06: in the picture, not as a UI logo). An edit of the picked inner wall. */
export const MARKET_SIGN_PROMPT =
  'Keep this exact picture: the same shelves, jars, nets, forge, colors, light and composition. Add only one thing: a big shop sign hanging from two ropes in the upper part of the picture, centred, a little below the very top edge, in the style of a German supermarket sign: a deep blue board with the word "EDEKA" in big, bold, bright yellow capital letters, and at its left end a big yellow rounded square with a bold blue capital letter E in it. It is Oma Gischt’s homemade version: painted on weathered driftwood planks, the paint a little chipped, a few small shells and a starfish on its corners. The letters read exactly E, D, E, K, A. It is part of the painting, in the same gouache style and thick dark-teal outlines, not a flat graphic. No other text anywhere.'
