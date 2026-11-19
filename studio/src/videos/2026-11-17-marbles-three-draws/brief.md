# Build brief: 2026-11-17-marbles-three-draws

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-998` (difficulty 5). Answer **8/35, choice C**
(Amy 4/7 × Ben 3/5 × Cal 2/3 = 24/105 = 8/35; check: 16 good color patterns out of 70). `narration.json` (57 lines) and
`verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it). `caption_digits` is on and
every fraction/product line has a caption override in `narration.json` `captions` (they use `/`, `×`, `÷`). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
Hook pattern: **which is bigger / guess first** — "above or below one in four?" (1/4). Intro = 1 line, 15 words. The hook is
resolved in `sol1-guess` (8/35 vs 8/32 → just BELOW). Never show 8/35 or "below" before `sol1-multiply` L5.

The bank has **no figure**. Choices (letters fixed): A 1/8, B 64/343, C 8/35, D 12/35, E 4/7. Show them as KaTeX `\dfrac`
chips, ≥ 56 px.

## Visual vocabulary (one meaning each, whole video)
- **Marbles**: circles r = 34 px. Red `#ef4343`-ish is reserved for traps, so use a **warm red marble `#e8505b` with a darker
  rim** and a **blue marble `#3b82f6`** with a darker rim and a small white highlight. Keep red/blue strongly different.
  Never use green or purple for marbles.
- **Bag**: a soft rounded sack outline (light grey fill `#f1f3f5`, 3 px `#adb5bd`) at the left, ~360 × 380, centred x ≈ 300,
  y ≈ 470. Marbles sit inside in a loose 2-row cluster. Under the bag a live counter chip: `4 red · 4 blue` (updates as marbles
  leave: `3 · 3`, `2 · 2`, `1 · 1`). The counter is the "where from" for every fraction: keep it visible in sol1 and variant.
- **Kids**: three name cards (rounded tokens, ≥ 48 px labels) `Amy`, `Ben`, `Cal` in a row at the right, x ≈ 900 / 1250 / 1600,
  y ≈ 300, each with **two empty marble slots** under it (dashed circles). Kid tokens: secondary purple `#7b61ff` outline.
- **Mixed pair**: a red + blue in a kid's two slots → green `#21c45d` check under the slots. A same-color pair → red ✗.
- **Draw motion**: a marble leaves the bag and lands in a slot in discrete steps (lift, travel, drop). No marble ever shows
  in two places; the bag count updates when it lands.
- **"Other color" highlight**: when a line says "four of the seven left are blue", the remaining bag marbles of that color get
  a glowing ring and a counter `4 of 7`.
- **Pattern strip** (sol2): 8 round spots in a row, x = 420 + i·150 (i = 0…7), y ≈ 430, grouped by brackets under them:
  `Amy` (spots 1–2), `Ben` (3–4), `Cal` (5–6), `left in bag` (7–8, dashed bracket, grey). Spot numbers 1–8 above (≥ 48 px).
- Equation rows: KaTeX ≥ 56 px on a right-hand panel (x ≥ 1000) or across the top, `\dfrac`, one idea per row, ending before
  x ≈ 1880. Correct answer badge in success green `#21c45d`; trap cards in error red `#ef4343`.

## Scenes

**intro** (chapter "The question"; 1 line; figure from frame 0)
- Frame 0: the bag with 4 red + 4 blue marbles, and the three kid cards with empty slots.
- On "one red and one blue": each kid's slots flash a ghost red + ghost blue (ghosts only, not a draw).
- On "above or below one in four": a big gauge/number line chip `1/4` in the centre-top with two arrows `above?` / `below?`
  (`\dfrac{1}{4}`, ≥ 72 px). Nothing indicates which side.

**question** (no chapter)
- Question card goes up at the START (during "Hi, I'm Vantee.") so the full question is on screen by ~8 s:
  "A bag has 4 red and 4 blue marbles. Amy, Ben and Cal each draw two marbles at random without replacement, in that order.
  What is the probability that each of them gets one red and one blue marble?" (≥ 48 px, top half). Bag + kids shrink under it.
- L2 Mark-sweep `4 red and 4 blue`. L3 Mark-sweep `each draw two` and `without replacement`; on "No marble goes back" a small
  tag `no putting back` with a crossed-out return arrow on the bag.
- L4 Mark-sweep `one red and one blue`.
- L5 choice row `(A) 1/8  (B) 64/343  (C) 8/35  (D) 12/35  (E) 4/7`, each chip lighting as it's read.

**asked** (no chapter)
- L1 each kid's slots show a ghost mixed pair with a green check; then one kid's pair turns red-red with a ✗ and all checks
  grey out: tag `one miss = fail`.
- L2 bag counter steps `8 → 6 → 4` under the kid names: `Amy: 8`, `Ben: 6`, `Cal: 4` (marbles in bag when each starts).
  Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row still visible.

**sol1-amy** (chapter "Solution 1: one kid at a time")
- L1 Amy's card highlights. Bag `4 red · 4 blue`.
- L2 tag `partner trick`. One marble leaves the bag into Amy's first slot: a **red** one. Label `any color`.
- L3 bag counter `3 red · 4 blue`, `7 left`. The 4 blue marbles glow; chip `4 of 7`.
- L4 ghost alternative: Amy's first slot shows blue instead (dashed ghost), the 4 red marbles glow, chip `4 of 7` again.
  Tag `same thing!`. Then the ghost fades back to red.
- L5 row `Amy: \dfrac{4}{7}` (panel row 1). A blue marble drops into Amy's 2nd slot → green check.

**sol1-ben-cal** (no chapter)
- L1 bag counter `3 red · 3 blue` (6 left). Ben highlights.
- L2 Ben's first marble drops in (say blue), counter `5 left`, the 3 red glow, chip `3 of 5`; row `Ben: \dfrac{3}{5}`.
  Red marble drops into Ben's 2nd slot, check.
- L3 counter `2 red · 2 blue` (4 left). Cal's first marble drops (red); `3 left`, the 2 blue glow, chip `2 of 3`.
- L4 row `Cal: \dfrac{2}{3}`. Blue drops in, check. Bag now shows `1 red · 1 blue` (don't comment; sol2 uses it).

**sol1-multiply** (no chapter)
- L1 a 7-box strip (or 7 tries) with 4 boxes green = Amy wins; then those 4 wins split into 5 parts with 3 lit = Ben too.
  Labels `4 out of 7`, `3 out of 5 of those`. (Area-model style: a rectangle 7 columns wide, 4 shaded; then 5 rows, 3 shaded,
  the double-shaded part = Amy AND Ben.) Keep it simple and readable.
- L2 tag `fraction of a fraction → multiply`.
- L3 row `\dfrac{4}{7} \times \dfrac{3}{5} \times \dfrac{2}{3}`.
- L4 rows `4 × 3 × 2 = 24` (top) and `7 × 5 × 3 = 105` (bottom) → `\dfrac{24}{105}`.
- L5 row `\dfrac{24}{105} = \dfrac{8}{35}` with a small `÷3` on top and bottom. Answer badge `8/35` + choice C chip lights
  success green; chime at the END of the line.

**sol1-guess** (no chapter)
- L1 the `1/4` hook chip returns; row `\dfrac{1}{4} = \dfrac{8}{32}`.
- L2 side by side `\dfrac{8}{35}` vs `\dfrac{8}{32}`: tops `8` both highlighted `same top`, bottoms `35 > 32` `bigger bottom`;
  result `\dfrac{8}{35} < \dfrac{1}{4}`, the `below` arrow lights. Optional pie picture: 8 slices of a 35-slice pie vs 8 of 32.

**sol2-patterns** (chapter "Solution 2: count color patterns")
- L1 the 8-spot strip appears (empty spots), marbles fly from the bag into spots in draw order.
- L2 brackets under spots: `Amy` 1–2, `Ben` 3–4, `Cal` 5–6, `left in bag` 7–8 (dashed).
- L3 marbles become plain red/blue dots; tag `pattern = which 4 spots are red`. Show one example pattern, e.g. R B B R R B R B.
- L4 red spots picked one at a time with counters `8`, `7`, `6`, `5` over the picks; row `8 × 7 × 6 × 5 = 1680`.
- L5 the same 4 red spots re-picked in another order (numbers on the spots shuffle) → `same pattern`; row
  `4 × 3 × 2 × 1 = 24` orders.
- L6 row `1680 ÷ 24 = 70` patterns; tag `each just as likely`.

**sol2-good** (no chapter)
- L1 each bracket needs `1 red + 1 blue`.
- L2 pairs 1–3 filled mixed (3 red + 3 blue used, counters `3 red, 3 blue used`), then pair 4 (`left in bag`) shows the 1 red
  + 1 blue that remain, check.
- L3 each pair toggles RB ↔ BR: `2 ways` under each of the 4 brackets.
- L4 row `2 × 2 × 2 × 2 = 16` good patterns.
- L5 row `\dfrac{16}{70} = \dfrac{8}{35}` (`÷2`), green check; small chime at line end.
- L6 tip chip: `Count all the good outcomes at once`.

**traps** (chapter "Common traps") — one red trap card per choice, the correct `8/35` small in a corner.
- L1 card **A 1/8**: the bag with a return arrow (marble going back). Tag `marbles put back`.
- L2 bag stays `4 red · 4 blue` (8), the other-color 4 glow: `4 of 8 = 1/2`.
- L3 row `\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18`; then the return arrow gets crossed out: `no marble goes back!`.
  Strike through the WHOLE row including `= 1/8`.
- L4 card **B 64/343**: row `\dfrac47 \times \dfrac47 \times \dfrac47` with `Amy's 4/7 for all 3 kids`.
- L5 rows `4 × 4 × 4 = 64`, `7 × 7 × 7 = 343` → `\dfrac{64}{343}`; then bag counter `8 → 6 → 4` flashes: `the bag shrinks!`.
- L6 card **D 12/35**: kid cards with Cal greyed out, `stopped after Ben`.
- L7 row `\dfrac47 \times \dfrac35 = \dfrac{12}{35}`; Cal's card lights back up red: `Cal needs a mixed pair too!`.
- L8 card **E 4/7**: only Amy's row `\dfrac47`; Ben and Cal cards with `?`.
- L9 habit card: `After each draw, update the bag.`

**variant** (chapter "Your turn: four kids")
- Bag with **5 red + 5 blue**, counter `5 red · 5 blue`; **four** kid cards with letters-free names `Kid 1`…`Kid 4`
  (never A–E), two empty slots each. Card: "A bag has 5 red and 5 blue marbles. Four kids each draw two at random without
  replacement, in order. What is the chance that every kid gets one red and one blue marble?"

**try2** pause card `<Countdown seconds={5}>`, variant card visible. Nothing that hints at 5/9, 8/63 before this ends.

**variant-answer** (chapter "Four kids: the answer")
- L1 Kid 1's first marble drops; counter `9 left`, 5 of the other color glow; row `Kid 1: \dfrac59`.
- L2 counter `4 red · 4 blue` → row `Kid 2: \dfrac47`; then `Kid 3: \dfrac35` (counter `3 · 3`), `Kid 4: \dfrac23` (`2 · 2`).
- L3 row `\dfrac59 \times \dfrac47 \times \dfrac35 \times \dfrac23`.
- L4 strike the pair of 5s (the 5 on top of 5/9 and the 5 on the bottom of 3/5) in one color, and the pair of 3s (the 3 on
  top of 3/5 and the 3 on the bottom of 2/3) in another; next row `= \dfrac{4 \times 2}{9 \times 7}`. Strike pairs only, never
  a lone term, so the row stays a true equation.
- L5 row `= \dfrac{8}{63}`, answer badge green; chime at line end.

**recap** (chapter "Recap")
- L1 card: three rows `\dfrac47 → \dfrac35 → \dfrac23` with the bag counters `8 · 6 · 4` beside them, title
  `Multiply one draw at a time, with the marbles left`.
- L2 card: `Partner trick: 1st marble any color, 2nd the other color` with a red-then-blue pair icon.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Spoken numbers per line (shown == said)
- intro: one red, one blue, 1/4. question L2: 4 red, 4 blue. L3: two. L5: 1/8, 64/343, 8/35, 12/35, 4/7.
- asked: L1 three kids; L2 two of eight, six, four.
- sol1-amy: L3 seven left, four blue; L4 four of seven; L5 4/7.
- sol1-ben-cal: L1 one red one blue taken, three red three blue left; L2 five left, three, 3/5; L3 two red two blue, three left,
  two; L4 2/3.
- sol1-multiply: L1 4 of 7, 3 of 5; L3 4/7 × 3/5 × 2/3; L4 4×3×2 = 24, 7×5×3 = 105; L5 24/105, ÷3, 8/35, C.
- sol1-guess: L1 1/4 = 8/32; L2 8/35, 1/4 (and 35 vs 32 on screen).
- sol2-patterns: L1 eight; L2 spots 1–2, 3–4, 5–6, last two; L3 four; L4 8×7×6×5 = 1680; L5 four, 4×3×2×1 = 24;
  L6 1680 ÷ 24 = 70.
- sol2-good: L2 three mixed pairs, three reds, three blues; L3 four pairs, two ways; L4 2×2×2×2 = 16; L5 16/70, ÷2, 8/35.
- traps: L1 1/8; L2 four in eight, 1/2; L3 1/2×1/2×1/2 = 1/8; L4 64/343, 4/7, three kids; L5 4×4×4 = 64, 7×7×7 = 343;
  L6 12/35; L7 4/7 × 3/5 = 12/35; L8 4/7.
- variant: L1 five red, five blue; L2 four kids, two each.
- variant-answer: L1 one marble, nine left, five, 5/9; L2 4 red 4 blue, 4/7, 3/5, 2/3; L3 the four-fraction product;
  L4 the struck 5s and 3s, (4×2)/(9×7); L5 8/63.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
- Chip `AMC 8 Practice`. Hook (96 px): `Above or below 1/4?` (the `1/4` in secondary purple).
- Figure: the bag with 4 red + 4 blue marbles, big, and three kid cards (Amy, Ben, Cal) each holding a red + blue pair with a
  `?` over them. Never show 8/35 or any choice value, no captions, no choice row.

## meta.json text
- **title** (69 chars): `AMC 8 Practice: Probability Without Replacement — Above or Below 1/4?`
- **description** line 1: `AMC 8 practice problem on probability without replacement: drawing marbles from a bag one person at a time, solved by multiplying the chances in order and by counting color patterns. (Level 5 of 5)`
  Then: `A bag has 4 red and 4 blue marbles. Amy, Ben and Cal each draw two. What's the chance every one of them gets one red and one blue?`
  `Guess first: above or below one in four? Vantee shows two ways to find it, every trap in the answer choices, and a bigger bag for you to try.`
  Then a blank line and the chapter lines from `tts.py`.
- **pinned_comment**: `A bag has 4 red and 4 blue marbles. Amy, Ben and Cal each draw two marbles at random without replacement, in that order. What is the probability that each of them gets one red and one blue marble? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_counting_template:c1-998"`, `"created": "2026-11-17"`, `"posts": []`.
