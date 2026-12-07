# Assets

Source and license of every bundled asset (see CLAUDE.md › Possible commercialization).

## Images (`public/img/`, `public/icons/`)

| What | Source | License |
|---|---|---|
| Word pictures, dragons (stages × moods), eggs, lands, world map, app icon | Generated 2026-11-04 with OpenAI GPT Image (`gpt-image-1-mini` for words, `gpt-image-1.5` for the rest) by `scripts/gen-images.ts`; prompts in `src/content/picture-prompts.ts` and DESIGN.md › Image style prompt. Model, prompt hash and date per file in `src/content/image-sources.json`. | OpenAI Terms of Use: the output belongs to us, commercial use allowed. Re-check the terms before a commercial release. |
| Flying dragons (`public/img/fly/`, 12) and flight scenery (`public/img/flight/`, 8 pieces) | Generated 2026-11-16 the same way (`gpt-image-1.5`, groups `fly` and `flight`); flying poses are made from each dragon's reference picture | As above |
| Wing-beat sprite sheets (`public/img/flap/`, 12) | Cut by `scripts/gen-flap.ts` from 3 s clips generated 2026-11-16 with Google Gemini Omni Flash (`gemini-omni-1.2-flash`, Gemini API, paid tier) from our own flying-dragon pictures; prompt in that script | Gemini API terms. **Usage rights for generated video not confirmed** (the docs read on 2026-11-16 do not state them); outputs carry a SynthID watermark. Check the terms before a commercial release; the still flying pictures are the fallback. |
| Take-off clips (`public/video/dive-*.mp4`) | Generated 2026-11-16 with Gemini Omni Flash from our own grotto wall picture as the first frame (`npm run flap -- dive`; prompt in `scripts/gen-flap.ts`) | As the wing-beat sheets: **usage rights not confirmed**, SynthID watermark. The game works without them. |
| Arena word pictures (`public/img/word/`, 48 more: auge … drachen) | Generated 2026-11-29 the same way (`gpt-image-1-mini`, prompts in `ARENA_PICTURES`, `src/content/picture-prompts.ts`) | As above (OpenAI Terms of Use, first row) |
| Arena monster (`public/img/boss/krake.webp`) | Generated 2026-11-29 with OpenAI GPT Image (`gpt-image-1.5`) from our own prompt (`BOSS_PROMPTS` in `src/content/picture-prompts.ts`, `npm run images -- gen boss`) | As above (OpenAI Terms of Use, first row) |
| Future OpenAI pictures (from 2026-12-02) | `gpt-image-1.5` and `gpt-image-1-mini` were retired (the API answers "model does not exist"), so `scripts/gen-images.ts` now uses `gpt-image-2.6-flare` for every OpenAI job. Pictures made before stay as they are. | OpenAI Terms of Use, as in the first row. Re-check the terms for the new model before a commercial release. |
| Word pictures for Fangzahn's list (`public/img/word/`, 8 more: reise, sommer, essen, chaos, singen, winken, klasse, mutter) | Generated 2026-12-02 with OpenAI GPT Image (`gpt-image-2.6-flare`, prompts in `ARENA_PICTURES`, `src/content/picture-prompts.ts`) | OpenAI Terms of Use, as in the first row |
| Drachenmarkt art (Part 22): armor steps (`public/img/armor/`, Perle so far; more as dragons grow) and hoard-chamber things (`public/img/lair/`, 9 incl. the Christmas tree) | Generated 2026-12-06 with OpenAI GPT Image (`gpt-image-2.6-flare`, medium; armor as edits of each dragon's own reference). Prompts: `ARMOR_STEP_PROMPTS`, `LAIR_PROMPTS` in `src/content/picture-prompts.ts`; model and prompt per file in `image-sources.json` | OpenAI Terms of Use, as in the first row |
| Oma Gischt and her market (Part 22): stills `public/img/oma/`, inner wall `public/img/market/` (with the painted EDEKA sign: `portrait-sign`, `landscape-sign`, edits of the plain wall), entrance `public/img/cave/market.webp`; her 9 moves `public/img/arena/oma-*.webp` (idle, laugh, give, not yet, forge, sneeze, juggle, jig, fish) | Stills generated 2026-12-06 with OpenAI GPT Image (`gpt-image-2.6-flare`; `OMA_PROMPT`, `OMA_POSES`, `MARKET_BACKDROP_PROMPT`, `MARKET_CAVE` in `picture-prompts.ts`). Moves: Gemini Omni Flash clips from her stills, cut into sheets by `scripts/gen-flap.ts` | Stills: OpenAI Terms of Use. Clips: Gemini API terms, commercial use not confirmed (as the Arena clips) |
| Fangzahn (`public/img/boss/fangzahn.webp`) | Generated 2026-12-02 with Google Gemini 3 Pro Image (`gemini-3-pro-image`, Gemini API, paid tier) from our own prompt (`BOSS_PROMPTS`), the Tintenkrake still given as a style reference; magenta background keyed out (`scripts/gen-images.ts`). The OpenAI key had lost its image models that day. | Gemini API Additional Terms: Google claims no ownership of generated content. **Check commercial-use terms before a release**; SynthID watermark. |
| Arena II sprite sheets (`public/img/arena/`, 7 more: Fangzahn's idle, hit, flee, laugh, hurt; the Tintenkrake's laugh and hurt) | Cut the same way from clips generated 2026-12-02 (`npm run flap -- arena gen`) | As the other Arena sheets: **usage rights not confirmed**. |
| Arena sprite sheets (`public/img/arena/`, 18: the monster's idle, hit and flee, every dragon's attack) | Cut by `scripts/gen-flap.ts › arena` from 3 s clips generated 2026-11-29 with Gemini Omni Flash from our own monster and flying-dragon pictures; prompts in that script | As the wing-beat sheets: **usage rights not confirmed**, SynthID watermark. Check before a commercial release; the stills are the fallback. |
| Egg shell halves (`public/img/shell/`) | Cut from the generated eggs by `scripts/gen-images.ts` | As above |
| UI, gems, coins, icons (inline SVG in `src/ui/art.tsx`) | Drawn for this project | Own work |

Free libraries checked 2026-11-04 (Kenney, OpenGameArt, itch.io, OpenMoji, Twemoji, Fluent, Noto, game-icons.net): none fit the style, so none are used. Verdict in plan/v1-07-images.md.

## Sound effects (`public/sfx/`)

| File | Source | License |
|---|---|---|
| right, gem, hint, round, wobble, hatch, land, grotto (`.mp3`); wake, roar (2026-11-05) | Generated 2026-11-04 with ElevenLabs sound effects (`eleven_text_to_sound_v3`) by `scripts/gen-sfx.ts`; prompts in that file | ElevenLabs paid plan: commercial use of generated audio allowed. Re-check the terms before a commercial release. |
| wings (`.mp3`) | Generated 2026-11-16 the same way (dragon take-off for the flight) | As above |
| blast, flee, rise (`.mp3`) | Generated 2026-11-29 the same way (the Arena: the dragon's hit, the monster fleeing, the monster rising) | As above |
| laugh1–3, boom, mega, clang (`.mp3`) | Generated 2026-12-02 the same way (Part 19: the monster's gloating laugh on a miss, the stage blow-up, the finale, the shield) | As above |
| lose (`.mp3`) | Generated 2026-12-06 the same way (Part 21: crystals tumbling away on a wrong tap in a quiz) | As above |
| music (`.mp3`) | Generated 2026-11-05 with ElevenLabs Music (`music_v1`, instrumental) by `scripts/gen-music.ts`; prompt and loop points in that file | ElevenLabs paid plan: commercial use of generated music allowed. Re-check the terms before a commercial release. |

## Voice clips (`public/audio/`)

Generated at build time by `scripts/gen-audio.ts`; provider and terms in PRODUCT.md › Audio.

## Fonts

Andika (SIL), OFL 1.1, self-hosted in `public/fonts/`.
