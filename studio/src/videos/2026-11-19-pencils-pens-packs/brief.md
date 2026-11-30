# Build brief: 2026-11-19-pencils-pens-packs

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-320` (difficulty 5). Answer **6**
(choice D, index 3). Variant (90 pencils, n from 1 to 100, most packs 6) answer **9**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals: a pack illustration (pencil + pen icons in boxes), a 4×4 grid of the 16
multiples of 6 that gets crossed out, a k-strip 1..16, and equation rows. Counts are icons, not lengths, so there is
no off-scale concern; but the pack illustrations before the pause must NOT show a number of pens per pack (draw a
"?" pen badge instead), so nothing hints at n.

Bank prompt (verbatim on the question card): "Mr. Cho has \(60\) pencils and \(n\) pens, where \(n\) is a whole number
from \(1\) to \(100\). The greatest number of identical packs he can make, using all of them, is \(6\). How many values
of \(n\) are possible?" Choices A–E in this order: 3, 4, 5, 6, 16 (letters are fine here: no letter collision; the
variable letters are n and k).

Hook pattern: **real-world setup** (one story line: "Mr. Cho is packing pencils and pens into matching gift packs for
his class.", 14 words). No size claim, no method, no number, so it can't eliminate a choice.

## Watch out: the answer equals the given 6
The answer (6 values) is the same number as the given pack count (6 packs). So:
- Before sol1-cross L7, never style a "6" green or with a ✓, and never put the 6 choice chip in focus.
- In the thumb, don't make the "6 packs" number big (it would look like the answer).
- Always label the two sixes with their nouns on screen: "6 packs" vs "6 values".

## TTS notes
- "n pens" can be heard as "and pens"/"ten pens"; "k pens" as "Kay pens"/"cape". If `--check` flags it, reword
  minimally ("the letter n", "k pens each") and list the change. "Choice A, three" must keep "Choice".
- "sixty" vs "sixteen" vs "six" blur easily: if any mishears, give the number its noun ("sixty pencils", "sixteen numbers").
- "n equals six" (traps L4) may come out "an equal six": reword to "the value n equals six" if needed.

## Global rules
- Never show "6 values", the six survivors as a group, a green ✓ on choice D, or "16 − 8 − 2" before sol1-cross L6/L7
  (L6 shows the subtraction row without its result; L7 adds "= 6" and the ✓, chime at the END of L7).
- Never show the variant's answer 9, its survivor list, or "16 − 5 − 2" before variant-answer L4 (L4 shows `16 − 5 − 2`
  with no result; L5 adds "= 9", chime at the END of L5). The variant and try2 cards show only the variant question
  (no choices). The traps scene must not mention 90 or 15.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction. No "gcd(…)",
  no "mod", no "|" divides sign: write "splits", "÷", "×", words.
- Every strike-through strikes the whole row/number including its result (a crossed-out grid cell is a number, not an equation).
- Trap cards use error red `#ef4343`; correct values success `#21c45d`.

## Shared visuals
- **Pack box**: a rounded box holding pencil icons (yellow) and pen icons (blue). Scene-level: 6 boxes in a row.
- **The 4×4 grid** of multiples of six: 6 12 18 24 / 30 36 42 48 / 54 60 66 72 / 78 84 90 96 (row-major, ~150 px cells,
  numbers 56 px). Crosses: red X over the cell + cell dims to 30%. Reused in sol1 and traps.
- **k-strip**: 16 small tiles 1..16 in one row (~100 px each, fits 1600 px), each tile can show "6×k" below it.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a desk scene: a bundle of pencils and a cup of pens, both drawn as uncountable heaps (no countable
icons, no labels, no numbers), and a row of empty gift-pack boxes. On "matching gift packs" the boxes get a "same in
every pack" sparkle. No numbers, no choices yet (the question card arrives on question L1).

### question, 5 lines
Prompt card appears on L1 ("Hi, I'm Vantee.") at the top, so the full question is on screen by ~5–8 s; the pack
scene shrinks below it.
- L2: highlight "60 pencils and n pens". Numbers: 60.
- L3: highlight "from 1 to 100". Numbers: 1, 100.
- L4: highlight "greatest number of identical packs … is 6". Numbers: 6 (label "6 packs").
- L5: the choice row A 3, B 4, C 5, D 6, E 16 slides in, chip by chip as said. Numbers: 3, 4, 5, 6, 16.

### asked, 2 lines
Right panel "What we know".
- L1: one pack box zoomed: "same pencils + same pens in every pack, nothing left over" (icons with "?" counts, no
  numbers). No new numbers.
- L2: row "6 = the MOST packs" then row "6 = greatest common factor of 60 and n". Numbers: 6, 60.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible.

### sol1-list (chapter "Solution 1: list and cross out"), 3 lines
- L1: row "packs split 60 AND split n". Numbers: 60.
- L2: row "6 packs work → n is a multiple of 6"; the 4×4 grid fills cell by cell, fast (6, 12, 18 … 96), finishing
  on "ninety-six". Numbers: 6, 12, 18, 96 (the other cells are the list being made; that is fine as a list).
- L3: rows `6 × 16 = 96 ✓` and `6 × 17 = 102 > 100 ✗` (whole second row red). A "16 numbers" tag on the grid.
  Numbers: 16, 96, 17, 102, 100.

### sol1-cross, 8 lines
Grid on the left; right panel lists the bigger pack counts.
- L1: question row "more than 6 packs? must split 60". Numbers: 6, 60.
- L2: chips 10, 12, 15, 20, 30, 60 appear as said (factors of 60 bigger than 6). Note "beats 6". Numbers: 10, 12, 15,
  20, 30, 60, 6.
- L3: the 12 chip pulses; cross out 12, 24, 36, 48, 60, 72, 84, 96 one by one (red X); tag "8 numbers".
  Numbers: 12, 24, 96, 8.
- L4: chips 10, 15, 20, 30, 60 get a "× 5" ring/label "multiples of 5"; note "only split numbers ending in 0 or 5".
  Numbers: 10, 15, 20, 30, 60, 5, 0.
- L5: 60's cell flashes (already crossed). Cross out 30 and 90 with a "10 packs" tag. Numbers: 60, 30, 90, 10.
- L6: row `16 − 8 − 2` (no result yet). Numbers: 16, 8, 2.
- L7: row becomes `16 − 8 − 2 = 6 values`; choice D chip turns green with ✓ (the strong motion beat); chime at line end.
  Numbers: 6.
- L8: the six surviving cells glow green one by one as named: 6, 18, 42, 54, 66, 78. Numbers: those six.

### sol2 (chapter "Solution 2: open the packs"), 9 lines
- L1: six pack boxes, each opens to show 10 pencils; row `60 ÷ 6 = 10 pencils per pack`. Numbers: 60, 6, 10.
- L2: each box gets "k pens"; rows `n = 6 × k` and `k ≤ 16`. Numbers: 6, 16.
- L3: a box with "10 pencils + k pens" splits down the middle into two halves; row `6 × 2 = 12 packs`. Tag "shared 2".
  Numbers: 10, 2, 12.
- L4: a box splits into five slices; row `6 × 5 = 30 packs`. Tag "shared 5". Numbers: 5, 30.
- L5: row `10 = 2 × 5` → "k: odd, and not a multiple of 5". Numbers: 10, 2, 5.
- L6: check mark "→ 6 is the most packs (Solution 1's list agrees)". Numbers: 6.
- L7: k-strip 1..16; the odd tiles 1, 3, 5, 7, 9, 11, 13, 15 light up as said, evens dim. Numbers: 16 and those eight.
- L8: 5 and 15 get a red X; the six left (1, 3, 7, 9, 11, 13) glow green. Row "6 values of k → 6 values of n" and a green
  "= 6 ✓" next to it. Numbers: 5, 15, 6.
- L9: pill "When to use it: big limit, long list of multiples". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value, beside the mini 4×4 grid (reset to all 16 cells
uncrossed at the start of the scene). The voiced card is full opacity, others dimmed. Show only the numbers said.
- L1 (E 16): all 16 cells kept, headline "E 16". Then the 12 cell turns red and a small picture of 12 pack boxes
  appears, each with pencil icons + one pen icon (icons, no digits), tag "12 packs!". Strike the "16" headline.
  Numbers: 16, 6, 12.
- L2 (B 4): row "k shares no factor with 60"; the 18 and 54 cells get a (wrong) red X. Headline "B 4".
  Numbers: 4, 60, 18, 54.
- L3: "18 pens": chips 9 and 18 (the bigger factors of 18), rows "60 ÷ 9 ✗ not even" and "60 ÷ 18 ✗ not even"
  (whole rows red, no remainders). The wrong X on 18 and 54 is removed (cells back to normal); badge "most = 6".
  Numbers: 18, 9, 60, 6.
- L4 (A 3): headline "A 3"; the B list of four, 6, 42, 66, 78, as chips; the 6 chip is struck → "42, 66, 78 = 3"
  (4 − 1 = 3). Then the 6 is restored with the tag "6 pens: 1 per pack". Numbers: 3, 4, 6, 1 (+ 42, 66, 78: the B list).
- L5 (C 5): headline "C 5"; two rows: "k vs 6 (the packs) ✗" (red) and "k vs 10 (pencils in each pack) ✓" (green).
  Numbers: 5, 6, 10.
- L6: the 30 cell glows red with "kept?!" and a picture of 30 small pack boxes (icons only), tag "30 packs!"; then 18
  and 54 flash with "wrongly dropped". Numbers: 30, 18, 54.
- L7: habit card: "Compare k with what's INSIDE each pack, not with the number of packs." No numbers.

### variant (chapter "Your turn: ninety pencils"), 2 lines
Variant card: "90 pencils, n pens, n from 1 to 100. Greatest number of identical packs: 6. How many values of n?"
L1 highlight 90 and 1–100; L2 highlight 6 and "How many?". Numbers: 90, 1, 100, 6. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Ninety pencils: the answer"), 5 lines
- L1: rows `90 ÷ 6 = 15 pencils per pack`, `n = 6 × k`, `k ≤ 16`. Numbers: 90, 6, 15, 16.
- L2: row `15 = 3 × 5` → "k: no 3, no 5". Numbers: 15, 3, 5.
- L3: k-strip 1..16 (fresh, all lit); tag "even is fine!" on 2, 4; red X on 3, 6, 9, 12, 15 one by one; tag "5".
  Numbers: 3, 6, 9, 12, 15, 5.
- L4: red X on 5, 10; 15 flashes "already out"; row `16 − 5 − 2` (no result). Numbers: 5, 10, 15, 16, 2.
- L5: row becomes `16 − 5 − 2 = 9`; the nine left (1, 2, 4, 7, 8, 11, 13, 14, 16) glow green; badge "9 values of n"
  (chime at line end). Numbers: 9 (the glowing tiles are already on the strip).

### recap (chapter "Recap"), 3 lines
- L1: card `n = 6 × k` with labels under it: "6 = packs", "k = pens in each pack". Numbers: 6.
- L2: card "6 stays the most exactly when k shares no factor bigger than 1 with the pencils per pack" → "count those k".
  Numbers: 6, 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Count the packs first!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"60 Pencils. How Many Pens?"**. Figure: a row of identical gift-pack boxes
(pencil icons + a pen with a big purple "?"), drawn big. Don't write the pack count as a big digit; no grid, no choice
row, no answer, no k-strip.

## meta.json (videos/2026-11-19-pencils-pens-packs/meta.json)
- `title`: `How Many Ways to Pack the Pens? | AMC 8 Number Theory` (54 chars)
- `description`:
  ```
  Mr. Cho has 60 pencils and n pens, with n from 1 to 100, and the most identical packs he can make with all of them is 6. How many values of n are possible?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on the greatest common factor, solved with an organized list of multiples and by splitting the packs (Level 5 of 5)
  Vantee lists the possible pen counts, crosses out the ones that allow more packs, then shows a faster way and explains every wrong choice.
  Then try the variant: the same packs with 90 pencils.

  <chapter lines from tts.py>

  Sound effects: Freesound (CC0).
  ```
- `pinned_comment`: `Mr. Cho has 60 pencils and n pens (n from 1 to 100). The greatest number of identical packs he can make, using all of them, is 6. How many values of n are possible: 3, 4, 5, 6 or 16? Comment your answer before you watch the solution!`
- `created`: `2026-11-19`, `question_id`: `amc_practice_amc8_number_theory_template:c1-320`, `posts`: [].
