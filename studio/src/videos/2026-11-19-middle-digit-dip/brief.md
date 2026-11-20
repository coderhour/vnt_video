# Builder brief: 2026-11-19-middle-digit-dip

Question `amc_practice_amc8_number_theory_template:c1-788` (no bank figure; a counting problem despite the bank name).
Answer **C = 285** (group by middle digit: 81 + 64 + 49 + 36 + 25 + 16 + 9 + 4 + 1; or pick the digits: 240 + 45).
Variant (ties allowed: middle ≤ both ends) answer **375** (90 + 285).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: trap-first (330, choice D).
`caption_digits: true` (captions show digits; voice reads words). Check the auto captions of number words that are
digits of a number, not a number: sol2 L1 "two, five and seven" → "2, 5 and 7" (fine as digits).

Choices (letters fixed): A `204`, B `240`, C `285`, D `330`, E `405`.
Prompt on screen (bank text): "How many three-digit numbers have a middle digit that is smaller than both the first
digit and the last digit?"

## Global rules
- Never show 285 / "C" as the answer before `sol1-add` L2 (after the short pause).
- **Running total:** never show a running total of the squares. If any partial sum is shown at all, add top-down
  (81, 145, 194, …); bottom-up (1 + 4 + 9 + …) passes **204 = choice A**. Preferred: show only the pair sums
  (90, 80, 50, 40, 25) and then the one row `90 + 80 + 50 + 40 + 25 = 285`.
- 240 (choice B) appears in `sol2` L6 as a correct part-count; that is after the reveal, fine. Never before `sol1-add` L2.
- Never show 375, 90-as-"9 × 10" for the variant, or any variant working before `variant-answer`. 375 only on
  `variant-answer` L3 after the short pause. (Trap D's `9 × 10` row is shown in `traps` L3; that's a trap story, struck
  red, and fine — it does not reveal 375.)
- No counter/ticker that passes through a choice value (204, 240, 285, 330, 405) before its line.
- No geometry, no lengths: nothing needs to be drawn off-scale. The "dip" bar figure (below) shows digit heights only
  and must not hint at any count.
- Notation: plain digits and `×`, `+`, `−`, `÷` in KaTeX. Never "!" (factorial), Σ, "mod", "C(10,3)" or "choose"
  notation: write `10 × 9 × 8 = 720`, `720 ÷ 6 = 120`, `3 × 2 × 1 = 6`, `10 × 9 = 90`, `90 ÷ 2 = 45`.
- Colors: the middle digit is always secondary `#7b61ff` (purple); end digits primary `#0cc281` (green).
  Traps red `#ef4343`, answer success `#21c45d`. Strike-throughs strike the whole row, result included.
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra unless already there.

## Central visual: the digit "dip" and the group table
- **Dip figure:** a three-digit number drawn as three big digit tiles (≥ 120 px digits) with a bar under each whose
  height is proportional to the digit (bar height = digit × 40 px, digit 0 = a thin 6 px stub). Middle tile purple,
  ends green. For 527: bars 200, 80, 280 px → a "V"/dip. A soft dashed line across at the middle bar's top shows
  "both ends above this".
- **Group table** (sol1, left/center): rows for middle digit 0…9, columns `middle | first digit | last digit | count`.
  Each row: `0 | 1–9 (9) | 1–9 (9) | 9 × 9 = 81`. Row i fills on the line that says it. Next to each row a small
  square of dots (9 × 9, 8 × 8, …, 1 × 1 dots) can grow — optional but nice: the shrinking squares ARE the pattern.
  Keep row height ≥ 56 px; the table may scroll up slightly as rows are added; must stay above y ≈ 860.

## intro (1 line, ≤ 8 s, chapter "The question" at 0:00)
- From frame 0: the dip figure with a mystery number `? ? ?` (purple middle bar lower than both ends, no digits),
  and a big red chip **"330?"** that gets a red X / shake at "It's wrong." Shown: 330. Nothing else.

## question (4 lines)
- L0: the FULL prompt card (bank text) is on screen from L0's start, "AMC 8-style" chip. Up by ~5 s. No numbers said
  except "three-digit" (shown in the prompt).
- L1: highlight sweep on "middle digit", "smaller than both", "first digit", "last digit" in turn.
- L2: choice row A–E: 204, 240, 285, 330, 405 (each pops on its word). Use `Choices`.
- L3 ("Hi, I'm Vantee."): question + choices stay; no extra text.

## asked (3 lines)
- L0: dip figure for **527** (bars 5, 2, 7): purple 2 lower than both, `2 < 5` and `2 < 7` appear, green check
  "counts!". Shown: 527, 2, 5, 7.
- L1: dip figure for **572** beside it (bars 5, 7, 2): middle is a peak, red X. Label "middle 7 is the biggest".
  Shown: 572, 7.
- L2: dip figure for **446** (bars 4, 4, 6): the middle bar exactly level with the first bar, `4 < 4`? struck red,
  red X "a tie fails". Shown: 446, 4, 4.

## try1 (pause, hold 5, `<Countdown seconds={5}>`): question + choices visible.

## sol1 (4 lines, chapter "Solution 1: sort by the middle digit")
- L0: table header appears (`middle | first | last | count`), "middle digit" column purple. Shown: 0 (the first row's
  middle cell "0").
- L1: row 0, first-digit cell: digit chips 1 2 3 4 5 6 7 8 9 light up, "(9)". Shown: 0, 1, 9, 9.
- L2: row 0, last-digit cell: same 1–9 chips "(9)", then count cell `9 × 9 = 81`. Shown: 0, 9, 9, 81.
- L3 (the key insight, the hook's payoff): a last-digit dial 0–9; the **0** chip lights, then slides toward the end
  slot and bounces off the purple middle bar (it's not bigger than the middle) and greys out. Text
  "zero is never bigger than the middle → both ends: same choices". Shown: 0.

## sol1-groups (5 lines)
- L0: row 1: `1 | 2–9 (8) | 2–9 (8) | 8 × 8 = 64`. Shown: 1, 2, 9, 8, 8, 64.
- L1: row 2: `2 | 3–9 (7) | 3–9 (7) | 7 × 7 = 49`. Shown: 2, 3, 9, 7, 49.
- L2: arrows down the first and last columns, each "−1" per row ("one fewer at BOTH ends"). Shown: 1 (the −1s).
- L3: rows 3–7 fill one per said number: `3 | 4–9 (6) | 4–9 (6) | 6 × 6 = 36`, then 25 (5 × 5), 16 (4 × 4),
  9 (3 × 3), `7 | 8–9 (2) | 8–9 (2) | 2 × 2 = 4`. Shown: 3, 6, 36, 25, 16, 9, 4, 7.
  (The row's range cells 5–9, 6–9, 7–9 appear with the rows; they're part of the table's pattern, not new claims.)
- L4: row 8: `8 | 9 (1) | 9 (1) | 1 × 1 = 1` with a mini **989** dip figure; then row 9: `9 | — | — | 0`
  greyed "empty". Shown: 8, 9, 1, 989, 9.

## sol1-add (3 lines)
- L0: the count column's nine values (81 64 49 36 25 16 9 4 1) lift out as chips in a row; arcs pair 81↔9 → **90**,
  64↔16 → **80**. Shown: 81, 9, 90, 64, 16, 80.
- L1: pair 49↔1 → **50**, 36↔4 → **40**; 25 alone stays → **25**. Shown: 49, 1, 50, 36, 4, 40, 25.
- L2: row `90 + 80 + 50 + 40 + 25 = 285` (285 after the short pause, success green); choice C highlights;
  soft chime at END of the line. Shown: 90, 80, 50, 40, 25, 285, C.

## sol2 (7 lines, chapter "Solution 2: pick the digits first")
- L0: the dip figure again with text "middle = the smallest digit". No numbers.
- L1: "Case 1: all different" header; three digit chips 2, 5, 7 drop in. Shown: 1 (Case 1), 2, 5, 7.
- L2: the 2 drops into the purple middle slot; 5 and 7 fill the ends two ways: **527** and **725**, both as dip
  figures. Shown: 527, 725.
- L3: a lone **0** chip slides into the purple middle slot of `_ 0 _` (never the front slot: a red X flashes on
  the front slot), label "0 is the smallest → middle". No other digits. Shown: 0.
- L4: `10 × 9 × 8 = 720` with "picks in order" label. Shown: 10, 9, 8, 720.
- L5: the chips 2 5 7 shown in its six orders (257, 275, 527, 572, 725, 752 as small chip rows) → bracket "6 orders",
  `3 × 2 × 1 = 6`, then `720 ÷ 6 = 120` "groups". (The six chip rows are digit orders, not said numbers; keep them
  small and unlabelled as numbers — or draw only the `3 × 2 × 1` slot diagram if that feels cleaner.)
  Shown: 3, 2, 1, 6, 720, 120.
- L6: `120 × 2 = 240` "numbers" (case 1 box). Shown: 120, 2, 240.

## sol2-case2 (5 lines)
- L0: "Case 2: ends match" header; dip figure **414** (bars 4, 1, 4). Shown: 2 (Case 2), 414.
- L1: `10 × 9 = 90` "picks in order", `90 ÷ 2 = 45` "pairs" (each pair picked twice: tiny "1, 4 = 4, 1" note).
  Shown: 10, 9, 90, 2, 45.
- L2: pair {1, 4} → smaller 1 into the middle, 4 at both ends → 414; label "45 numbers". Shown: 45.
- L3: `240 + 45 = 285` (green, check mark "matches!"). Shown: 240, 45, 285.
- L4: two mini cards "Sort by the middle" / "Pick the digits" with "rule only about the smallest? → pick the digits".
  No new numbers.

## traps (6 lines, chapter "Common traps"), one red card per choice
- L0: A `204`: the group table with row 0 (81) dimmed/struck; `285 − 81 = 204`. Shown: A, 204, 285, 81.
- L1: B `240`: the case-1 box `120 × 2 = 240` alone, case-2 box (45, 414) greyed "missed". Shown: B, 240, 45.
- L2: D `330`: last-digit column gets an extra red **0** chip: "+1 choice". Shown: D, 330, 0.
- L3: rows `9 × 10`, `8 × 9`, `…` → `9 × 10 + 8 × 9 + ⋯ + 1 × 2 = 330`, then the whole row is struck red and the
  0 chip bounces off the middle bar (reuse sol1 L3's motion). Shown: 0, 9, 10, 8, 9, 330 (and the last term 1 × 2
  under the "⋯", which is "and so on").
- L4: E `405`: dip figure with the first-digit bar unconstrained (no dashed line on the left), only `middle < last`
  checked. Shown: E, 405.
- L5: `9 × 45 = 405`, with `9 + 8 + ⋯ + 1 = 45` under it labelled "middle-and-last pairs"; first digit "1–9 (9)".
  Shown: 9, 8, 1, 45, 405.

## variant (2 lines, chapter "Your turn: ties allowed")
- L0: card "Ties allowed!" with a digit-free bar figure 4-4-6 heights (middle level with the first bar) now
  getting a green check. No digits, no numbers.
- L1: the variant prompt: "How many three-digit numbers have a middle digit that is less than or equal to both the
  first digit and the last digit?" with "≤" highlighted. No numbers.

## try2 (pause, hold 5, `<Countdown seconds={5}>`): variant card visible.

## variant-answer (4 lines)
- Reuse the group-table layout (fresh table, header "ties allowed").
- L0: row 0: first `1–9 (9)`, last `0–9 (10)` with the 0 chip now green ("zero fits!"). Shown: 0, 1, 9, 9, 0, 10.
- L1: `9 × 10 = 90`; row 1: `1 | 1–9 (9) | 1–9 (9) | 9 × 9 = 81`. Shown: 9, 10, 90, 1, 81.
- L2: rows 1–9 collapse into `81 + 64 + ⋯ + 1 = 285` ("same squares as before"). Shown: 1, 9, 81, 285.
- L3: `90 + 285 = 375` (375 after the short pause, green, chime at END of line). Shown: 90, 285, 375.

## recap (3 lines, chapter "Recap")
- L0: rule card "Sort by the middle digit → count each end's choices → add the groups" with a mini group table
  (3 rows, no new numbers).
- L1: the 0 chip with a "?" → "check where zero fits" (no numbers).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook at 96 px: **"330? Look again."** ("330?" in error red).
- Figure: the dip figure, big: three digit tiles `? ? ?` with bars forming a dip (purple middle lower than both green
  ends). No 285, no other choice values, no captions, no choice row.

## meta.json (videos/<slug>/meta.json, no `status`)
- `title`: `The 330 Trap: Count the Middle-Digit Dips | AMC 8 Counting` (58 chars)
- `description`:
  ```
  How many three-digit numbers have a middle digit smaller than both the first and the last digit? 527 counts, but 572 and 446 don't.
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting three-digit numbers by a digit rule, solved by sorting into cases by the middle digit and by picking the digits first. (Level 5 of 5)
  See why the digit zero changes some counts but not others, and how to check a count two different ways.
  Then try the ties-allowed version yourself!

  <chapter lines from tts.py>
  ```
- `pinned_comment`: `How many three-digit numbers have a middle digit that is smaller than both the first digit and the last digit? A) 204  B) 240  C) 285  D) 330  E) 405. Comment your answer before you watch the solution!`
- `created`: `2026-11-19`, `question_id`: `amc_practice_amc8_number_theory_template:c1-788`, `posts`: [].
