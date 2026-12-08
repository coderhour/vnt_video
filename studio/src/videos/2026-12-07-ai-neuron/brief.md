# Builder brief: 2026-12-07-ai-neuron ("The Math Inside AI" ep 4, "The Tiny Decider")

Read `.claude/skills/math-ai/SKILL.md` (series rules), then follow `.claude/skills/math-explainer/SKILL.md` steps 4–7
(voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract: no maths
or meaning changes; reword only lines TTS mishears, and list each rewording. The `last-answer` + `challenge` scenes are
written by `.claude/skills/math-formula/scripts/challenges.py` (after the orchestrator merges `videos/<slug>/challenge.json`):
don't edit them by hand; draw them as `2026-12-07-ai-pixels` / the formula videos do (`lib/Challenge.tsx`).
After TTS, run `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-12-07-ai-neuron` once to refresh the
meta.json chapter list. Model episode for code and look: `studio/src/videos/2026-12-07-ai-pixels/Composition.tsx`.

## Data (copy from `verify.py`; never invent a number)
- Weights `W`: sunny 3, homework 4, friend 2 (per friend), rain −5. Line to beat `LINE` = 6 ("six or more → go").
- Days (facts sunny / homework / friends / rain → products → score → decision):
  - `DAY1` (intro + day1, = the thumbnail): 1 / 1 / 2 / 0 → 3, 4, 4 → **11** → GO.
  - `DAY2`: 1 / 0 / 0 / 0 → 3, 0, 0 → **3** → STAY.
  - `TRY1`: 0 / 1 / 2 / 0 → 0, 4, 4 → **8** → GO.
  - `TRY2`: 0 / 1 / 3 / 1 → 0, 4, 6, −5 → 10 then **5** → STAY.
  - `WRONG` (learn): 1 / 0 / 2 / 0 → 3, 0, 4 → 7 → GO (wrong; right answer STAY). After the nudge (friend 2 → 1,
    `W2`): 3, 0, 2 → **5** → STAY. Other days after the nudge: DAY1 9 go, DAY2 3 stay, TRY1 6 go, TRY2 2 stay (same decisions).
- `line` scene: of the 16 three-fact days, line 2 → 15 go, line 12 → 1 go (only sunny + homework + 3 friends = 13).
- Smiley `SMILEY` (ep 1's 8×8, 64 pixels). GPT-3: 175,000,000,000; one per second ≈ 5,545 years ("over 5,000 years").

## Look
- **Two worlds** (series rule): the decider itself (cards, wires, score) is the AI view on the dark `AIPanel`, glowing
  (`lib/AIView.tsx`: `AIPanel`, `Glow`, `AI` colours); teaching text cards (pause cards, math-used, challenge) on the
  light Vantee background. The park photos are the familiar world.
- **The decider widget** (build it once as a component, reuse in every scene): on the dark panel, a column of fact cards
  on the left (one row per fact: flat SVG icon (sun / homework book with a check / friend figure / rain cloud), the fact
  name, the fact value in a white box, `×`, the weight in a coloured pill: positive weights green, the rain weight RED,
  `=`, the product), wires from each row into one glowing circle (the decider) on the right showing the score, then an
  arrow to a GO / STAY switch (GO green, STAY amber) and a small line chip `≥ 6 → GO`. Numbers ≥ 56 px, score ≥ 120 px.
  Rows that aren't used yet are absent (rain row only from `rain` on).
- Every number said is on screen at that moment; captions at the bottom (keep the stage above y ≈ 860).
- One strong motion beat: `scale` (zoom out from our one decider to a huge glowing field of them). Secondary: the intro.
- Flat SVG icons in the Vantee palette, friendly; no robot heads, no brains, no logos.

## Stills to make first (`tools/gen_image.py`, prompts in `videos/2026-12-07-ai-neuron/packaging.md`)
`studio/public/2026-12-07-ai-neuron/park.jpg` (sunny, swing, path, no people), `park-rain.jpg` (same park, rain, with
`park.jpg` as reference), `park-thumb.jpg` (a crop of park.jpg). Look at every take: no people, text, signs, brands.

## Scene by scene (line numbers 0-based within the scene)
- **intro** (photo → dark): frame 0 = `park.jpg` full frame, slow push-in. L0: three icons lift out of the photo (sun
  from the sky, a homework book with a check, two friend figures from the path) and float right. L1 "tiny decider":
  the right half becomes the dark panel; the icons land as the widget's three rows `1 × 3`, `1 × 4`, `2 × 2` (thumbnail
  a's layout, the photo stays on the left). L2 "eleven… go": products 3, 4, 4 appear and slide into the circle → `11`,
  the GO switch lights green with a chime. Done by ≈ 0:12 (thumbnail a in motion).
- **hello**: name line; L1 a small icon row "facts → × weights → + → GO / STAY" with a pencil icon.
- **recall** (light): L0 three small chips from eps 1–3: a pixel grid ("pictures"), word dots on a map ("words"),
  song points ("songs"), each with an arrow to "numbers". L1 "what does an AI DO": a "?" then a tiny glowing circle
  (the decider, empty) zooms in and becomes the next scene's panel.
- **facts** (dark panel, the widget empty): L0 a "Facts" header. L1 sunny row: value box shows `1 = yes`, `0 = no`
  toggling; then homework row, same. L2 friends row with value `0, 1, 2, 3` cycling (friend figures 0–3).
- **weights**: L0 a "Weight = how much it counts" header, empty weight pills appear. L1 pills fill: sunny `3`, homework
  `4`; the homework pill grows a little and glows ("biggest"). L2 friend pill `2` with "each" under it.
- **rule**: L0 the `×` and `=` columns and the wires light up, a `+` on each wire into the circle; label "score". L1 the
  line chip `≥ 6 → GO`, `< 6 → STAY` with the switch.
- **day1**: values 1 / 1 / 2 (sunny, homework, friends). L0 sunny row `1 × 3 = 3`. L1 homework `1 × 4 = 4`, friends
  `2 × 2 = 4`. L2 `3 + 4 + 4 = 11` in the circle. L3 `11 ≥ 6` → GO lights.
- **day2**: values 1 / 0 / 0. L0 the values set. L1 `0 × 4 = 0`, `0 × 2 = 0` (both rows dim), score `3`. L2 `3 < 6` → STAY.
- **line**: a number line 0–13 with the score marks of all 16 three-fact days as small dots (from verify's `DAYS3`; dots
  only, no numbers on the dots), a movable glowing marker at 6 (equal scores stack as a column). L1: marker slides to 2 (dots at or right of it turn green:
  15 of the 16) then to 12 (only 1 green), back to 6. Show `2` and `12` on the marker as it's said; no
  "15 of 16" text (not spoken): the colours of the dots tell it.
- **try1** (pause, light card + the widget small): question "Cloudy, homework done, 2 friends. Score?" widget values
  0 / 1 / 2 with weights 3 / 4 / 2, products and score as "?" boxes, `<Countdown seconds={5}>`. No answer before try1-answer.
- **try1-answer**: L0 sunny `0 × 3 = 0`. L1 `1 × 4 = 4`, `2 × 2 = 4`. L2 `0 + 4 + 4 = 8`, `8 ≥ 6` → GO.
- **rain** (`park-rain.jpg` crossfades in on the left half): L0 the rain row slides into the widget (value `1 / 0`).
  L1 its weight pill `−5`, RED. L2 a down arrow on the circle: the rain wire glows red and pulls; label "reason NOT to go".
- **try2** (pause): rainy photo small, widget values 0 / 1 / 3 / 1, weights 3 / 4 / 2 / −5, products + score "?",
  question "Rainy, no sun, homework done, 3 friends. Go or stay?", countdown 5.
- **try2-answer**: L0 products `0`, `4`, `3 × 2 = 6`. L1 running score `10` and a faint GO ghost. L2 rain row
  `1 × −5 = −5`, the score counts down `10 − 5 = 5`. L3 `5 < 6` → STAY; the switch flips from the GO ghost to STAY (the
  "flip" is the beat of this scene).
- **learn**: back to the sunny photo. L0 values 1 / 0 / 2 / 0 (rain row 0). L1 `3 + 0 + 4 = 7` → GO. L2 a red "✗ right
  answer: STAY" stamp on GO. L3 the homework row flashes `0 × 4 = 0` (then "× any weight = 0" small), then the friend pill
  turns like a dial from `2` to `1` (the nudge). L4 friends `2 × 1 = 2`, `3 + 0 + 2 = 5` → STAY, a green "fixed ✓". L5 four
  mini day cards (day 1, day 2, try 1, try 2: icons only) each with its decision GO / STAY / GO / STAY and a green ✓ "same"
  (no scores: they aren't spoken; verify.py checks them). L6 "training = adjusting weights from examples" card with a stack of example-day cards
  each with its right answer. L7 a hand icon on the dial, then a small "next episodes: automatic" chip.
- **name** (light card): L0 the widget shrinks into a classic neuron diagram (inputs → circle → output) with the label
  "artificial neuron". L1 a small "name from biology" note, then three chips "multiply · add · compare". L2 the circle
  shows `Σ (fact × weight)` then a "rule" box after it (our `≥ 6 → GO`). L3 two small graphs side by side: a step
  (switch: STAY then GO at 6) and a smooth S-curve labelled "smoother rule" (no axis numbers besides 6). Don't draw a
  brain cell, don't put the two side by side with biology art.
- **pixels** (dark): L0 ep 1's 8×8 smiley grid (`SMILEY`, glowing 0/1 cells as in ep 1). L1 every cell gets a tiny
  weight swatch: green (+) on the smiley's 1-cells, red (−) on the 0-cells (colours only, no numbers), "64 facts" label.
  L2 64 thin wires stream into one decider circle, "64 ×, 1 sum" label, output chip "smiley? YES" (green). No score number.
- **scale** (dark, the strongest motion): L0 our widget alone, label "4 weights" (3, 4, 1, −5 pills; friend is 1 after
  the nudge). L1 camera pulls back: our decider becomes one glowing dot among rows of dots joined by faint wires,
  zooming out further until it's a dense glowing field. L2 a huge counter rolls up to `175,000,000,000` with "adjustable
  numbers" and a small credit "GPT-3 (Brown et al., 2020)" (text only, no logo). L3 two chips "weights" (big) + "a few other
  kinds" (small). L4 a clock `1 per second` → `> 5,000 years`. L5 back to one decider; a tiny "layers (later)" stack
  sketch fades in beside it (3 columns of dots), no details.
- **math-used** (light): chips one per phrase: "Multiplying 1 × 4", "Adding 3 + 4 + 4", "Negative numbers −5",
  "Comparing ≥ 6"; footer "Grade 5–6 math" + `BrandMark`. L2 the chips gather into one row.
- **last-answer** / **challenge**: from `challenges.py` (data), as in ep 1.
- **summary**: thumbnail a style split (`park-thumb.jpg` | the 3 cards `1 × 3`, `1 × 4`, `2 × 2` → `11` → GO), text "Inside
  AI: tiny deciders that multiply, add and compare." L1: `SignOff` with `text="Happy deciding!"` and a small
  "Next: how AI learns from mistakes" chip.

## Thumbnail (`Thumb`, prop `v`, default `a`; details in `videos/2026-12-07-ai-neuron/packaging.md`)
- **a** (default): `park-thumb.jpg` left, three glowing cards `1 × 3`, `1 × 4`, `2 × 2` → `= 11` + `GO ✓`; hook
  "It's Just" / "ADDING?" (ADDING green). `AIThumbFrame` with `chip={false}`.
- **b**: neuron diagram: four weighted wires (`×3`, `×4`, `×2`, red `×−5` from a rain cloud) into a glowing circle →
  GO/STAY switch with GO lit, darkened park photo left; hook "Park or" / "HOME?" (HOME amber).
- **c**: layout a, hook "Sun +" / "Friends =" / "GO?" (GO green).
Never show the try-its' answers (8, 5 / STAY) or the challenge's (9) on a thumbnail.

## Checks before the full render
`python3 studio/src/videos/2026-12-07-ai-neuron/verify.py` (must print "all checks pass"), then
`node studio/stills.mjs 2026-12-07-ai-neuron --out <scratchpad>/2026-12-07-ai-neuron --lines --sheets < /dev/null` and look at
every sheet: every said number on screen, nothing over the captions, the answers (8, 5 → STAY, 9) never shown early,
the rain weight always red, dark / light worlds consistent. Thumbnails + feed test + blind check as SKILL.md § Steps 3–5.
Then `.claude/skills/math-explainer/scripts/render.sh 2026-12-07-ai-neuron <poster_seconds>`.

## Sources (truth gate)
- GPT-3: "an autoregressive language model with 175 billion parameters" (Brown et al., 2020, "Language Models are
  Few-Shot Learners", arXiv:2005.14165, abstract; fetched 2026-12-07). Narration says "about one hundred seventy-five
  billion adjustable numbers … weights like ours, plus a few other kinds" (true of parameters: mostly weight matrices,
  plus biases, embeddings, normalisation gains). Not said: "neurons", "175 billion deciders" (parameters ≠ neurons).
- "Real AI neurons multiply, add, then apply a simple rule; many rules are smoother": the standard artificial neuron
  (weighted sum + bias, then an activation such as ReLU or sigmoid); our line to beat plays the bias's role. No claim that
  it works like a brain cell; only that the name was borrowed from biology.
