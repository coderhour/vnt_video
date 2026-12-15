# Build brief: 2026-12-15-balance-tips-left

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-129` (difficulty 5, counting). Answer **223**
(third choice, C, index 2). Variant (weights 1, 2, 4, 8 g; left pan heavier AND left holds at least as many weights) answer **35**.
`narration.json` (49 lines; the "asked" scene is left out on purpose for length: question L4 highlights both conditions instead) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin hint was `2026-12-01-plus-minus-boxes` (plus/minus signs, AMC 8): only loosely related (each item gets a sign
or is "off"), NOT the same problem. Keep visuals different anyway: no sign boxes, no number line of sums.
No existing balance / powers-of-3 weights video found (grepped narration.json and meta titles).

Bank prompt (verbatim on the question card): "A balance has six weights of \(1, 3, 9, 27, 81\) and \(243\) grams. Each
weight is put on the left pan, put on the right pan, or left off. In how many of these placements is the left pan heavier
than the right pan and also holding more weights than the right pan?"
Choices (in this order, lettered A–E): 141, 182, 223, 264, 364.

Hook pattern: **direct challenge** ("Odette bets you can't crack her six-weight balance puzzle. Can you?"). Odette is a
hook-only character (the bank prompt names nobody): show a small name tag "Odette" on the balance stand in the intro only.
The hook makes no size claim, rules out no choice and names no method.

## Shared visual: the balance
A flat-style balance, center stage: a stand, a beam, two pans hanging from it (left pan ≈ x 560, right pan ≈ x 1360,
pans ≈ 300 px wide). Six weights as labelled blocks "1 g", "3 g", "9 g", "27 g", "81 g", "243 g". **Not to scale**: block
sizes grow gently (width 70 → 150 px, linear in the index, not in the mass), so no block looks 243× another. Weights that
are "off" sit on a shelf/tray under the stand. A tilt is ±8° max. Reuse a smaller copy (scale ≈ 0.55, top-left) in the
solution scenes. Color: the heaviest weight used gets primary green `#0cc281` outline; small weights grey; left-pan count
chips in purple `#7b61ff`.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s: both appear on question L1 ("Hi, I'm Vantee.", ~5 s).
- Never show 223, a ✓ on choice C, the table's total row, "82 ties" or "141" before sol1-table L5. The column values
  1, 2, 6, 17, 50, 147 appear only on the lines that say them.
- Pre-pause scenes (intro, question, try1) show only the prompt, the balance and the choices: no "heaviest decides",
  no 40 < 81, no 364, no ties.
- Never show the variant answer 35, the 40 or the 5 bad ones before variant-answer; the variant card and try2 show only the
  variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers; nothing else new appears. Every spoken result
  stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`). One equation
  per row, no chained equations (write `27 + 7 = 34` and `34 ÷ 2 = 17` only if both are said; otherwise the row is
  `\dfrac{27 + 7}{2} = 17`).
- Answer reveals (sol1-table L5, variant-answer L6): chime at the END of the line; the answer line is its own caption.
- Trap cards red `#ef4343`; correct counts success `#21c45d`.

## Scenes

### intro (chapter "The question"), 1 line
Frame 0: the balance, big, level, with all six weights on the shelf and the "Odette" tag. During the line the 27 g block
lands on the left pan and the beam tips left (a playful wobble, then settles tilted left) and a "Can you?" pill pops on "Can you?". Numbers on screen: the weight labels
1, 3, 9, 27, 81, 243 only.

### question, 5 lines
L1: balance shrinks to the left half; the full prompt card appears on the right with the A–E choice row under it
(141, 182, 223, 264, 364). L2: highlight the weights in the prompt and pulse each block as it's named. L3: one weight
(the 9 g) demonstrates: left pan → right pan → shelf. L4: highlight "left pan heavier" and "holding more weights" in the prompt
(two separate highlights, the second on "more weights"). L5: each choice chip pulses as it's read.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible.

### sol1-key (chapter "Solution 1: the heaviest weight decides"), 3 lines
- L1: blocks 1, 3, 9, 27 slide onto the right pan, 81 alone on the left; row `1 + 3 + 9 + 27 = 40`. Numbers: 81, 1, 3, 9, 27, 40.
- L2: the beam tips LEFT (81 side down); row `40 < 81`. Then a rule card: "Each weight > all the smaller ones together".
  Numbers: 40, 81.
- L3: aha beat: shuffle the small weights around (2 quick random placements) while the 81 stays left: the beam stays
  tipped left each time. No new numbers.

### sol1-setup, 2 lines
- L1: the heaviest used weight (green outline) on the left pan; a purple "+1" count chip on the left pan.
- L2: a rule row: "small weights: right count ≤ left count" (use ≤, and the words "tie OK"). No numbers.

### sol1-small, 3 lines
A table on the right, header `heaviest used | placements of the smaller ones | good`. Rows appear as said.
- L1: row `1 g | — | 1`. Numbers: 1.
- L2: row `3 g`: three mini pictures of the 1 g block: left ✓, off ✓, right (✗, tag "1 weight each: not more"; never the word "tie" here); good = 2. Numbers: 3, 1, 2.
- L3: row `9 g`: a 3×3 grid of the 9 placements of {1 g, 3 g} (L/R/off for each). Ties highlighted in amber: both off,
  (1 left, 3 right), (1 right, 3 left). Numbers: 9, 3.

### sol1-swap, 2 lines
- L1: the 6 non-tie cells pair up with arrows (each with its pan-swapped twin); the strong motion beat: cells flip L↔R.
  No new numbers (6 is said: show "6 not ties"). Numbers: 6.
- L2: rows `6 ÷ 2 = 3` and `3 + 3 = 6`; table row `9 g` gets good = 6. Numbers: 3, 6.

### sol1-ties, 4 lines
- L1: formula card `good = \dfrac{\text{total} + \text{ties}}{2}`, with a check line `\dfrac{9 + 3}{2} = 6`. Numbers: 2 (and 9, 3, 6
  already on screen; fine as a check, say nothing new). Keep the formula card visible through sol1-table.
- L2: "3 small weights" ties: `all off: 1`, `one on each pan: 3 × 2 = 6`, total `1 + 6 = 7`. Numbers: 3, 1, 2, 6, 7.
- L3: "4 small weights": `1`, `4 × 3 = 12`, `two on each pan: 6`, `1 + 12 + 6 = 19`. Numbers: 4, 1, 3, 12, 6, 19.
- L4: "5 small weights": `1`, `5 × 4 = 20`, `10 × 3 = 30` (small labels: "10 ways to pick the left pair", "3 ways to pick
  the right pair"), `1 + 20 + 30 = 51`. Numbers: 5, 1, 4, 20, 10, 3, 30, 51.

### sol1-table, 5 lines
- L1: row `27 g`: `\dfrac{27 + 7}{2} = 17`. Numbers: 27, 7, 2, 17.
- L2: row `81 g`: `\dfrac{81 + 19}{2} = 50`. Numbers: 81, 19, 2, 50.
- L3: row `243 g`: `\dfrac{243 + 51}{2} = 147`. Numbers: 243, 51, 2, 147.
- L4: the good column highlights top to bottom: 1, 2, 6, 17, 50, 147; a "total" cell with "?" (no number). Numbers: those six.
- L5: total cell becomes **223** (green), choice C chip ✓ (strong motion beat), chime at line end. Numbers: 223.

### sol2 (chapter "Solution 2: all the swaps at once"), 5 lines
- L1: row `1 + 3 + 9 + … + 243 = 364` (all placements that tip left). Numbers: 1, 3, 9, 243, 364.
- L2: the table (small copy) gets a "ties" column filled top to bottom 1, 1, 3, 7, 19, 51 (the 1 g row: nothing to place,
  0 vs 0; the 3 g row: the 1 g off), then row `1 + 1 + 3 + 7 + 19 + 51 = 82`. Numbers: 1, 3, 7, 19, 51, 82.
- L3: bar of 364 split into an amber "82 ties" part and a 282 part, which then splits into two equal halves "141" / "141"
  (left ahead / right ahead), with the swap arrow between them. Rows `364 − 82 = 282`, `282 ÷ 2 = 141`. Numbers: 282, 141.
- L4: row `141 + 82 = 223` (the 141 "left ahead" half + the ties). Numbers: 141, 82, 223.
- L5: "When to use it" pill: "Swapping sides pairs up the cases → count the ties, halve the rest". No numbers.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, headed by its letter and value.
- L1–L2 (A, 141): L1 row "141 = left-ahead pile only", tag "no ties". Numbers: 141. L2: the "+1" chip on the left pan
  flashes as "forgotten" (icon only, no new number).
- L3–L4 (B, 182): L3 row "half of 364 = 182". Numbers: 182, 364. L4: the tie
  segment of the bar slides to the left side; tag "ties count for the left". No numbers.
- L5 (D, 264): `\dfrac{364 + 2 × 82}{2} = 264`, tag "ties counted twice". Numbers: 264, 364, 2, 82.
- L6 (E, 364): `364` with tag "any weight count", the count condition struck. Numbers: 364.

### variant (chapter "Your turn: four weights"), 2 lines
New balance with blocks 1 g, 2 g, 4 g, 8 g (gentle sizes, not to scale). L1 numbers: 1, 2, 4, 8.
L2: question card: "Left pan heavier, AND at least as many weights as the right. How many placements?" (≥ in words).

### try2 (pause, hold 5)
PauseCard over the variant card, countdown 5.

### variant-answer (chapter "Four weights: the answer"), 6 lines
- L1: `1 + 2 + 4 = 7`, `7 < 8`. Numbers: 8, 1, 2, 4, 7.
- L2: `1 + 3 + 9 + 27 = 40`. Numbers: 1, 3, 9, 27, 40.
- L3: red "bad" card: 4 g on the left, 1 g and 2 g on the right (2 vs 1 weights); `1 way`. Numbers: 4, 1, 2.
- L4: 8 g on the left: three mini pictures (two of 1/2/4 on the right, third on the shelf) `3 ways`, and one picture with
  all three on the right `1 way`. Numbers: 8, 2, 3, 1.
- L5: row `40 − 5` (no result yet). Numbers: 40, 5.
- L6: `= 35`, green badge, chime at line end. Numbers: 35.

### recap (chapter "Recap"), 3 lines
- L1: card "When each weight beats all the smaller ones together, the heaviest one decides." No numbers.
- L2: card "Swap the sides for the rest, and count the ties on their own." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep your balance, and keep exploring!" />`.

## TTS notes
- "left ahead" / "right ahead" are said as plain words; if `--check` drops "ahead", reword to "left in front".
- Line sol1-table L4 ends in "…" as a lead-in; the answer is its own line.

## Titles (5 title + thumb-hook pairs)
1. **Six Weights on a Balance: How Many Ways? | AMC 10 Counting** (58) + thumb "Heavier AND More?" ← picked
2. Odette's Balance Dare: Tip It Left | AMC 10 Counting (52) + thumb "Count Every Tilt"
3. 1, 3, 9, 27, 81, 243 Grams on a Balance | AMC 10 Counting (57) + thumb "Which Way Tips?"
4. Heavier AND More Weights: Count Them | AMC 10 Counting (54) + thumb "6 Weights, 2 Pans"
5. The 243-Gram Balance Puzzle | AMC 10 Counting (45) + thumb "Tip It Left?"
Pick 1 over 3: "six weights" + "balance" is what a parent types, and it reads in ~40 chars; 3's digit string is a smear on phones.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Heavier AND More?"** (one ALL-CAPS word). Figure: the balance tipped left, big, with
labelled blocks on both pans (e.g. 243 g + 1 g on the left, 81 g + 27 g + 9 g on the right — left is heavier but has FEWER
weights, which shows the tension) and the 3 g on the shelf. Never 223, no choice row, no table.
