# Build brief: 2026-12-15-trios-no-pair-twice

AMC 10-style explainer (app-first, Level 5), question `amc_practice_amc10_mock_test_template:c4-110`. Answer **8**
(choice B, index 1). Variant (numbers 1 to 6) answer **4**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin check: nearest by wording `2026-11-30-divisor-ladders-360` is a different problem (divisor antichains); no
existing video of this packing problem was found (searched "in common", Fano, Steiner, triples). Keep visuals distinct
from it anyway (no divisor ladders / lattice).

Bank prompt (verbatim on the question card): "What is the largest number of \(3\)-element subsets of
\(\{1, 2, \ldots, 8\}\) that can be chosen so that any two chosen subsets have at most one element in common?"
Choices (in this order): A 7, B 8, C 9, D 10, E 28.

Hook pattern: **direct challenge to the viewer** (plain question, assigned name Beatrix): "Beatrix picks trios from one to
eight, no pair twice. Can you find the most?" No size claim, no choice ruled out, no method named.

## Timing (hard)
- Intro figure on screen from frame 0. The full question card AND the 5-choice row are on screen by ~8 s (by question L2
  at the latest; the choice chips may pop in one per value as question L4 reads them, but the row itself is laid out by 8 s).
- Every spoken result stays on screen ≥ 2 s.

## Global rules
- Never show 8 as the answer, a ✓ on the 8 chip, the circle arrangement, "24 spots" or "at most 3 trios" before
  sol1-bound / sol1-spots (all after the try1 pause). Before the pause, numbers are shown in a ROW, never on a circle.
- "Ceiling 8" first appears at sol1-spots L2 (as an upper bound, e.g. "≤ 8"); the green ✓ on chip B and "8" in success
  green only at sol1-build L7 ("Choice B, eight!"), chime at END of that line.
- Never show the variant's answer 4, "12 spots ÷ 3", or its four trios before variant-answer. The variant and try2 cards
  show only the variant question (no choices). Variant reveal = variant-answer L5 ("Four!"), chime at end.
- Shown == said: the numbers new on screen per line are exactly the numbers that line says.
- Numbers ≥ 48 px, KaTeX ≥ 56 px. Use `\dfrac` for fractions (28/3 as `\dfrac{28}{3}`), never `\tfrac`. One equation per
  row; never chain false equations (write `8 × 3 = 24` and `24 ÷ 3 = 8` as two rows).
- Trap cards use error red `#ef4343`; correct things success `#21c45d`. Brand primary `#0cc281`, secondary `#7b61ff`.
- On screen: "AMC 10-style". Thumbnail chip: "AMC 10 Practice".
- Nothing is a length or area: the circle/octagon layout is a diagram, not to scale, so no off-scale concern. Draw the
  8 dots as a regular octagon (no accidental meaning in distances; never label a distance).

## Shared visual: number dots
Number tokens: circles r = 38 px, white fill, 4 px `#333333` stroke, number 48 px Nunito bold.
- **Row layout** (pre-pause): 8 tokens centered at y = 330, x = 960 + (k − 4.5)·150 for k = 1..8.
- **Circle layout** (sol1-build, traps, variant-answer): center (960, 470), radius 300, token k at angle −90° + 45°·(k−1)
  (1 at top, clockwise). Token k at (960 + 300·cos θ, 470 + 300·sin θ).
- A **trio** is drawn as a filled triangle joining its 3 tokens (fill at 25% opacity + 6 px stroke, same hue), tokens on top.
  Use 8 distinct hues for the 8 trios (cycle brand green, violet, plus 6 calm hues; never red for a valid trio).

## Scenes
**intro** (L1): row layout from frame 0. Two example trios drawn as rounded brackets/hulls over the row: {1,2,4} (green)
and {1,3,5} (violet). Small label "Beatrix" with a simple avatar-free name tag top-left. Text overlay: "No pair twice".
**question** (L1 "Hi, I'm Vantee." – no wordmark). L2: question card (verbatim prompt, KaTeX) top; L3 highlight "at most
one element in common"; L4 choice row: 5 chips "A 7 · B 8 · C 9 · D 10 · E 28".
**asked**: L1 the row with trio {1,2,4} highlighted (green hull). L2 draw a second hull {1,2,6} in red with the shared pair
"1–2" flashing red and a ✗: "pair 1–2 used twice". (Do not use {1,2,6} anywhere else.)
**try1**: pause card, `<Countdown seconds={5}>`, question card + choice row still visible.
**sol1-bound**: token 1 big at left (x ≈ 420, y ≈ 470); tokens 2..8 in a column/arc to its right as its 7 partners.
- L1: token 1 pops; L2: 7 partner tokens appear with a counter "7 partners".
- L3: trio {1,2,4}: draw lines 1–2, 1–4; partners 2 and 4 grey out ("used").
- L4: second and third trios, e.g. {1,3,5} and {1,6,7} (verified valid with {1,2,4}): six partners used, partner 8 left
  (highlight 8 as "left over"). Show "3 trios → 6 partners".
- L5: ghost 4th trio needs "8 partners" in red, vs "7" → ✗.
- L6: result row "each number: ≤ 3 trios" (stays to scene end).
**sol1-spots**: L1: a strip of 8 columns (one per number) × 3 slots each = 24 slots; text "8 × 3 = 24". L2: slots group into
triples, rows "24 ÷ 3 = 8" then a ceiling bar "at most 8 trios" (neutral color, NOT the ✓ yet).
**sol1-build**: circle layout.
- L1: tokens move from row/column to circle positions. L2: trio {1,2,4} drawn; arc labels "step 1" (1→2), "step 2" (2→4).
- L3: ONE triangle shape slides (rotates) one notch at a time: {2,3,5}, {3,4,6}, leaving each drawn; then the remaining
  {4,5,7}, {5,6,8}, {6,7,1}, {7,8,2}, {8,1,3} step in one notch at a time with a ×n counter reaching ×8. Never tween
  through between-dot positions: rotate by exactly 45° per step, snapping on dots.
- L4: three highlight passes over the edges: neighbours (distance 1), two apart, three apart; each edge type lit once.
- L5: the 4 diameters 1–5, 2–6, 3–7, 4–8 as dashed grey lines, label "never used".
- L6: lead-in only ("…the largest number of subsets is…"): no number.
- L7: chip B turns success green with ✓, big "8" pops (the motion beat). Chime at end.
Verified trios: {1,2,4},{2,3,5},{3,4,6},{4,5,7},{5,6,8},{1,6,7},{2,7,8},{1,3,8}; unused pairs exactly the 4 diameters.
**sol2** (equation rows, left; small circle figure faded right is fine):
- L1 `\dfrac{8 \times 7}{2} = 28` pairs. L2 "each trio: 3 pairs". L3 `\dfrac{28}{3} = 9\dfrac{1}{3}` then row "≤ 9 trios".
- L4 `9 × 3 = 27` spots. L5 `8 × 3 = 24` and "27 > 24" → "some number in 4 trios". L6 "4 trios need 8 partners > 7" ✗ red over "9".
- L7 text card: "Pairs give a quick ceiling; one number can lower it."
**traps** (one trap card per choice, error red):
- L1 E 28: show `\dfrac{8 \times 7}{2} = 28` labelled "pairs, not trios".
- L2–L3 C 9: `\dfrac{28}{3}` → 9 rounded down; then "some number in 4 trios" ✗.
- L4 A 7: 7 tokens on a circle (center (960,470), r = 260, angle −90° + (360/7)°·(k−1)) with the 7 trios {1,2,4},{2,3,5},
  {3,4,6},{4,5,7},{1,5,6},{2,6,7},{1,3,7} (verify.py checks it uses all 21 pairs once).
- L5: token 8 appears outside right (x ≈ 1500); try to join it to any pair: every pair is already used (flash), ✗ "stuck
  at 7". Caption-level text "stuck ≠ most".
- L6–L7 D 10: "4 trios each" → `\dfrac{8 \times 4}{3}` → 10 rounded down, then ✗ "no number fits in 4". This story is NOT in
  the bank's choice_notes (worded "what you'd get if you…": keep it that way).
**variant**: card: "Numbers 1 to 6: most trios, any two sharing at most one number?" Six tokens in a row. No choices.
**try2**: pause card `<Countdown seconds={5}>`, variant card visible.
**variant-answer**: 6 tokens on a circle (r = 260, 60° steps, 1 at top).
- L1 "5 partners → ≤ 2 trios". L2 rows `6 × 2 = 12` and "3 per trio" (no "= 4" yet).
- L3 the 4 trios appear one by one: {1,2,3}, {1,4,5}, {2,4,6}, {3,5,6}. L4 lead-in, no number. L5 big "4" success green, chime.
- L6 small red-grey note: `\dfrac{15}{3} = 5` "pairs alone" vs "4" green.
**recap**: L1 key idea card: "Look from ONE element's point of view: it can beat counting all pairs." L2 sign-off:
`<SignOff text="Have fun grouping!" />` (line text: "Next time you split friends into groups of three, try never repeating a
pair. Have fun!").

## Packaging
Title + thumb-hook pairs (≤ 60 chars):
1. "Trios From 1 to 8, No Pair Twice | AMC 10 Counting" + "How High Can It Go?"  ← picked
2. "8 Numbers, Groups of 3, Never Share 2 | AMC 10 Counting" + "Max Out the Groups?"
3. "No Two Groups Share a Pair: How Many? | AMC 10 Counting" + "1 to 8, Pack Them In"
4. "Pick Trios From 1 to 8. What's the Most? | AMC 10 Counting" + "Never Twice Together"
5. "Beatrix's Trios: Only One Number in Common | AMC 10 Counting" + "How High Can It Go?"
Pick 1: numbers from the problem + the rule in 5 words, hook reads alone in ~33 chars; 2 opens with the overused
"<number> <things>, <number>…" shape.
Thumb (1280×720, `ThumbFrame`): chip "AMC 10 Practice", hook "How High Can It Go?" at 96 px, figure: 8 tokens on the circle
with 3 trios drawn ({1,2,4}, {2,3,5}, {3,4,6}) and a faint "?" in the center. No answer, no count, no choice row.
