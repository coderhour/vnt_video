# Build brief: 2026-11-17-product-of-three-2310

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-145` (difficulty 5). Answer **25, choice C**.
Variant (30030 into three factors) answer **90**. `narration.json` (52 lines) and `verify.py` are the contract: don't change maths
or meaning (reword only for TTS, and list every reworded line). `caption_digits` is on (no caption overrides yet; if a
caption needs one, e.g. "three-one-one" → "3-1-1", add it under `captions`).
Line numbers are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860. No figure in the bank.

Choices (letters fixed): A 10, B 15, C 25, D 60, E 150.

Hook pattern: **which is bigger / guess first** (two factors vs three factors). It is paid off in scene `hook`
(three factors: 25, two factors: 15). Don't link the two-factor 15 to choice B anywhere; they are separate facts.

## Global rules
- Never show 25 as a count/result before `sol1-count` L6. Never show 90 (or 15 + 60 + 15) before `variant-answer` L6;
  the shape counts 15, 60, 15 appear only on the variant-answer lines that say them.
- Never show the two-factor count 15 before `hook` L2 (intro cards show "?").
- No live counters sweeping through choice values (10, 15, 25, 60, 150). Tallies step only to the values said.
- No 2^5 / 3^5 exponent notation and no "C(5,2)" / "!" notation: write `3 × 3 × 3 × 3 × 3 = 243`, `5 × 4 ÷ 2 = 10`.
  Use `\dfrac` if a fraction is shown (prefer `÷`). Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- Do not show the 25 triples as numbers (the voice never says them); groups are shown as prime dots.
- Do not show 1155 (the voice divides by ten directly).

## Colors (one meaning each, whole video)
- Prime "dot" = 64 px circle, digit inside (white, bold, ≥ 34 px; "11"/"13" fit): **2** blue #3c83f6, **3** violet #7b61ff,
  **5** amber #f59f0a, **7** teal #14b8a6, **11** pink #ec4899, **13** (variant only) slate #64748b.
- A **group** = a rounded pill/capsule outline around its dots (grey #333 at 40%, 4 px). A factor = one group.
- Loners (groups of one) get a small "alone" tag in the shape scenes.
- Traps red #ef4343, answer success green #21c45d, primary #0cc281 for "counts" badges, choice chips standard.

## Figure P: the prime row (sol1-primes L4 onward, sol1-groups, sol1-shapes, sol1-count, recap, Thumb)
Five dots `2 3 5 7 11` in one row, centers x = 560, 700, 840, 980, 1120 (step 140), y = 300, with `2310 =` (72 px) to the
left (right edge x ≈ 470). Shape panels below (y ≈ 420–820).

## Figure B: three boxes (sol2, hook, traps E)
Three open-top boxes 300×220, left edges x = 180, 560, 940, top y = 260, labels under them (48 px): "1st", "2nd", "3rd"
("factor" written once above: "the 3 factors"). Right panel x ≈ 1300–1860 for KaTeX rows. Primes drop into boxes as dots
(stack inside, 2 per row). In `hook` only the first two boxes are used (third fades).

## Scenes

**intro** (chapter "The question", ONE line, 15 words, ≤ 8 s). Frame 0: the question card is ALREADY on screen across the
top (prompt ≥ 48 px, exactly the bank prompt: "In how many ways can 2310 be written as a product of three whole numbers, each
greater than 1? The order does not matter, so 2 × 3 × 385 and 3 × 2 × 385 count once." + choice chips A–E). Below it, two big
cards side by side: **"2 factors"** with `2310 = ? × ?` and **"3 factors"** with `2310 = ? × ? × ?`, each with a big "?"
ways badge. On "two factors" the left card pulses, on "three factors" the right; on "Pick one!" both wobble. No numbers
besides 2310.

**question** (question card stays; the two cards shrink into a small corner pair "2 or 3?" that stays until `hook`)
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep "product of three whole numbers" and "each greater than 1".
- L3 Mark-sweep the example; the example `2 × 3 × 385` pops below, then its 3 tiles shuffle to `3 × 2 × 385` and
  `385 × 2 × 3` with an "= same way, counts once" tag.
- L4 choice chips pulse as read (10, 15, 25, 60, 150).

**asked** (question card shrinks to a top strip)
- L1 row `2310 × 1 × 1` with each `1` struck in red and a red ✗ "no 1s" (strike the whole row: it is not a valid way).
- L2 the three tiles `2`, `3`, `385` shuffle once more inside a green bracket labelled "1 set of 3 = 1 way".

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-primes** (chapter "Solution 1: split the primes")
- L1 a factor tree starts: `2310` at top center (72 px); chip "primes = building blocks".
- L2 branch `2310 = 10 × 231`, and `10` branches to `2 × 5` (blue 2, amber 5 dots). Small note "ends in 0 → ÷ 10".
- L3 `231` branches to `3 × 77` (violet 3), and `77` branches to `7 × 11` (teal 7, pink 11).
- L4 the five leaf dots fly up into Figure P: `2310 = 2 × 3 × 5 × 7 × 11` (KaTeX row under the dots, colored), chip
  "5 different primes". Keep Figure P from here on.

**sol1-groups**
- L1 three empty capsules (the 3 factors) appear below Figure P at y ≈ 560: x centers 560, 900, 1300; label "3 factors".
  Arrow from each dot to "exactly one capsule".
- L2 the example: dot 2 into capsule 1, dot 3 into capsule 2, dots 5, 7, 11 into capsule 3; under capsule 3 the row
  `5 × 7 × 11 = 385` on "five times seven times eleven", tag "team up" on "Those three team up". Under capsules 1, 2: `2`, `3`.
- L3 tag row "5 primes → 3 groups"; then capsule 1 empties for a moment (dot 2 lifts out) and shows `= 1` in red ✗
  "empty → factor is 1"; dot 2 drops back.

**sol1-shapes**
- L1 caption chip "5 primes · 3 groups · ≥ 1 each".
- L2 two shape cards: **3 + 1 + 1** (three slots in one capsule, two single capsules, drawn as grey placeholder dots) and
  **2 + 2 + 1**. Each card appears as its shape is said.
- L3 a third card **4 + 1 + ?** : four slots + one slot + an empty capsule with a red ✗ "too few left"; a small
  ghost **5 + ? + ?** (two empty capsules) beside it, also ✗.
  The card is struck (red line through the whole card, including its label).

**sol1-count** (two panels: left = 3+1+1, right = 2+2+1)
- L1 left panel title "3 + 1 + 1": the two loner capsules glow, the 3-capsule labelled "team".
- L2 a 5 × 5 grid of loner picks (rows "1st loner", columns "2nd loner", headers = the 5 colored dots); diagonal cells blank;
  20 cells fill on "five times four" (row `5 × 4 = 20`); on "divided by two" each mirror cell (below the diagonal) fades,
  row `20 ÷ 2 = 10`; badge "10 ways" on "Ten ways!".
- L3 right panel title "2 + 2 + 1": the 5 dots in a row, each lighting in turn as the loner → `5` choices.
- L4 example with loner **2**: the remaining dots `3 5 7 11`; the smallest (3) draws a line to each partner in turn:
  `3·5 | 7·11`, `3·7 | 5·11`, `3·11 | 5·7` (three small group cards) → `3` choices; "the last two pair up" closes each card.
- L5 row `5 × 3 = 15`; badge "15 ways".
- L6 row `10 + 15 = 25` → reveal (the one strong motion beat), Answer badge "C", chime at the END of the line.

**sol2** (chapter "Solution 2: primes pick boxes"; Figure B)
- L1 the three boxes "1st / 2nd / 3rd" appear.
- L2 the five dots hover above; each in turn shows a "3 choices" tag; row `3 × 3 × 3 × 3 × 3 = 243`.
- L3 three mini pictures: all five dots in box 1 / box 2 / box 3 (the other two boxes red "empty"); row `3` labelled
  "one box only".
- L4 the three pairs of boxes as mini pictures: (1st, 2nd), (1st, 3rd), (2nd, 3rd) → `3` pairs; each dot shows "2 choices".
- L5 rows `2 × 2 × 2 × 2 × 2 = 32`, `32 − 2 = 30` (the 2 = "all in one box", drawn as two greyed mini pictures),
  `3 × 30 = 90`.
- L6 row `243 − 3 − 90 = 150`; chip "150 ordered lists".
- L7 example in boxes: 2 | 3 | 5·7·11 (box labels `2`, `3`, `385`); note "never equal: no shared prime".
- L8 six rows of the same three tiles in all orders (`2, 3, 385`; `2, 385, 3`; `3, 2, 385`; `3, 385, 2`; `385, 2, 3`;
  `385, 3, 2`), counter `3 × 2 × 1 = 6`; then row `150 ÷ 6 = 25` with green ✓ "same as Solution 1".
- L9 small "when?" card: "many shapes → boxes count them all at once".

**hook** (no chapter; the corner "2 or 3?" pair grows back to the two intro cards)
- L1 the third box fades; two boxes; row `2 × 2 × 2 × 2 × 2 = 32` (already derived in sol2 L5), then `32 − 2 = 30`
  (the 2 = all dots in one box, the other box empty).
- L2 row `30 ÷ 2 = 15`; the "2 factors" card's "?" becomes **15**, the "3 factors" card's "?" becomes **25**; a green crown /
  "wins" tag on the 3-factor card; scoreboard `25 > 15`. Soft chime at END.

**traps** (chapter "Common traps"; one red card per line, choice chip on the left)
- L1 card A (10): the 3+1+1 shape card alone with "10 ways"; the 2+2+1 card greyed with "forgot" → `10` ✗.
- L2 card B (15): the 2+2+1 card alone with "15 ways"; the 3+1+1 card greyed → `15` ✗. Small row `10 + 15 = 25` ✓ under both.
- L3 card D (60): row `10 × 6 = 60` ("3+1+1 splits × 6 orders") ✗.
- L4 card E (150): Figure B mini; `150` in red with tag "orders still counted" ✗; beside it, in green, the fix
  `150 ÷ 6 = 25` ✓ (no struck rows needed).
- L5 habit card: "List every shape → count groups of primes, not numbers".

**variant** (chapter "Your turn: thirty thousand thirty")
- L1 row `2310 × 13 = 30030`, the pink-11 row of dots gains a slate **13** dot: `30030 = 2 × 3 × 5 × 7 × 11 × 13`.
  (The prime list is fine to show: the voice says "the next prime, thirteen" and multiplies by it.)
- L2 card "In how many ways can 30030 be written as a product of three whole numbers, each greater than 1? (order doesn't
  matter)". No choices.

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (six dots on top; three shape cards below)
- L1 three shape cards appear as said: **4 + 1 + 1**, **3 + 2 + 1**, **2 + 2 + 2** (placeholder slots).
- L2 under 4+1+1: row `6 × 5 ÷ 2 = 15` (two loners), badge "15".
- L3 under 3+2+1: "loner: 6 choices"; "pair from the other 5".
- L4 rows `5 × 4 ÷ 2 = 10`, `6 × 10 = 60`, badge "60"; then under 2+2+2: dot 2 draws lines to its 5 possible partners,
  "5 ways".
- L5 "smallest left picks a partner: 3 ways" (example: with 2·3 paired, dot 5 draws lines to 7, 11, 13); row `5 × 3 = 15`, badge "15".
- L6 row `15 + 60 + 15 = 90` reveal, chime at END of the line.

**recap** (chapter "Recap")
- L1 Figure P with arrows from each dot into one of three capsules: "each prime → exactly one factor".
- L2 flow row "all different primes → split into groups → count the splits (not numbers)".
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go split some primes!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"2 factors or 3?"** ("or 3?" in violet/red accent). Figure: big `2310` with the five
colored prime dots `2 3 5 7 11` under it, and two small card outlines "? × ?" and "? × ? × ?" with "?" badges. No 25, no 15,
no choices, no captions.

## meta.json text
- title: `AMC 8 Practice: 2310 as a Product of Three Factors — Two or Three?` (66 chars)
- description line 1: `AMC 8 practice problem on writing 2310 as a product of three whole numbers, solved by splitting its prime factors into groups and by letting each prime pick a box. (Level 5 of 5)`
- description lines 2–4:
  `Can 2310 be split into two factors in more ways, or into three? Make your guess first.`
  `Vantee breaks 2310 into primes, counts the ways to group them, checks the count a second way, and explains every wrong choice.`
  `Then try the variant: the same question for 30030.`
  (then a blank line and the chapter lines from tts.py)
- pinned_comment: `In how many ways can 2310 be written as a product of three whole numbers, each greater than 1, if order doesn't matter? 10, 15, 25, 60 or 150? Comment your answer before you watch the solution!`
