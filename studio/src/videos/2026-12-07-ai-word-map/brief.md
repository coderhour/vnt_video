# Builder brief: 2026-12-07-ai-word-map ("The Math Inside AI" ep 2, "Words on a Map")

Read `.claude/skills/math-ai/SKILL.md` (series rules), then follow `.claude/skills/math-explainer/SKILL.md` steps 4–7
(voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract: no maths
or meaning changes; reword only lines TTS mishears, and list each rewording (keep `captions` keys in sync with any
reworded line). The `last-answer` + `challenge` scenes are inserted by `.claude/skills/math-formula/scripts/challenges.py`
(ep 1's answer + this episode's challenge from `videos/<slug>/challenge.json` once merged): don't edit them by hand;
draw them with `lib/Challenge.tsx` as `2026-12-07-ai-pixels/Composition.tsx` does. After TTS, run
`python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-12-07-ai-word-map` once to refresh the meta.json chapter list.
Model episode for code, look and the `Thumb` pattern: `studio/src/videos/2026-12-07-ai-pixels/Composition.tsx`.

## Data (copy from `verify.py`, never retype from memory)
- **Map 1** (`MAP1`): across 0 = machine … 10 = animal; up 0 = tiny … 10 = huge. kitten (9, 1), cat (9, 2), dog (9, 4),
  elephant (9, 9), bike (1, 3), car (1, 6), truck (1, 9). Try-it point (1, 8) = "bus"; the swap slip (8, 1).
- **Map 2** (`MAP2`): across 0 = all cat … 10 = all dog; up 0 = baby … 10 = grown-up. cat (1, 7), dog (9, 7),
  puppy (9, 3), kitten (1, 3). Move puppy − dog = (0, −4); cat + (0, −4) = (1, 3).
- Axis ticks 0–10 on both maps, grid squares big (≥ 56 px per unit), so "one square" / "two squares" can be counted.
  Point labels: word + ordered pair, e.g. "cat (9, 2)", pair at ≥ 44 px. Ordered pairs always "(across, up)".

## Assets
- Photos (make first, prompts in `videos/2026-12-07-ai-word-map/packaging.md`): `studio/public/2026-12-07-ai-word-map/`
  `dog.jpg`, `puppy.jpg`, `cat.jpg` (adult tabby, made from ep 1's kitten as reference) via `tools/gen_image.py`, and
  `kitten.jpg` = a HARD LINK of `studio/public/2026-12-07-ai-pixels/cat.jpg` (`ln`, don't regenerate, don't copy).
- Map 1 words other than cat/dog/kitten are flat SVG icons in the Vantee palette (elephant, bike, car, truck, bus),
  simple and friendly; cat / dog / kitten on map 1 may use small round photo crops or icons: pick one style per map.
  Map 2 uses the 4 round photo dots (cat, dog, puppy, kitten). No brand UI anywhere (generic chat bubble only).
- `lib/AIView.tsx`: `AIPanel` (dark series panel with faint grid), `Glow`, `AI` colours, `AIThumbFrame`, `AIChip`.

## Look
- **Two worlds**: the word maps are the AI's view → dark `AIPanel`, glowing dots (green `AI.glow`, amber for the
  "?" / new word), faint grid, glowing axes. Teaching cards (spelling cards, pause cards, the arithmetic, math-used,
  challenge, summary text) on the light Vantee background. Crossfade between worlds.
- Every number said must be on screen at that moment (math-explainer rule); captions at the bottom (stage above y ≈ 860).
- **The one strong motion beat**: `try2-answer` L2–L3: the cat dot slides 4 squares down along the dashed copy of the
  dog→puppy arrow, lands on the empty (1, 3) spot, and the hidden kitten photo blooms in with a glow + chime ("our kitten").
  Second-strongest: `scale` L1–L3 (zoom-out from our 2-direction map to a dense starfield of word dots).
- Directions: across = right, up = up (math axes, y grows UP on the drawn plane; convert to screen y in code).
  A "move" is drawn as an arrow from the start dot to the end dot with its pair in a pill, e.g. "(0, −4)".

## Scene by scene (line numbers 0-based within the scene)
- **intro** (dark): frame 0 = thumbnail a's equation: the puppy, dog and cat round photos in a row with "−", "+" and an
  empty glowing dashed "?" dot, words under the photos. L0 the terms pop in on "Puppy", "minus dog", "plus cat" (on
  frame 0 at least the puppy photo and the "= ?" are visible; build fast). End of L0: the "?" pulses. L1: the photos
  shrink and fly onto a faint glowing coordinate grid (their map-2 spots: dog (9, 7), puppy (9, 3), cat (1, 7); the "?"
  dot parks at an unlabelled empty spot on the left, NOT at (1, 3) yet, no coordinates shown) by ≈ 0:08.
- **hello** (light): L0 name line. L1 two icons: word bubble "cat" → glowing dot on a mini map; then "puppy − dog + cat = ?"
  small with a pencil.
- **recall** (light): L0 small inset of ep 1's kitten → number grid (`kitten.jpg` + a few glowing numbers; no new
  pixel data needed: draw a 4×4 corner of numbers from `2026-12-07-ai-pixels/grids.json` `"8"` gray). L1 a generic chat
  bubble "I have a pet ___" (blank line blinking). L2 two chips drop into the blank in turn: "cat" (green ✓, fits) and
  "truck" (red ✗, the bubble shakes); then a small "only numbers: 0 1 2 3…" tag under the bubble.
- **spelling** (light): L0 title "Spelling?" L1 "cat" and "car" in big letter tiles (≥ 120 px), the "t" / "r" tile
  highlighted: label "1 letter different"; beside each, its picture (cat photo / car icon): "totally different". L2
  "cat" vs "kitten" tiles (3 vs 6 tiles), pictures: cat photo and kitten photo side by side: label "nearly the same".
  L3 both pairs side by side with a red ✗ over "spelling", then a chip "numbers for MEANING".
- **map1** (dark): L0 an empty plane 0–10 on both axes. L1 the across axis lights up with end labels "machine 0" (left)
  and "animal 10" (right). L2 the up axis: "tiny 0" (bottom), "huge 10" (top). L3 a cat dot travels in: first 9 squares
  right along the axis (a counter 1…9 under it), then 2 up; label "cat (9, 2)". L4 the path arrows stay visible
  ("9 across" then "2 up"), chip "(across, up)". L5 kitten (9, 1) then dog (9, 4) pop in as said. L6 elephant (9, 9).
  L7 bike (1, 3), car (1, 6), truck (1, 9) pop in as said. Keep every label readable (cat and kitten are 1 square apart:
  put their labels to the LEFT of the dots, with the pairs).
- **map1-look** (dark): L0 ring cat and car, a long dashed line between them with "1 letter apart" over it.
  L1 ring cat + kitten together: "next door". L2 caption-card on top: "close in meaning → close on the map".
  L3 a soft green blob shades the pet corner (kitten, cat, dog) with the chat bubble "I have a pet ___" pinned to it;
  elephant stays outside the blob (too big). L4 truck rings red, a long arrow from the pet corner to truck.
- **try1** (pause, light card over the dimmed map 1): the plane with all 7 words + an amber "?" dot at (1, 8) with the
  label "(1, 8)". Question "Nearest word? Animal or machine?" `<Countdown seconds={5}>`. Don't ring any word yet.
- **try1-answer** (dark): L0 the amber dot's path: "1 across", "8 up" arrows. L1 count squares in the column: a "1"
  bracket to truck (1, 9), a "2" bracket to car (1, 6); truck rings green "nearest". L2 the "?" turns into a bus icon
  + label "bus (1, 8)", the machine side tints. L3 a ghost dot at (8, 1) appears next to kitten with label "(8, 1)" and a
  red "swapped!" tag, then fades. L4 a light card: "cat → (9, 2)" with the word "embedding" (the one new word, ≥ 64 px).
- **map2** (dark): L0 map 1 slides away; an empty new plane. L1 across axis: "all cat 0" … "all dog 10". L2 up axis:
  "baby 0" … "grown-up 10". L3 dog photo dot at (9, 7), then puppy at (9, 3), labels with pairs. L4 cat at (1, 7).
  The (1, 3) spot stays EMPTY (no dot, no label) until try2-answer.
- **move** (dark map + light arithmetic panel on the right): L0 a green arrow from dog to puppy, label "puppy − dog".
  L1 the arithmetic appears term by term: "(9, 3) − (9, 7)", then "9 − 9 = 0", "3 − 7 = −4" (a mini number line from 3
  down to −4 is NOT needed: just the equation; keep it light). L2 the arrow gets its pill "(0, −4)" and the words
  "0 across, 4 down"; a small "grown-up → baby" tag.
- **try2** (pause): the map with dog, puppy, cat + the green arrow; a dashed copy of the arrow hovering beside cat;
  question "puppy − dog + cat = ?" and "start at cat (1, 7), same move", countdown 5. The (1, 3) spot still empty.
- **try2-answer**: L0 the dashed arrow snaps to start at cat; pill "(0, −4)". L1 "(1, 7) + (0, −4)" then "1 + 0 = 1",
  "7 − 4 = 3". L2 the strong beat: the cat dot's ghost slides down 4 squares to (1, 3), label "(1, 3)", and on
  "who lives there?" a "?" glows there. L3 the kitten photo blooms in at (1, 3) with a chime at the END of "A kitten!";
  a small "episode 1" tag on it. L4 the equation row with photos: puppy − dog + cat = kitten (all four photos).
  L5 both green arrows (dog → puppy, cat → kitten) pulse together: parallel, same length; label "same move".
- **scale** (dark): L0 our map shrinks to a corner. L1 a starfield of many word dots zooms in around it (dots only, a
  few tiny unlabelled clusters; no fake real data). Credit line small: "word2vec (Mikolov et al., 2013)". L2 three word
  dots light up in the field: "king", "man", "woman" (queen's dot is there, unlabelled), with the arithmetic "king − man + woman" as a light chip.
  L3 a dashed arrow (man → woman copied from king) ends near a dot that lights up "queen" (amber glow), the word "closest"
  beside it (the end point lands NEAR queen, not exactly on it). L4 the two axes multiply into a fan of many lines
  through one point, label "hundreds of directions" (no number). L5 a stack of text pages streams into the map
  (plain page icons, no logos). L6 our two axis labels shine ("animal?", "how big?") next to the fan's lines labelled "?".
- **limit** (light or dark): L0 chip "only words it has seen". L1 a word card "flurbo" floats over the map, finds no spot
  (a dashed empty circle with "?" follows it, nothing lights), the card grays out: "no spot yet".
- **math-used** (light): chips appear one per phrase: L1 "Coordinate plane", "Ordered pairs (across, up)"; L2
  "Moves: subtract & add", "Negative numbers −4"; card footer "Grade 5–6 math" + the Vantee.ai logo (`BrandMark`).
  L3 chips gather into one row.
- **challenge** / **last-answer**: rendered from their `data` as in the formula videos.
- **summary**: map 2 with all four photo dots and both arrows (a clean screenshot frame), text "Each word gets a spot:
  close meanings sit close." L1: `SignOff` text "See you next time!" with a small "Next: how close is close?" chip
  (a ruler line between two dots as its icon).

## Thumb (`Thumb` in `Composition.tsx`, prop `v`, default `a`)
Exactly as `videos/2026-12-07-ai-word-map/packaging.md` § Thumbnail variants. Never show the kitten on any thumbnail.
Render: `VNT_ONLY=2026-12-07-ai-word-map npx remotion still src/index.ts 2026-12-07-ai-word-map-thumb ../videos/2026-12-07-ai-word-map/thumb-<v>.jpg --props='{"v":"<v>"}' --image-format=jpeg < /dev/null`
(from `studio/`), then the feed test and blind check (SKILL.md § Packaging steps 4–5).

## Short (later, its own step)
Guess-first shape: hook "Puppy − dog + cat = ?" (the thumbnail equation) → guess (3 options: "kitten", "a cat-dog",
"zero") → aha (the dog→puppy arrow copied onto cat, sliding down) → reveal (our kitten) → end. Title idea "Puppy − Dog +
Cat = ? #Shorts" (no answer in the title).

## Truth notes (keep when rewording)
- The 2013 fact: Mikolov et al. 2013, "Efficient Estimation of Word Representations in Vector Space" (arXiv:1301.3781),
  §1.1: vector("King") − vector("Man") + vector("Woman") "results in a vector that is closest to the vector
  representation of the word Queen". That sentence cites earlier work [20], so the narration says "their paper describes
  a famous example", not "word2vec discovered". Their search leaves out the input words (§4, intro), so "lands closest to
  queen", never "equals queen" or "lands exactly on queen" (and the scene shows it landing NEAR queen).
- "Hundreds of directions": the paper's experiments use 300-, 640- and 1000-dimensional word vectors (Tables 2–6).
- "Learns from huge amounts of text": trained on a Google News corpus of about 6B tokens (§4.2). Say no number.
- Honest limit: their vocabulary was restricted to the 1 million most frequent words (§4.2), so an unseen word has no
  vector: "maps like this one".
- "AI" verbs: "handles", "learns", "does math with". Never "understands" / "knows" / "thinks" in narration or on screen.

## Checks before the full render
`node studio/stills.mjs 2026-12-07-ai-word-map --out <scratchpad>/2026-12-07-ai-word-map --lines --sheets < /dev/null` and
look at every sheet: every said number on screen, labels of close dots not overlapping, nothing over the captions, the
kitten / (1, 3) / bus / queen never shown early, dark map / light card worlds consistent. Then
`.claude/skills/math-explainer/scripts/render.sh 2026-12-07-ai-word-map <poster_seconds>` (poster comes from `Thumb`).
