# Build brief: 2026-12-28-sum-ties-product-under-10000

Question `amc_practice_amc10_number_theory_template:c4-079` (AMC 10, level 4). Answer **C = 28** (index 2). Variant (below 1000, product = sum + 1) answer **8**: 23, 32 and the six orders of 1, 2, 4.
Parent: `2026-11-19-digit-product-equals-sum` (four-digit numbers only, AMC 8, answer 12). Reuse its `parts.tsx`, `kit.tsx` and tiles.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, content above y ~ 860 and inside x 40-1880, text >= 48 px (KaTeX >= 56;
several parent tags are 36-46 px: enlarge them), badge **"AMC 10-style · Level 4"**, both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many positive integers less than \(10000\) have the sum of their digits equal to the product of their digits?"
Choices: A \(16\), B \(19\), C \(28\), D \(40\), E \(46\).

## What differs from the parent
- All lengths 1 to 4 count: 9 + 1 + 6 + 12 = 28. The parent's 12 is only the last part here, never the answer.
- Scenes `sol1-one`, `sol1-two`, `sol1-three`, `sol1-count`, all of `sol2`, the variant and the traps A, B, D, E are new. The parent's `List` scene is not used; its `Place` scene moves into `sol1-count`.
- `sol1-four` L1-L8 = parent's `sol1-test` L0-L7 word for word (line index + 1). `sol1-one` L0 and `sol1-two` L0 = parent's `sol1-bound` L0 and L1.
- LEFTOVERS to remove: choices 4, 6, 12, 18, 24; "Choice C" beside 12; "four-digit" in the question card; "4-digit number" on the goal card; 24? and the pencil in the intro; `12 + 6 = 18`; five-digit tiles, 40 as the variant answer; "AMC 8".

## Not on screen too early
- No length tally (9, 1, 6, 12) before its line. From `sol1-one` on, a tally strip at y ~ 770 has four slots "1 digit | 2 digits | 3 digits | 4 digits"; each fills only when its count is spoken: 9 (sol1-one L2), 1 (sol1-two L3), 6 (sol1-three L3), 12 (sol1-count L2 "twelve numbers").
- The strip itself first appears at sol1-one L1: before the pause nothing may hint that one-digit numbers count (trap B).
- Tiles in question, asked L1, try1 and Thumb: do not draw a fixed count of four blanks (that says "four-digit"); use two result boxes, "digits added = ?" and "digits multiplied = ?".
- 28, or a tick on C, not before sol1-count L3 (L2 shows `9 + 1 + 6 + 12 = ?`).
- 1, 2, 3 as a working set not before sol1-three L3; 1, 1, 2, 4 not before sol1-four L8.
- 23, 32, 124 not before their variant-answer lines; 8 as the total not before L6 (L5 shows `2 + 6 = ?`).

## Scenes
- **intro**: two rows from frame 0, `2 x 2` and `2 + 2`; each `= 4` lands as spoken, a green "=" between them. On "Which other numbers" three empty "?" tiles of different widths pulse. (22 is one of the solutions; that is fine, the count is the puzzle. Don't write "22" here.)
- **question**: L0 question card (verbatim, x 100, y 160, w 1560) with the choice row at y ~ 620, both visible by frame 240. L1 pulse each choice as read. L2 nothing new.
- **asked**: L0 parent's asked L0: tiles 1 2 3 1, `1 x 2 x 3 x 1 = 6`, `1 + 2 + 3 + 1 = 7`, red "≠", tag "so close!". L1 goal card "Every positive number below 10,000 with product = sum. Count them." Question and choices stay visible (small).
- **try1**: pause; question card + choices.
- **sol1-one**: L0 a 0 tile: `product = 0`, `sum >= 1`, "≠", tag "No zeros". L1 tally strip with four empty slots. L2 tiles 1 to 9 in a row (x = 300 + 146k, size 120, y 300), each ticked; example under the row `7 = 7` tagged "sum" and "product"; slot 1 fills with 9.
- **sol1-two**: L0 tiles sorted, the last one violet = "d = biggest". L1 two tiles `a d`; rows `sum <= d + d = 2d`, `product = a x d`. L2 box `a <= 2`; test row a = 1: `d = d + 1`, red cross "never". L3 test row a = 2: `2d = d + 2 => d = 2`, green tick, tiles 2 2; slot 2 fills with 1.
- **sol1-three**: L0 three tiles `a b d`; `sum <= 3d`, `product = a x b x d`, box `a x b <= 3`. L1 test rows 1·1 `d = d + 2` cross "never"; 1·2 `2d = d + 3 => d = 3` tick. L2 row 1·3 `3d = d + 4 => d = 2`, note `d >= 3`, cross. L3 tiles 1 2 3; the six numbers 123, 132, 213, 231, 312, 321 in two rows of three; `3 x 2 x 1 = 6`; slot 3 fills with 6.
- **sol1-four**: L0 four tiles, `sum <= 4d`, box `□ x □ x □ <= 4`. L1-L8 = parent's `Test` scene (five rows y = 175 + 128k; the strip is hidden while the five rows are up). Row 1·2·2 shows `4d = d + 5` and "not whole". L8 set lifts out: products and sums `= 8`.
- **sol1-count**: L0-L1 parent's `Place` scene L0-L1 (slots x = 480 + 180i, y 190): the 4 steps spot to spot, tag "4 spots"; the 2 through three spots, tag "3 spots"; both 1s drop in, tag "1 way". L2 `4 x 3 = 12`, slot 4 fills with 12, then `9 + 1 + 6 + 12 = ?`. L3 `= 28`, chip C green, `Answer` + chime.
- **sol2**: two bars per pair on one shared unit scale (60 px = 1; product violet, sum green, left edges at x 700, longest is 10 = 600 px). The gap is the uncovered end of the product bar.
  L0 a single 1 tile joins: the sum bar grows by one unit, the product bar stays (example 2, 3: 6 and 5, then 6 and 6, no labels yet). L1 tag "big digit = 2 or more", amber unit blocks marked 1 = "gap filler".
  L2 single tile `7`: equal bars, "9 numbers"; then 2, 2: 4 and 4, "22". L3 2, 3: 6 and 5, one amber block, tiles 1 2 3. L4 2, 4: 8 and 6, two amber blocks, tiles 1 1 2 4.
  L5 2, 5: 10 and 7; 3, 3: 9 and 6; three blocks each, "2 + 3 = 5 digits", cross. L6 chips `2·6`, `3·4`, `2·2·2` with "5 or more digits" (they need 6, 7 and 5). L7 `9 + 1 + 6 + 12 = 28`. L8 compare chips "test each case" and "fill in ones: good for longer numbers".
- **traps**: one red card per choice.
  L0 card B: `1 + 6 + 12 = 19`, slot "1 digit" greyed. L1 card A: `9 + 1 + 6 = 16`, slot "4 digits" greyed. L2 card D: 1, 1, 2, 4 with the 1s in two colours, `4 x 3 x 2 x 1 = 24`, `9 + 1 + 6 + 24 = 40`.
  L3 parent's swap: the two 1s trade places, same number; `24 / 2 = 12`. L4 card E: tiles 1 1 3 3 beside 24. L5 `1 x 1 x 3 x 3 = 9`, `1 + 1 + 3 + 3 = 8`, "≠"; the orders 1133, 1313, 1331, 3113, 3131, 3311; then `40 + 6 = 46`.
  Strike the choice chips, not the true sums.
- **variant** / **try2**: card "How many positive integers less than 1000 have a digit product exactly one more than their digit sum?" with `product = sum + 1` under it. No example number.
- **variant-answer**: sol2's bars; the product bar must stick out by exactly one unit (dashed unit at its end).
  L0 `product = sum + 1`. L1 single tile d (equal bars) and 2, 2 (4 and 4), both crossed; an added 1 makes the sum bar longer. L2 2, 3: 6 and 5, tick, numbers 23 and 32, "2 numbers". L3 2, 4: 8 and 6, one amber 1, sum 7, tick.
  L4 chips `2·5`, `3·3`, `2·2·2`, tag "4 or more digits", crossed. L5 124, 142, 214, 241, 412, 421, "6 numbers", `2 + 6 = ?`. L6 `= 8`, chime.
- **recap**: L0 the bar pairs 2, 2 / 2, 3 / 2, 4 with the product pulling ahead. L1 three chips "one length at a time", "find the digit sets", "count different orders". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 16: forgets the twelve four-digit numbers · B 19: forgets the nine one-digit numbers · D 40: 24 orders of 1, 1, 2, 4 instead of 12 · E 46: D's slip plus the six orders of 1, 1, 3, 3 (product 9, sum 8). The bank has no note for E; the line is worded "what you'd get if".

## Thumb
Chip "AMC 10 Practice", hook **"Add or Multiply?"** ("Multiply?" red). Figure: rows `2 + 2` and `2 x 2`, both `= 4`, with a big "=" between and a "?" tile beside. No 28, no other choice, no digit set.

## TTS watch-outs
"two d equals d plus two" may blur: reword as "two times d". Digit lists may merge ("one, two, four" as 124): reword as "the digits one, two and four".

## As built (Composition.tsx)
Own `kit.tsx` (words.json cues, `W`/`sq`/`endV`) and `parts.tsx`; no parent files imported. Tally strip (`Tally`) at y 715; `Pair` = shared-scale bars (60 px per unit, product violet, sum green, amber 1-blocks, dashed gap) used in sol2, variant-answer and recap.
Differences from the plan: asked L0 and L1 show a small question strip with the choices (and the tiles/rows below it); sol1-two L0 uses tiles `? ? d`; sol2 L6 and variant-answer L4 chips are bordered cards `2·6`, `3·4`, `2·2·2` / `2·5`, `3·3`, `2·2·2`; the 28 chip C is green; Thumb = `2 + 2 = 4`, big green "=", `2 × 2 = 4`, "?" tile, hook "Add or Multiply?".
Review changes (7:24 was too long): 15 lines shortened, the recap's second line (three chips) dropped, so recap = L0 bars + L1 sign-off. sol2 L7's total stays up under the L8 cards.
Trap E: L4 shows the six orders and `40 + 6 = 46` (tag "same slip: 40, not 28"), L5 only product 9, sum 8. variant-answer keeps 23, 32 through L3 and shows tiles 1 2 4 in L5.
