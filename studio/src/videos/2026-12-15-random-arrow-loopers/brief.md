# Build brief: 2026-12-15-random-arrow-loopers

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c2-035` (difficulty 5). Answer **71/32** (choice C,
index 2). Variant (three numbers 1, 2, 3, each pointing at random) answer **17/9**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. Thumbnail chip "AMC 10 Practice".

Near-twin (same topic, NOT the same problem): `2026-12-01-arrows-to-homes`, `2026-12-01-no-lost-values` (functions on
{1..n} drawn as arrows), `2026-12-15-shuffle-loops-44` (cycles), `2026-12-15-ana-misses-her-hat` (expected count by
person). **Keep visuals different**: no "homes"/houses, no card deck. Here the numbers are round "stones" in a 2×2
diamond, arrows are curved, loops glow green. (The wording-nearest `2026-11-30-random-triangle-cube` is unrelated.)

Bank prompt (verbatim on the question card): "A function \(f\) sends each of the numbers \(1,2,3,4\) to one of
\(1,2,3,4\), chosen independently and at random. Call a number \(x\) looping if applying \(f\) to \(x\) over and over, at
least once, brings you back to \(x\). What is the expected number of looping numbers?"
Choices (in this order, as `\dfrac`): A 195/128, B 17/8, C 71/32, D 9/4, E 5/2.

Hook pattern: **guess-first** (asks for a NUMBER guess: "how many come back home?"). No size claim, no method named, no
choice ruled out.

## Global rules
- **Full question card + the A–E choice row on screen by ~8 s** (question L2 at the latest; the choice row can appear with
  the card, before the choices are read).
- Never show 71/32, 71, 568, a ✓ on choice C, or any size word ("about 2", "more than two") before sol1-answer L3.
- Before the pause (intro, question, asked, try1) never show a tree, "1/4", "3/4", 142, loop counts (4, 6, 8, 6) or any
  per-length term: those are the method. Only the one sample picture (labelled "one picture of 256"), no running average.
- Never show 17/9, "9 + 6 + 2" or 17 before variant-answer L5. The variant/try2 card shows only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing unsaid appears. Every spoken
  result stays on screen ≥ 2 s.
- Fractions with `\dfrac` (never `\tfrac`), digits ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
  No chained equations (`3/4 × 1/4 = 3/16` is one equation; never `… = 3/16 = 12/64`). No Σ, no "!", no "P(…)": write words.
- Answer reveals (sol1-answer L3, variant-answer L5): chime at the END of the line.
- Colors: looping stones + loop arrows success green `#21c45d` (glow); non-looping stones grey; the walk path primary
  `#0cc281`; "stuck" branches and trap cards error red `#ef4343`; f / labels secondary `#7b61ff`.

## Shared visual: the arrow picture
Four round stones (radius 60, white fill, 5 px dark outline, number 1–4 at 64 px) at the corners of a diamond:
1 at (960, 220), 2 at (1180, 440), 3 at (960, 660), 4 at (740, 440) (full-size stage; scale/move it per scene).
An arrow i → j is a curved arrow (quadratic bezier, bulge 40 px to the right of travel so 1→2 and 2→1 don't overlap);
an arrow i → i is a small loop drawn on the outside of the stone. Each stone has exactly ONE outgoing arrow.
Sample picture (verify.py `sample`): 1→2, 2→1, 3→3, 4→1. Loopers: 1, 2, 3 (green); 4 grey.
The diamond is not a "to scale" figure (no lengths), so there is no off-scale concern.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the sample picture, big (scale 1, centered), arrows already drawn. A small marker dot travels each arrow in turn
(1→2→1, 3→3, 4→1→2…) so "coming back home" is seen. Pill "Your guess?" fades in on "Type your guess". No colors for
loopers yet, no numbers except 1–4. Name "Vince" may appear as a small tag "Vince's numbers" (optional).

### question, 7 lines
L1 ("Hi, I'm Vantee."): picture shrinks to the left (scale 0.6, center ≈ (420, 430)); the full prompt card appears on the
right (x 820–1860) with the A–E choice row under it (5 chips, `\dfrac`, ≥ 56 px). Everything up by ~6–8 s.
- L2: highlight "sends each of 1, 2, 3, 4 … at random" in the prompt.
- L3: highlight "looping … brings you back to x".
- L4: highlight "expected number of looping numbers".
- L5–L7: pulse each choice chip as it's read (A on L5; B, C on L6; D, E on L7). Numbers: the choice values.

### asked, 3 lines
Picture back to center-left (scale 0.85). Right panel "What we know".
- L1: re-draw the four arrows one by one (each stone sends one arrow). The 3→3 self-arrow flashes with a tag "counts!".
- L2: 1 and 2's arrows turn green ("swap"), 3's self-loop turns green, stone 4 greys out with a small "✗ never back" tag.
  Row "3 loopers in this picture". Numbers: 1, 2, 3, 4.
- L3: row `4 × 4 × 4 × 4 = 256 pictures`, then a row "expected = average count of loopers over all 256". Small caption
  under the picture: "one picture of 256". Numbers: 4, 256.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row visible, calm.

### sol1-walk (chapter "Solution 1: follow one number"), 3 lines
A probability tree grows left to right from a root stone "1" (x ≈ 200, y ≈ 450). Each step = a column (x ≈ 200, 560,
920, 1280, 1640). Branches: green "home" (to a green 1), red "stuck" (dead end), primary "new" (to a grey stone "new").
- L1: first branch "home to 1" with chance `\dfrac{1}{4}` (green); then the other branch "new" with `\dfrac{3}{4}`
  appears faintly. Show a tiny 1→1 self-arrow icon on the home branch. Numbers: 1/4.
- L2: the "new" branch becomes solid with `\dfrac{3}{4}`. From it, a green "home" branch `\dfrac{1}{4}`. Note under the
  column: "a new arrow: still a fresh pick". Numbers: 3/4, 1/4.
- L3: a red "stuck" branch `\dfrac{1}{4}` (icon: that stone's self-loop, 1 never reached), then a "new" branch
  `\dfrac{2}{4}`. Numbers: 1/4, 2/4.

### sol1-sum, 6 lines
Tree compressed to the top (y 120–420) and extended: column 3 has home `1/4`, stuck `2/4`, new `1/4`; column 4 (all four
seen) has home `1/4`, stuck `3/4` (only draw the home branch label at L3). Right/bottom rows, one per line:
- L1: row `\dfrac34 \times \dfrac14 = \dfrac{3}{16}`, path along the tree glows. Numbers: 3/4, 1/4, 3/16.
- L2: row `\dfrac34 \times \dfrac24 \times \dfrac14 = \dfrac{6}{64}`. Numbers: 3/4, 2/4, 1/4, 6/64.
- L3: row `\dfrac34 \times \dfrac24 \times \dfrac14 \times \dfrac14` (no result yet). Numbers: as said.
- L4: last column flashes: 4 arrow choices, only one green → result `= \dfrac{6}{256}`. Numbers: 4, 6/256.
- L5: a "out of 256" bar/row: `64 + 48 + 24 + 6 = 142` (show 1/4 = 64/256 etc. as small chips above each term).
  Numbers: 256, 64, 48, 24, 6, 142.
- L6: row "number 1 loops in 142 of the 256 pictures". Numbers: 1, 142, 256.

### sol1-answer, 4 lines
- L1: four stones in a row each with tag "142 pictures"; row `4 \times 142` loopers (do NOT show 568 or its product).
  Numbers: 2, 3, 4, 142.
- L2: row `\dfrac{4 \times 142}{256}` with "average =" in front. Numbers: 256. Nothing else.
- L3: big answer card `\dfrac{71}{32}` (strong motion beat, shotcraft reveal), choice C chip turns green ✓. Chime at end.
- L4: small note "a little more than 2 loopers per picture". Numbers: 2.

### sol2 (chapter "Solution 2: count the loops"), 8 lines
Left: a gallery of loop shapes on mini 4-stone diamonds; right: a table with columns "size | how many | chance | adds".
- L1: four mini diamonds show one example loop of each size 1, 2, 3, 4 (green). Numbers: 1, 2, 3, 4.
- L2: row size 1: count 4, chance `\dfrac14`. Numbers: 4, 1/4.
- L3: row size 2: the six pairs listed as chips {1,2}…{3,4} stepping in; count 6, chance `\dfrac{1}{16}`.
- L4: row size 3: 4 triples; one triple shown going around both ways (1→2→3→1 and 1→3→2→1); count 8, chance `\dfrac{1}{64}`. Numbers: 4, 2, 8, 1/64.
- L5: row size 4: stone 1 fixed at the start, the six orders of the other three as small chips (2-3-4, 2-4-3, 3-2-4,
  3-4-2, 4-2-3, 4-3-2) stepping in; count 6, chance `\dfrac{1}{256}`. Numbers: 1, 3, 6, 1/256 (no 3×2×1 row: unsaid).
- L6: an example picture with a 2-loop and a 1-loop: green loops never touch; tag "each looper on ONE loop".
- L7: the "adds" column fills: `4 \times \dfrac14 \times 1 = 1`, `6 \times \dfrac1{16} \times 2 = \dfrac34`,
  `8 \times \dfrac1{64} \times 3 = \dfrac38`, `6 \times \dfrac1{256} \times 4 = \dfrac3{32}`, then the sum row
  `1 + \dfrac34 + \dfrac38 + \dfrac3{32}`. Numbers: 1, 3/4, 3/8, 3/32 (the factors are on the table already).
- L8: row `\dfrac{32 + 24 + 12 + 3}{32} = \dfrac{71}{32}` ✓ (after the reveal, fine). Tag "quick when loops are easy to list".

### traps (chapter "Common traps"), 5 lines
Red trap cards, one per choice, the choice chip on each.
- L1: card A: "counts loops, not loopers". Table from sol2 again, with the "× size" factor struck out.
- L2: row `1 + \dfrac38 + \dfrac18 + \dfrac3{128} = \dfrac{195}{128}` (this sum is true; card says "loops, not numbers").
- L3: card B: the sol2 sum with the `\dfrac3{32}` term faded red: `1 + \dfrac34 + \dfrac38 = \dfrac{17}{8}`. Tag "4-number loops left out".
- L4: card E: the last tree column with its `\dfrac14` replaced by a red `1`; row
  `4 \times \left(\dfrac14 + \dfrac3{16} + \dfrac6{64} + \dfrac6{64}\right) = \dfrac52` and a strike-free note
  "if the last arrow always went home" (it's a "what you'd get if" story). Then "really: 1 of 4 choices".
- L5: card D: `\dfrac94 = \dfrac{72}{32}` next to `\dfrac{71}{32}`: "1/32 too big". Numbers: 9/4, 72/32, 1/32.

### variant (chapter "Your turn"), 1 line
Three stones 1, 2, 3 in a triangle (same style), arrows "?" Card: "Now 3 numbers, each pointing at random. Expected
number of loopers?" Numbers: 3, 1, 2, 3.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer, 5 lines
Same table style as sol2 (size | how many | chance | adds), 3 rows.
- L1: size 1: 3 loops, `\dfrac13` each → adds `1`. Numbers: 3, 1/3, 1.
- L2: size 2: 3 pairs, `\dfrac19`, × 2 → adds `\dfrac23`. Numbers: 3, 1/9, 2, 2/3.
- L3: size 3: 2 loops (both directions shown), `\dfrac1{27}`, × 3 → adds `\dfrac29`. Numbers: 2, 1/27, 3, 2/9.
- L4: row `\dfrac{9 + 6 + 2}{9}` (no result). Numbers: 9, 6, 2.
- L5: big `\dfrac{17}{9}` reveal. Chime at end.

### recap (chapter "Recap"), 2 lines
- L1: key-idea card: "Average count = one number's chance × how many numbers" with the mini tree icon. Also a small
  second row "or: loops × chance × size".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Until the next loop!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Who Comes Home?"**. Figure: the four-stone diamond, big, with the sample arrows,
stones uncolored (no green = no answer hint), one "?" over stone 4. No answer, no choices, no captions.

## Titles (5 title + thumb pairs)
1. Random Function on 1–4: How Many Loop? | AMC 10 Probability — "Who Comes Home?" **(picked)**
2. Random Arrows on 1 to 4: Expected Loopers? | AMC 10 Probability (63, too long) — "Back to Start?"
3. Apply f Again and Again: Expected Loops? | AMC 10 Probability — "Who Comes Home?"
4. Random Function, 4 Numbers: How Many Loop? | AMC 10 Probability (63) — "Lost or Looping?"
5. Random f on 1, 2, 3, 4: Which Numbers Loop? | AMC 10 Probability (64) — "Follow the Arrows"
Pick 1 (59 chars): "Random Function" is what a parent/kid searches; #3 hides the search words behind "Apply f".
Query test: "AMC 10 random function expected value", "expected number of cycles random function" → "Random Function",
"AMC 10", "expected number", "loops/cycles" are in the title + description lines 1–3.
