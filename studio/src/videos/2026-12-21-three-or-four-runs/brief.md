# Build brief: 2026-12-21-three-or-four-runs

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-751` (difficulty 5). Answer **48** (choice C,
index 2). Variant (1 to 60, sums of 2 or of 3 consecutive positive whole numbers) answer **39**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-10-30-consecutive-sums`** (1–50, sums of consecutive numbers, number board + block stacks + powers of
two). Keep visuals different: **no 1–100 number board, no block stacks, no "three times the middle".** This video's
picture is two vertical **ladders** (step 3 and step 4) with the shared rungs as the star, and a 12-wide mark grid in
Solution 2.

**No figure.** Bank has no SVG; nothing is drawn to scale, so the off-scale rule does not apply.

Bank prompt (verbatim on the question card): "How many whole numbers from \(1\) to \(100\) can be written as a sum of 3
consecutive positive whole numbers, or as a sum of 4 consecutive positive whole numbers, or both?"
Choices (in this order, lettered A–E): 41, 47, 48, 55, 62.

Hook pattern: **number prompt** ("Victor adds neighbors, like seven plus eight plus nine. Put a number on it!"). No size
claim, no method named, no choice ruled out. Victor appears only in the intro (a small name tag over the example run).

## Global rules
- Full question card AND the choice row (A–E) on screen by ~8 s (question L2, at the latest L3).
- Never show 48, a ✓ on choice C, or "−7"/"7 shared" results before their lines: 32 first in sol1-three L5, 23 in
  sol1-four L4, 7 (shared count) in sol1-both L4, 48 in sol1-total L3. sol1-total L2 shows `32 + 23 − 7 =` with **no
  result**; L3 adds `48` and the green ✓ on choice C (strong motion beat, chime at the END of L3).
- Never show 39, 29, 19 or the shared 9-count of the variant before variant-answer; variant/try2 cards show only the
  variant question (no choices). variant-answer L5 shows `29 + 19 − 9 =` with no result; L6 adds `39` (chime at end).
- Pre-pause scenes (intro, question, asked, try1): no ladders beyond the intro example, no 6/10/12/18, no lists.
- Shown == said: the numbers per line below are the full set of new numbers for that line.
- Every spoken result stays on screen ≥ 2 s.
- No "mod", no "≡". Never chain equations (`8 × 6 = 48 − 2 = 46` is wrong: separate rows `8 × 6 = 48`, `48 − 2 = 46`).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Fractions (none expected) `\dfrac`, never `\tfrac`.
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`. Shared rungs: secondary purple `#7b61ff`.

## Shared visual: two ladders
Two vertical ladders, left "runs of 3" (teal `#0cc281` rails), right "runs of 4" (amber rails), each rung a pill with
its total; the run itself (e.g. `2 + 3 + 4`) shows as a small label beside the rung being talked about. Only a few rungs
are drawn (first 4–5, a "⋮" gap, the top rung) so it fits the stage; rungs line up by VALUE on a shared vertical scale
is NOT required (it's a list, not a number line). Shared rungs later get a purple glow + a purple link line between
the two ladders.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: three number tiles `7 8 9` sliding together into one pill `7 + 8 + 9`, a tag "Victor" above, and a big "?" pill
on the right that pulses on "Put a number on it!". Numbers: 7, 8, 9 (don't show 24; it isn't said).

### question, 4 lines
L1 ("Hi, I'm Vantee."): the full prompt card + the choice row A–E (41, 47, 48, 55, 62) come in together, so both are on
screen by ~8 s. L2: highlight "from 1 to 100". L3: highlight "3 consecutive positive whole numbers". L4: highlight "4
consecutive positive whole numbers" and "or both". Numbers: 1, 100, 3, 4 (+ the choices).

### asked, 2 lines
- L1: tiles `7 8 9` with a "in a row" bracket; then a `0` tile struck red with "no zero". Numbers: 7, 8, 9, 0.
- L2: two small empty ladder icons labelled "3 in a row" and "4 in a row" with an "either or both" brace. Numbers: 3, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-three (chapter "Solution 1: two ladders"), 5 lines
Left ladder builds bottom-up.
- L1: rung `1 + 2 + 3 = 6`. Numbers: 1, 2, 3, 6.
- L2: the run label slides up one step: `2 + 3 + 4`; each of the three numbers shows a small "+1" badge. Numbers: 2, 3, 4, 1.
- L3: the three "+1" badges merge into "+3" on the rung arrow; rungs 6, 9, 12 appear, then "⋮". Numbers: 3, 6, 9, 12.
- L4: top rung `32 + 33 + 34 = 99`. Numbers: 32, 33, 34, 99.
- L5: label beside the ladder "multiples of 3, from 6 to 99" and a count badge `32 rungs`. Numbers: 3, 6, 99, 32.

### sol1-four, 4 lines
Right ladder builds (left ladder stays, shrunk).
- L1: rung `1 + 2 + 3 + 4 = 10`. Numbers: 1, 2, 3, 4, 10.
- L2: run label slides up one step (no new totals); four "+1" badges merge into a "+4" arrow from 10 to an empty
  rung. Numbers: 4, 1.
- L3: top rung `23 + 24 + 25 + 26 = 98`. Numbers: 23, 24, 25, 26, 98.
- L4: rungs 14, 18, "⋮" fill in; row `(98 − 10) ÷ 4 + 1 = 23` and badge `23 rungs`. Numbers: 10, 98, 4, 23 (row says
  "from 10 to 98 in steps of 4").

### sol1-both, 5 lines (hold 0.5)
- L1: rung 18 on the left ladder glows purple with `5 + 6 + 7`. Numbers: 18, 5, 6, 7.
- L2: rung 18 on the right ladder glows purple with `3 + 4 + 5 + 6`; a purple link line joins the two 18s. Numbers: 3, 4, 5, 6.
- L3: on the four ladder, mark every third rung (10, 14, **18**, 22, 26, **30**) with a "×3?" check; a "+12" arc between
  18 and 30. Numbers: 12 (and the rung values shown).
- L4: purple chips `18, 30, 42, 54, 66, 78, 90` step in one at a time (the "⋮" in the voice covers the middle ones),
  then badge `7 shared`. Numbers: 18, 30, 42, 90, 7 (54, 66, 78 appear as chips; they're part of the "on up to" list).
- L5: the `6` rung on the left ladder; on the right a ghost rung `0 + 1 + 2 + 3 = 6` with the `0` red and struck, tag
  "not allowed". Numbers: 6, 0.

### sol1-total, 3 lines (hold 1)
- L1: row `32 + 23` with the 7 purple chips shown twice (once under each ladder), one copy fades. Numbers: 7.
- L2: row `32 + 23 − 7 =` (no result). Numbers: 32, 23, 7.
- L3: `= 48` big in green, choice C ✓, chime at line end. Numbers: 48.

### sol2 (chapter "Solution 2: the pattern of twelve"), 8 lines (hold 1)
A grid of 12 columns (1–12 in the first row), rows added as needed (rows 2–8 can be compact).
- L1: ladder rungs 10, 14, 18 relabelled `8 + 2`, `12 + 2`, `16 + 2` (multiple of 4, plus 2). Numbers: 4, 2.
- L2: badge "repeats every 12". Numbers: 12.
- L3: first row 1–12; mark 3, 6, 9, 12 in teal, then 2, 6, 10 in amber (6 gets both colors). Numbers: 3, 6, 9, 12, 2, 10.
- L4: row count "6 marks per row" (2, 3, 6, 9, 10, 12 highlighted). Numbers: 6.
- L5: rows 2–8 drop in quickly (row 8 ends at 96), row `8 × 6 = 48 marks`. Numbers: 8, 96, 6, 48.
- L6: marks 2 and 3 struck red ("too small: a run of 3 starts at 6, a run of 4 at 10"); row `48 − 2 = 46`. Numbers: 2, 3, 48, 46.
- L7: a partial row 97–100: 98 (amber) and 99 (teal) marked; row `46 + 2 = 48` in green. Numbers: 98, 99, 46, 2, 48.
- L8: pill "Use it when: long lists + a repeating pattern". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1 (D 55): row `32 + 23 = 55`, red tag "shared ones counted twice". Numbers: 55.  (32, 23 shown in the row, already known.)
- L2 (A 41): row `55 − 7 − 7 = 41`, tag "taken out twice". Numbers: 41, 7.
- L3 (B 47): the `6` rung struck on the left ladder, row `48 − 1 = 47` beside it, tag "6 left out". Numbers: 47, 6.
- L4 (E 62): row `55 + 7 = 62`, tag "added instead of taken away". Numbers: 62, 7.
(verify.py checks 55, 41, 47 = 48 without the 6, 62 = 32 + 23 + 7.)

### variant (chapter "Your turn: a variant"), 2 lines
Variant card: "How many whole numbers from 1 to 60 can be written as a sum of 2 consecutive positive whole numbers, or of
3, or both?" L1 highlights "1 to 60", L2 "2" and "3". Two empty ladder icons "2 in a row" / "3 in a row". Numbers: 1, 60, 2, 3.

### try2 (pause, hold 5)
PauseCard over the variant card, Countdown 5.

### variant-answer (chapter "The variant: the answer"), 6 lines (hold 1)
- L1: ladder "runs of 2": rungs 3, 5, 7, ⋮, 59; badge `29`. Numbers: 3, 59, 29.
- L2: ladder "runs of 3": rungs 6, 9, ⋮, 60; badge `19`. Numbers: 6, 60, 19.
- L3: purple shared chips 9, 15, ⋮, 57; badge `9 shared`. Numbers: 9, 15, 57.
- L4: rung 3 on the two ladder = `1 + 2`; on the three ladder a ghost `0 + 1 + 2` struck red. Numbers: 3, 1, 2.
- L5: row `29 + 19 − 9 =` (no result). Numbers: 29, 19, 9.
- L6: `= 39` green, chime at line end. Numbers: 39.

### recap (chapter "Recap"), 2 lines
- L1: card "Count each list from where it really starts → take the shared numbers out ONCE." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Pick any number and try to build it from neighbors. Talk soon!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Built From Neighbors?"**. Figure: the two ladders (left teal, right amber) with a
few rungs (6, 9, 12 / 10, 14) and one purple linked shared rung `18` (`5+6+7` / `3+4+5+6`), plus a "1–100" tag. Never 48,
no choice row, no counts (32, 23, 7).

## Titles (5 title + thumb pairs)
1. `1 to 100: Sums of 3 or 4 in a Row? | AMC 8 Number Theory` + "Built From Neighbors?" (**picked**)
2. `Add 3 or 4 Neighbors: How Many Totals? | AMC 8 Number Theory` + "Shared Rungs?"
3. `3 or 4 Consecutive Numbers: Which Sums Fit? | AMC 8 Counting` + "Up to 100?"
4. `Victor's Neighbor Sums, 1 to 100 | AMC 8 Number Theory` + "3 or 4 in a Row?"
5. `Sums of 3 or 4 in a Row: Count to 100 | AMC 8 Number Theory` + "Double Counted?" (leaks the trap/method)
Picked 1 over 2: the numbers (1 to 100, 3 or 4) carry the puzzle in 34 chars and "in a row" is how kids say
"consecutive"; 2 opens with "How Many", which this batch avoids.

## meta.json
Written to `videos/2026-12-21-three-or-four-runs/meta.json` (builder adds chapters to the description).
