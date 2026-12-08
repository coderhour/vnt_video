# Builder brief: 2026-12-08-ai-20-questions ("The Math Inside AI" ep 11, "20 Questions to a Million")

Read `.claude/skills/math-ai/SKILL.md` (series rules, § Lessons so far), then follow `.claude/skills/math-explainer/SKILL.md`
steps 4–7 (voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract:
no maths or meaning changes; reword only lines TTS mishears, and list each rewording. The `last-answer` + `challenge`
scenes are written by `.claude/skills/math-formula/scripts/challenges.py` (after the orchestrator merges
`videos/<slug>/challenge.json`): don't edit them by hand; draw them as `2026-12-07-ai-pixels` / the formula videos do
(`lib/Challenge.tsx`). After TTS, run `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-12-08-ai-20-questions`
once to refresh the meta.json chapter list. Model for code and look: `studio/src/videos/2026-12-07-ai-pixels/Composition.tsx`
and `2026-12-08-ai-edges/Composition.tsx` (`AIPanel` / `NumberGrid` / `Glow` / `AIThumbFrame` / `AI` colours from `lib/AIView.tsx`).

## Data and assets (never type a number that isn't here or in `verify.py`)
- Run `python3 studio/src/videos/2026-12-08-ai-20-questions/verify.py`: it prints every table below.
- **Photos** (make first): the 8 animals, exact `gen_image` prompts in `videos/2026-12-08-ai-20-questions/packaging.md`
  § Photos, into `studio/public/2026-12-08-ai-20-questions/`: `penguin.jpg` first (the style reference for the rest), then
  `duck.jpg`, `eagle.jpg`, `ostrich.jpg`, `bat.jpg`, `frog.jpg`, `shark.jpg`; `dog.jpg` is copied from ep 2. Look at each:
  one animal, dark background, feet visible for the birds, legs visible on the frog, the shark's mouth closed, no text.
  Regenerate any that fail. Ep 1's kitten for the `bits` scene: `cp studio/public/2026-12-07-ai-pixels/cat.jpg
  studio/public/2026-12-08-ai-20-questions/cat.jpg` and read the 12×12 gray grid from
  `studio/src/videos/2026-12-07-ai-pixels/grids.json` (`["12"].gray`; import it, don't copy numbers by hand).
- **Game 1–16** (secret 11), questions "more than m?": `(8, yes, 16 left) → (12, no, 8) → (10, yes, 4) → (11, no, 2) → 11`.
  Ranges after each answer: 9–16, 9–12, 11–12, 11. Sizes 16, 8, 4, 2, 1.
- **Doubling**: questions q → 2^q answer patterns: 1→2, 2→4, 3→8, 4→16, 5→32, 6→64, 7→128, 8→256, 9→512, 10→1,024;
  20 → 1,048,576; 30 → 1,073,741,824.
- **Halving a million** (worst case, the bigger half, rounded up), 20 answers:
  `1,000,000 · 500,000 · 250,000 · 125,000 · 62,500 · 31,250 · 15,625 · 7,813 · 3,907 · 1,954 · 977 · 489 · 245 · 123 · 62 · 31 · 16 · 8 · 4 · 2 · 1`.
- **Animal tree** (yes = LEFT branch, no = RIGHT, everywhere):
  ```
                         Feathers?
             yes /                        \ no
          Can it fly?                     Fur?
         yes/      \no               yes/        \no
   Webbed feet?  Webbed feet?     Can it fly?     Legs?
    y/    \n      y/     \n        y/    \n       y/   \n
   duck  eagle  penguin ostrich    bat   dog     frog  shark
  ```
  Leaves left → right: duck, eagle, penguin, ostrich, bat, dog, frog, shark. Each has its own 3 answers (verify.py
  prints them). Try it 2: no, no, yes → frog.
- **Table** (`learn`): rows = the 8 animals (photo tile + name), columns Feathers? / Fur? / Can it fly? with ✓ / ✗:
  feathers ✓ eagle, duck, penguin, ostrich; fur ✓ dog, bat; fly ✓ eagle, duck, bat. All other cells ✗.
  First-question splits (yes : no): "Is it a penguin?" 1 : 7, Fur? 2 : 6, Can it fly? 3 : 5, Feathers? 4 : 4.
  On the no-feathers branch (dog, bat, frog, shark): Fur? 2 : 2, Can it fly? 1 : 3.
- **Limit**: training set eagle, duck (bird) / dog, frog (not bird); facts known: Can it fly?, Fur?. Fly sorts all 4;
  fur doesn't (frog: no fur, not a bird). Then bat → "bird" ✗, penguin → "not a bird" ✗.
- **Bits**: 196 (ep 1's brightest fur cell, the max of `grids["12"].gray`) by "is it m or more?" on 0–255:
  `≥128 yes · ≥192 yes · ≥224 no · ≥208 no · ≥200 no · ≥196 yes · ≥198 no · ≥197 no` → `1 1 0 0 0 1 0 0` = 128 + 64 + 4 = 196.

## Look
- **Two worlds** (series rule): the AI's view on the dark `AIPanel`, glowing: the intro tree, the `million` tree and
  counters, the animal decision tree, the `learn` table, the `limit` mini tree, and the pixel / bits in `bits`. Light
  Vantee background for the teaching cards: the 1–16 game (`game`), the doubling card (`doubling`), pause cards,
  try-it answers, math-used, challenge, summary text. Crossfade between worlds.
- **Number strip** (`game`): 16 rounded tiles 1…16 in one row (or 2 rows of 8 if they'd be < 90 px), numbers ≥ 52 px.
  Ruled-out tiles drop to 25 % gray with a quick slide-down; the remaining ones stay bright. The question shows as a
  speech bubble above ("More than 8?"), the answer as a "YES" / "NO" chip (a no is not an error, so
  never red: green for YES, purple `#7b61ff` for NO, in the whole episode). A size counter "16 left" ticks down.
- **Question tree** (`doubling`, `intro`, `million`, thumbnail): build ONE component `QTree({levels, highlightPath,
  progress})`: nodes are glowing dots, edges blue lines, each level doubles; the yes edge goes up/left, no down/right.
  Level labels "1 question → 2", "2 → 4"… under it. Past ~7 levels the edges get too dense: draw the rest as a glowing
  band of tiny dots that widens (don't draw a million nodes: a canvas/SVG gradient band with noise is fine).
- **Animal tree**: photo tiles ≈ 150 px at the leaves, round, with name labels ≥ 34 px; question nodes as glowing
  pill labels ("Feathers?") ≥ 38 px; the branch being talked about lit, everything else at ~30 % (lesson: dim what
  isn't talked about). Answer tags "yes" (green) / "no" (purple) on each edge.
- Exponents on screen as real superscripts (`2⁴`, `2¹⁰`, `2²⁰`) with KaTeX (`Tex`), ≥ 56 px.
- **The one strong motion beat**: `million` L0–L2: the tree grows level by level with a camera zoom-out, the leaf
  counter racing 2, 4, 8 … 1,024 … 1,048,576 (eased, the last digits landing on the word "seventy-six"), the band
  bursting bright at 20. Then L3–L5 run it backwards (calmer): a big counter halving 20 times, with "answer 1/20" … "20/20".

## Scene by scene (line numbers 0-based within the scene)
- **intro** (dark): frame 0 = thumb a's picture without the hook text: the white "?" speech-bubble root on the left,
  a counter chip "1 … 1,000,000" above it. L0: a glowing "secret" card with "?" pulses (keep it secret). L1 at "Twenty
  yes-or-no questions": the `QTree` grows left → right, a level counter "questions: 1 … 20" ticking, ending in the band
  labelled "1,048,576" (amber, big). Done by ≈ 0:08 (thumbnail delivered). L2: the 8-leaf animal tree fades in small
  in the lower right as silhouettes (photos at 40 %, no labels) with a small "AI" chip: a hint of what's coming.
- **hello**: name line, then L1 three small icons appear in order with the phrases: a halving strip ("trick"), a "?"
  counter ("count the questions"), a tiny tree ("tree of questions").
- **recall** (light): L0 a small recap card of ep 10: dots one line can't split → two lines with a stripe (draw it
  simply: 2 blue + 2 red dots, one ✗ line, two ✓ lines). L1 the card slides away, a single question bubble "yes / no?" appears.
- **game** (light, number strip): L0 strip 1–16, a hidden secret card "?". L1 bubble "Is it 7?" over tile 7. L2 only
  tile 7 grays out; counter "15 left" (red-free, just gray). Reset (7 comes back) as L3 starts: bubble "More than 8?",
  tiles 1–8 framed in one bracket, 9–16 in another, "8 | 8". L4 at "Half of them gone": tiles 1–8 gray out together
  (the YES chip shows), counter "8 left". L5 "9 – 16" label; bubble "More than 12?", NO chip, 13–16 gray out, "4 left".
  L6 "9, 10, 11, 12" bright; bubble "More than 10?", YES, 9–10 gray, "2 left". L7 bubble "More than 11?", NO, 12 grays,
  at "It's eleven!" tile 11 flips to green with a chime and the secret card reveals "11". L8 a halving row
  "16 → 8 → 4 → 2 → 1" with "4 questions" under it.
- **doubling** (light card, the tree on a small dark inset is fine): L0 title "How many can q questions handle?". L1
  one question → 2 leaves "yes / no", label "2". L2 each leaf splits: 4 leaves, label "4 answer patterns" (show the
  patterns as tiny tags: YY, YN, NY, NN). L3 8, then 16 leaves (label each level). L4 "2 × 2 × 2 × 2 = 16" (the four 2s
  pop in one by one). L5 "2⁴ = 16", the small 4 circled with an arrow to "four 2s". L6 two arrows: "each answer: ÷ 2"
  (halving) and "each question: × 2" (doubling).
- **try1** (pause, light): "Secret: 1 to 1,000. How few questions always find it?" + the hint "keep doubling" chip,
  `<Countdown seconds={5}>`. Show no powers of 2 above 16 yet (the kid does it).
- **try1-answer** (light): a doubling column builds: L0 "1 → 2, 2 → 4, 3 → 8, 4 → 16, 5 → 32, 6 → 64, 7 → 128" (rows
  "questions → patterns"), L1 "8 → 256", "9 → 512". L2 "512 < 1,000" with a red ✗ on 9 (here red is right: too few).
  L3 "10 → 1,024 ≥ 1,000" green ✓, big "10 questions".
- **million** (dark, strongest motion, see Look): L0 the column continues as a tree: "10 → 1,024 ≈ 1,000". L1 the
  zoom-out to "20 → 1,048,576" (`2²⁰`). L2 "1,048,576 > 1,000,000" + "20 good questions". L3 cut to a big counter
  "1,000,000", "answer 0/20". L4 the counter halves on each said number: 500,000 → 250,000 → 125,000 (one tick per
  phrase). L5 fast ticks through the rest of the halving list (verify.py's sequence) to "1", "answer 20/20", the last
  number glows "yours!". L6 a chip "30 questions → 2³⁰ = 1,073,741,824 > 1 billion".
- **animals** (dark): L0 the 8 photo tiles in a row (order: duck, eagle, penguin, ostrich, bat, dog, frog, shark).
  L1 "8 = 2³" chip. L2 "3 questions, if each splits in half". L3 root "Feathers?" appears, the tiles fly down to two
  groups: 4 birds left (yes), 4 others right (no). L4 left: "Can it fly?" → duck, eagle | penguin, ostrich. L5 both bird
  pairs: "Webbed feet?" → duck | eagle, penguin | ostrich (a small foot icon or the photos' feet ringed). L6 right:
  "Fur?" → bat, dog | frog, shark. L7 "Can it fly?" → bat | dog; "Legs?" → frog | shark. L8 the full tree lit; each
  leaf's path glows once in a quick sweep (8 short flashes). L9 label "decision tree" appears over the whole tree (the
  new word, big, `Glow`).
- **try2** (pause): the full tree (dimmed), the three answers "no · no · yes" big, countdown 5. Don't light any path.
- **try2-answer**: L0 light the path step by step: Feathers? → no (right), Fur? → no (right), "frog | shark" ringed.
  L1 Legs? → yes, the frog tile lights up green, chime at "It's the frog!".
- **learn** (dark): L0 the tree dims; a "who picks the questions?" label. L1 the table builds (8 rows × 3 columns,
  ✓/✗, from the data). L2–L3 four candidate question chips each with a split bar: "Is it a penguin? 1 : 7",
  "Fur? 2 : 6", "Can it fly? 3 : 5" (each on its phrase; the bar shows the two group sizes). L4 "Feathers? 4 : 4"
  bar glows, crown/✓, it moves to the root of a fresh tree. L5 on the right branch: "Fur? 2 : 2" ✓ vs "Can it fly? 1 : 3".
  L6 a small caption chip: "real trees: a 'how mixed?' score" (no formula).
- **limit** (dark): L0 a mini table of 4 rows (eagle, duck, dog, frog), label "bird?" ✓ ✓ ✗ ✗. L1–L2 two fact columns
  "Can it fly?" and "Fur?". L3 the fly column matches the bird column exactly: a green bracket, "rule: flies → bird".
  L4 the bat tile slides in: stamp "BIRD?" then ✗ (red, here it's an error); then the penguin: "NOT A BIRD?" ✗.
  L5 caption "fits its examples ≠ the real pattern". Calm, not scary.
- **bits** (dark): L0 a small computer-chip outline with glowing 0/1 dots (generic, no brand). L1 ep 1's kitten
  (`cat.jpg`) beside a gray bar "0 … 255". L2 "256 = 2⁸ → 8 questions". L3 the 12×12 gray `NumberGrid` (numbers only in
  the ringed cell, other cells dim), ring the 196 cell (the max); a range bar 0–255 starts halving: "≥ 128? yes" (the
  bar's lower half dims). L4 "≥ 192? yes", then the six threshold chips (≥224, ≥208, ≥200, ≥196, ≥198, ≥197) each with
  no/no/no/yes/no/no, quick, the bar narrowing to 196. L5 each yes/no chip turns into 1 / 0: a row of 8 glowing bit
  cells `1 1 0 0 0 1 0 0`. L6 "11000100 = 196" (optionally "128 + 64 + 4" small under it). L7 label "bit" on one cell,
  then "1 pixel = 8 bits".
- **math-used** (light): chips one per phrase: "Halving 16 → 8 → 4 → 2 → 1", "Doubling 2, 4, 8, 16…",
  "Powers of 2: 2¹⁰ = 1,024"; footer "Grade 5–7 math" + `BrandMark`. L3 chips gather into one row.
- **last-answer** / **challenge**: rendered from their `data` (challenges.py).
- **summary** (dark → SignOff): thumb a's picture (the tree to "1,048,576"), text "Each good question cuts the choices
  in half." L1: `SignOff` text "Keep asking good questions!" with a small chip "Next: when AI gets it wrong".

## Thumbnails (`Thumb` with `v`, default `"a"`)
As `videos/2026-12-08-ai-20-questions/packaging.md` § Thumbnail variants: a = the `QTree` from "?" to "1,048,576",
hook "20 Questions / = 1,000,000?" (green `Glow` on 1,000,000?); b = `penguin.jpg` big + a faint dot fan with one green
path into the penguin, same hook; c = a's visual, hook "Just Keep / HALVING". Never the challenge's answer (9 / 512).
Render all three, then the feed test and the blind check (SKILL.md § Packaging steps 3–5).

## Short (after the episode)
Guess-first: hook "Pick any number up to a million. How many yes-or-no questions to find it?" → guess (20 · 1,000 ·
500,000) → aha (the halving counter 1,000,000 → 1 in 20 ticks, the strongest motion) → reveal "20" → end ("The full
episode shows you how to do it yourself." + `CtaPill`). Same numbers as `verify.py`.

## Checks before the full render
`node studio/stills.mjs 2026-12-08-ai-20-questions --out <scratchpad>/2026-12-08-ai-20-questions --lines --sheets < /dev/null` and look at every
sheet: every said number on screen, nothing over the captions (stage above y ≈ 860), no overlapping labels in the
animal tree, yes = left everywhere, the answers (10, frog, 196's bits) never shown before their answer line, the dark /
light worlds consistent. Then `.claude/skills/math-explainer/scripts/render.sh 2026-12-08-ai-20-questions <poster_seconds>`.

## zh twin (`2026-12-08-ai-20-questions-zh`)
`narration.json` is written (same scene ids and line counts). On screen: 是 / 不是 for the number game and bits,
有 / 没有 tags on the animal tree edges (the zh try-it says "没有、没有、有"); question pills 有羽毛吗？/ 会飞吗？/ 脚有蹼吗？/
有皮毛吗？/ 有腿吗？; animal names 鸭子 鹰 企鹅 鸵鸟 蝙蝠 狗 青蛙 鲨鱼; "决策树", "比特", "2的4次方" next to `2⁴`.
Series label `AI里的数学`; thumb hooks "20个问题 = 100万？" (a, b), "一直减半" (c).
