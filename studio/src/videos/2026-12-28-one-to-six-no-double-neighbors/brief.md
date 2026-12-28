# Build brief: 2026-12-28-one-to-six-no-double-neighbors

Question `amc_practice_amc10_counting_template:c5-093` (AMC 10, level 4). Answer **B = 216** (index 1; brute force over all 720 rows). Variant (2, 3, 4, 6, 8) answer **28**.
Parent: `2026-12-24-three-keep-apart-rules` (7 people, rules A-B, B-C, C-D). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many ways can the numbers \(1, 2, 3, 4, 5, 6\) be arranged in a row so that no number is next to the number that is twice it?"
Choices: A \(192\), B \(216\), C \(240\), D \(264\), E \(288\).

## What differs from the parent
- Number tiles, not people: no names, no "rule 1 / 2 / 3" labels. The three pairs come from one rule, so the viewer finds them (asked L1).
- Only one pair of bad pairs shares a number (1-2 and 2-4 share 2). The overlaps are 48, 96, 96 and the triple is TWO blocks, [1 2 4] and [3 6], not one block of four.
- Subtracting the three pairs leaves exactly 0. Solution 2 is new (place the 2 FIRST; the parent saved Ben for last with gaps). Traps, variant and hook (guess first) are new.

## Global visual language
- Rounded square tiles 110 px, digit >= 64 px: 1 `#7b61ff`, 2 `#0cc281`, 4 orange, 3 blue, 6 pink, 5 neutral grey. A tile keeps its colour in every scene.
- Row of 6: y = 470, x centres 560, 720, 880, 1040, 1200, 1360. Row of 5 (variant): 640, 800, 960, 1120, 1280.
- Bad pair touching = red link + ✗ between two tiles. Glued block = rounded outline round touching tiles. A flip lifts and slides tiles inside the outline, never overlapping.
- From asked L1 to the end of Solution 2: small strip at the top with three separate chips `1–2 ✗`, `2–4 ✗`, `3–6 ✗`.
- Loose pieces (counting pieces) have wide gaps and no floor line, so nobody reads them as a finished row.
- Example rows below are all checked in verify.py; don't invent others.

## Not on screen too early
- The three bad pairs: not before asked L1 (finding them is part of the puzzle).
- 216 only as choice B before sol1-total L1; no choice highlighted before then. The hook's "fewer than half" not before sol1-total L2.
- 240 has two meanings: one glued pair (sol1-glue) and the sum of the overlaps (48 + 96 + 96). Always label which. 720 too: `6! = 720` and `3 × 240 = 720`.
- 28 not before the end of variant-answer L4. The variant's bad pairs not before variant-answer L0.

## Scenes
- **intro** (from frame 0): row 1 4 3 2 5 6 (valid). L0 tiles 1..6 with the text "keep every number away from its double". L1 an "all rows" bar with a half mark and a "?"; no percentage, no fill.
- **question**: full prompt card at once. L0 highlights the six numbers, L1 "twice it", L2 the five choices pop in (not read aloud).
- **asked**: L0 shared name line. L1 tiles 1..6 spread out; arcs `1 → 2`, `2 → 4`, `3 → 6` labelled "×2" draw as spoken, then become the three chips.
  L2 grey 5 gets "free" with `2 × 5 = 10` and `5 ÷ 2 = 2.5`, both "not here"; then 1 and 4 side by side with a green ✓.
- **try1**: pause card, question and choices visible.
- **sol1-all** (chapter): L1 six empty spots fill 6, 5, 4, 3, 2, 1, `6! = 720`. Running tally starts on the right: `720`.
- **sol1-glue**: L0 row 5 [1 2] 3 4 6 (only 1-2 touches), outline. L1 pieces [12] 3 4 5 6 numbered 1–5, `5! = 120`. L2 flip to 21, `2 × 120 = 240`. L3 three chips, each `− 240` into the tally.
  L4 `720 − 720 = 0`; beside it row 6 [1 2 4] 3 5 with two red "−1" tags (on 1-2 and on 2-4).
- **sol1-pairs**: three-line table `1–2 & 2–4`, `1–2 & 3–6`, `2–4 & 3–6`, counts empty.
  L0 table appears. L1 row 6 [1 2 4] 3 5, tile 2 pulses, links to 1 and 4. L2 124 and 421 side by side, "2 ways, not 4". L3 pieces [124] 3 5 6, `4! = 24`, `2 × 24 = 48` into line 1.
  L4 row [1 2] 5 [3 6] 4, two outlines, each flips. L5 pieces [12] [36] 4 5, `24 × 2 × 2 = 96` into line 2. L6 row [2 4] 5 [3 6] 1, 96 into line 3 (pieces [24] [36] 1 5).
- **sol1-triple**: counter card for the row [1 2 4] 5 [3 6]. L0 `+1`. L1 `−3` (one per pair), `+3` (one per overlap), running total 1. L2 `−1` → 0, target 0; blocks 124/421 and 36/63.
  L3 pieces [124] [36] 5, `3! = 6`, `6 × 2 × 2 = 24`.
- **sol1-total**: L0 `720 − 720 + 240`, notes `3 × 240` and `48 + 96 + 96`. L1 `− 24`, then `= 216`, choice B lights + chime at the end. L2 the intro's bar returns, filled to 0.3 (to scale: 216/720), half mark visible.
- **sol2-place** (chapter): L0 tile 2 pulses with chips 1–2 and 2–4. L1 tiles 1, 4 red ✗; tiles 3, 5, 6 green ✓. L2 row 2 5 1 3 4 6: tile 2 at the left end, the right end marked too, `2 × 3 = 6`.
  L3 `4! = 24`, `6 × 24 = 144`. L4 row 1 3 2 5 4 6: four inside spots marked, slot left "3 choices", right "2 choices", `4 × 3 × 2`.
  L5 `4 × 3 × 2 × 6 = 144`, then `144 + 144 = 288` tagged "2 is safe, 3 and 6 not checked yet".
- **sol2-remove**: L0 [3 6] glued, pieces 1 2 4 5 [36]. L1 around tile 2: 5 and [36] green, 1 and 4 red. L2 row 2 5 1 [3 6] 4, `2 × 2 × 3! = 24`. L3 row 1 5 2 [3 6] 4, `3 × 2 × 2 = 12`
  (sides: 5 left and block right, or swapped; rest: 1 and 4). L4 `24 + 12 = 36`, `36 × 2 = 72`, `288 − 72 = 216` ✓ + chime. L5 chip "one number in several bad pairs? Place it first".
- **traps** (chapter), one card at a time, red header. L0 C: `720 − 720 + 240 = 240`, a greyed missing `− 24`. L1 D: `720 − 720 + 96 + 96 + 96 − 24 = 264`. L2 124 / 421 ✓, and 214 ✗ ("2 and 4 don't touch").
  L3 A: `720 − 720 + 240 − 48 = 192`, note `3! × 4 × 2 = 48, should be 3! × 2 × 2 = 24`. L4 E: `144 + 144 = 288` with the chip 3–6 greyed (also `720 − 480 + 48`).
- **variant** (chapter): tiles 2 3 4 6 8 (8 purple, others keep their colours), question in full on L1. **try2**: pause card, variant visible.
- **variant-answer**: L0 arcs 2 → 4, 4 → 8, 3 → 6, tile 4 pulses. L1 `5! = 120`, `2 × 4! = 48`. L2 `3 × 48 = 144`, `120 − 144 = −24` with "some rows subtracted twice".
  L3 row 3 [2 4 8] 6; `2 × 3! = 12`, `2 × 2 × 3! = 24` twice, `12 + 24 + 24 = 60`. L4 blocks [248] [36], `2! × 2 × 2 = 8`; `120 − 144 + 60 − 8`, then `= 28` + chime at the end.
- **recap** (chapter): L0 `all − each bad pair + overlaps − triple`. L1 [1 2] and [2 4] slide together into [1 2 4], "2 ways". L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 192: triple counted as 48 · C 240: last `− 24` skipped · D 264: overlap 1–2 & 2–4 taken as 96 · E 288: pair 3–6 forgotten.

## Thumb
Chip "AMC 10 Practice", hook **"Who Can't Touch?"** ("Touch?" red). Figure, big: tiles 1 2 3 4 5 6 in counting order, no links, no chips, no blocks, no choices.
Title beats "Can 2 Stand Next to 4? | AMC 10 Counting" / "Six Tiles, One Rule" because it states the whole puzzle with its own numbers.

## As built
Composition.tsx follows the scenes above. Differences: sol2-remove L1 uses a star (2 in the middle, links to 1, 4 red and 5, [36] green); pause cards put the six tiles left and the countdown right; variant tiles sit under the question card; thumb is the six tiles in a 3x2 grid.
After review: intro lines shortened (7.6 s); the choices show from the first frame of the question scene; trap A shows "3! x 4 x 2 = 48" next to "3! x 2 x 2 = 24" (nothing struck); trap C has no greyed "- 24"; all glued blocks have the same purple outline.
