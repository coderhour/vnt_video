# Build brief: 2026-11-15-kids-next-to-adults

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-495` (difficulty 5). Answer **360, choice C**
(10 good seat patterns × 3! × 3! = 10 × 36). `narration.json` (60 lines) and `verify.py` are the contract: don't change maths or
meaning (reword only for TTS, and list it). `caption_digits` is on, and the product/equation lines have caption overrides in
`narration.json` `captions` (they use `×`, `÷`, `−`). Keep them. Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).
Hook pattern: **real-world setup** (one line of story, then the question). Intro = 20 spoken words, about 7 s.

The bank has **no figure**. Choices (letters fixed): A 36, B 288, C 360, D 432, E 720.

## Visual vocabulary (one meaning each, whole video)
- **Seat row**: 6 rounded-square seat tiles (movie-seat look: a seat back + cushion, light grey `#e9ecef`, 2 px `#cfd4da` outline),
  each 150 × 150, 24 px apart, centred: left edge x = 450 + i·174 (i = 0…5) for the main row, top at y ≈ 420. Seat numbers 1–6 under them
  (36 px grey) only in sol2 and traps (seat numbers matter there).
- **Adult** = primary green `#0cc281` token: a tall rounded person silhouette (head circle + body), letter **A** on the body (≥ 48 px).
- **Kid** = secondary violet `#7b61ff` token: a shorter silhouette, letter **K** on the body. Don't use "C" for kids on screen (C is also an answer letter).
- **Pattern chip** (for lists): a compact row of 6 (or 7) small rounded squares, 56 × 56, 8 px apart, green "A" / violet "K",
  white letters ≥ 36 px (the chips are labels of seats; keep them ≥ 36, the rest of the math ≥ 48).
- **Touch link**: when a kid is next to an adult, a short green arc/link between the two tiles. A **stuck kid** gets a red `#ef4343`
  ring + small red ✗ badge, and its neighbours flash red (both kids, or kid + the wall at the end).
- **Gaps diagram** (sol1, variant-answer): three green adult tokens spaced out, with 4 dashed slot boxes between/around them:
  left end slot, middle 1, middle 2, right end slot. Under each slot a cap tag: end slots `≤ 1` (red-ish outline), middle slots `≤ 2`.
  Layout: slot CENTRES at x ≈ 180, 640, 1100, 1560 (slot width 260 for middles, 180 for ends), adults at x ≈ 410, 870, 1330; y ≈ 330–480.
  Kids drop into slots as violet tokens (scale them to fit 2 in a middle slot).
- Correct answer: success green `#21c45d`; traps: error red.

## Scenes

**intro** (chapter "The question"; ≤ 8 s; figure on screen from frame 0)
- Frame 0: the 6-seat row (empty), like a cinema row (a soft dark screen bar at the top, y 120–180, optional).
- L1 on "three adults" three green adult tokens slide in from the left to wait beside the row; on "three kids" three violet kid
  tokens slide in (not seated yet: they stand in a queue under the row, y ≈ 650).
- L2 one kid token hops into an end seat, a green adult hops in beside it, a green touch link draws ("a grown-up beside them").
  Then a big `How many ways?` chip. Never show a count, and never seat all six.

**question** (no chapter)
- The question card goes up at the START of this scene (during the name line) so the full question is on screen by about 8 s:
  "Three adults and three children sit in a row of 6 seats. Every child must sit next to at least one adult. How many ways can
  the six people sit?" (≥ 48 px, x 120–1800, top half). The seat row shrinks to sit under it (scale ~0.7).
- L2–L3 Mark-sweep `3 adults`, `3 children`, `6 seats` on L2; `next to at least one adult` on L3.
- L4 choice row `(A) 36  (B) 288  (C) 360  (D) 432  (E) 720` (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter)
- L1 a kid token in a middle seat with an adult on its left (green link), then adult on its right (link), then both: three mini
  rows side by side, label "left, right, or both".
- L2 a kid in seat 1: the wall side gets a grey "no seat" hatch; its only neighbour turns green (adult). Tag "end seat: 1 neighbour".
- L3 two kid tokens swap places in a seated row (they arc past each other), tag `new way!`. Give the tokens tiny name
  initials or distinct hair colours so the swap is visible. Goal card "Count every way" (green outline). Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-gaps** (chapter "Solution 1: adults first, kids in the gaps")
- L1 title chip "Step 1: the pattern. Step 2: the people." One pattern chip example appears (A K A K K A, any valid one) with the
  letters only (no real people).
- L2 tag `pattern = which seats are A and which are K`; a small "people later" chip greyed out on the right.
- L3 Gaps diagram: the three adults appear, then the 4 dashed slots draw in order: left end, middle, middle, right end; labels
  `end`, `middle`, `middle`, `end`.
- L4 two kids drop into the LEFT end slot: the outer kid gets the red stuck ring (its neighbours are the wall and a kid). Kids fly
  out; the slot's cap tag `≤ 1` stamps in.
- L5 two kids drop into middle 1: green links from each kid to its adult. Tag ✓.
- L6 a third kid joins middle 1: the centre kid turns red (stuck). The third kid leaves; middle caps `≤ 2` stamp in.
  Final state for the scene: the diagram with caps `≤1 · ≤2 · ≤2 · ≤1`.

**sol1-count** (no chapter)
- The diagram moves to the top (scale 0.6, y 140–300). Below it, a 4-column list, one column per case, each with its header:
  `no ends` | `left end` | `right end` | `both ends`. Each listed case is a gap-split tag `(left, mid, mid, right)` like `0 · 2 · 1 · 0`
  AND its pattern chip under it (e.g. `0·2·1·0` → A K K A K A). Build one entry per spoken split, never pre-fill.
- L1 three kid tokens wait beside the diagram; the column headers appear.
- L2 column 1: `0·2·1·0` (A K K A K A) and `0·1·2·0` (A K A K K A); badge `2`.
- L3 column 2: `1·2·0·0` (K A K K A A), `1·1·1·0` (K A K A K A), `1·0·2·0` (K A A K K A); badge `3`.
- L4 column 3 mirrors column 2: `0·2·0·1` (A K K A A K), `0·1·1·1` (A K A K A K), `0·0·2·1` (A A K K A K); badge `3`.
- L5 column 4: `1·1·0·1` (K A K A A K), `1·0·1·1` (K A A K A K); badge `2`.
- L6 sum row `2 + 3 + 3 + 2 = 10` (≥ 56 px), `10 patterns` boxed. (All 10 must match verify.py's `good6` list; they do.)

**sol1-fill** (no chapter)
- L1 one pattern chip enlarged to a real seat row (e.g. K A K A K A) with empty tokens.
- L2 three distinct adults (tiny initials or colours) fill the 3 adult seats: show `3 × 2 × 1 = 6` with each factor lighting as a
  seat is filled ("3 choices for the first adult seat, 2 for the next, 1 left").
- L3 the kids fill the kid seats the same way: `3 × 2 × 1 = 6`.
- L4 row `6 × 6 = 36` "ways per pattern".
- L5 row `10 × 36 = 360` → `360` in success green + chime at the END of the line; the (C) 360 chip lights green.

**sol2** (chapter "Solution 2: count the broken patterns")
- Seat numbers 1–6 visible on a reference row at the top.
- L1 two boxes: `all patterns` and `broken` with a minus sign between, `good = all − broken`.
- L2 row `\dfrac{6 \times 5 \times 4}{3 \times 2 \times 1}` (≥ 48 px digits; use `\dfrac`). Show the reason chip: "pick seats for the kids, order doesn't matter".
- L3 `= \dfrac{120}{6} = 20` (show the 120/6 step), `20 patterns`.
- L4 broken type 1 picture: K K at seat 1–2, the outer kid red-ringed. L5 type 2: K K K, middle kid red-ringed.
- L6 group 1 list: `K K K A A A`, `K K A K A A`, `K K A A K A`, `K K A A A K` (the third K steps through seats 3, 4, 5, 6 dot by dot), badge `4`.
- L7 group 2, the mirror: `A A A K K K`, `A A K A K K`, `A K A A K K`, `K A A A K K`, badge `4`.
- L8 group 3: `A K K K A A` (seats 2–4) and `A A K K K A` (seats 3–5), badge `2`.
- L9 a quick overlap check: a "K K … K K" chip needing 4 kids, crossed out, tag `only 3 kids`.
- L10 row `20 − 10 = 10` then `10 × 36 = 360` ✓ + chime at the end of the line.
- L11 card "Few broken cases, easy to name → count the complement" (green outline).

**traps** (chapter "Common traps")
- Choice row at the top, every wrong chip red-outlined; each trap lights its own chip.
- L1–L2 chip A `36`: one pattern chip `K A K A K A` with `× 36`, then the 10-pattern stack from sol1-count fanning out behind it
  with `10 × 36` (the 360 itself need not show again).
- L3 chip B `288`: the four `K K K` blocks: seats 1–3, 2–4, 3–5, 4–6 as four chips; the two end ones (1–3, 4–6) get a yellow
  "already in group 1 / group 2" tag.
- L4 row `4 + 4 + 4 = 12` broken ✗ (red) next to the true `4 + 4 + 2 = 10` ✓.
- L5 row `20 − 12 = 8`, `8 × 36 = 288`.
- L6 chip D `432`: a `A K K K A A` chip whose middle kid's red ring is missing ("only checked the ends").
- L7 rows `20 − 8 = 12`, `12 × 36 = 432`.
- L8 chip E `720`: six tokens shuffling freely, row `6 × 5 × 4 × 3 × 2 × 1 = 720`, tag "no rule".
- L9 habit card: "1. pattern  2. check the rule  3. fill the people".

**variant** (chapter "Your turn: four kids")
- Question card: "3 adults and 4 children sit in a row of 7 seats. Every child must sit next to at least one adult. How many
  ways can they sit?" (no choices), a 7-seat row under it. Emphasise `4 children` and `7 seats` (Mark sweep on L1).
**try2** pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer** (chapter "Four kids: the answer")
- L1 the gaps diagram again with caps `≤1 · ≤2 · ≤2 · ≤1`, 4 violet kid tokens waiting.
- L2 `0·2·2·0` (A K K A K K A), badge `1`.
- L3 left end: `1·1·2·0` (K A K A K K A), `1·2·1·0` (K A K K A K A); right end: `0·1·2·1` (A K A K K A K), `0·2·1·1` (A K K A K A K); badge `2 + 2 = 4`.
- L4 both ends: `1·0·2·1` (K A A K K A K), `1·1·1·1` (K A K A K A K), `1·2·0·1` (K A K K A A K); badge `3`.
- L5 row `1 + 4 + 3 = 8` patterns.
- L6 rows `3 × 2 × 1 = 6` (adults) and `4 × 3 × 2 × 1 = 24` (kids).
- L7 row `8 × 6 × 24 = 1152` (show `8 × 144` as the in-between beat), then `1,152` in success green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Plan the pattern of seats first." (mini pattern chip).
- L2 card row 2: "Check the rule on the pattern, then × the ways to fill it." (mini `10 × 36` without the result is fine, or `patterns × fills`).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Save me a seat!" />` (0-based line index 2).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Every kid by an adult?"** Figure: the 6-seat movie row, big, with 3 green adult and 3 violet kid
tokens in the valid order A K K A K A, green touch links, and one red-ringed stuck kid ghost hovering above
seat 1 with a red ✗ (shows the rule, not the count). Never 360, 10, 36 or any choice value; no captions, no choice row.

## meta.json text (step 7)
- **title** (67 chars): `AMC 8 Practice: Counting Seating Arrangements — Kids Next to Adults`
- **description**:
  ```
  AMC 8 practice problem on counting seating arrangements with a rule, solved by placing the adults first and by counting the broken patterns. (Level 5 of 5)
  Three adults and three children sit in a row of 6 seats, and every child must sit next to an adult. How many ways can they sit?
  Vantee plans the pattern of adult and kid seats first, puts the kids into the gaps between the adults, then fills in the people. Then try four kids yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `Three adults and three children sit in a row of 6 seats. Every child must sit next to at least one adult. How many ways can the six people sit?\n(A) 36  (B) 288  (C) 360  (D) 432  (E) 720\n\nComment your answer before you watch the solution!`
