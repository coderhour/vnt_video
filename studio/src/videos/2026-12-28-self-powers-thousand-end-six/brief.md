# Build brief: 2026-12-28-self-powers-thousand-end-six

Question `amc_practice_amc10_number_theory_template:c1-380` (level 4). Answer **C = 300** (index 2). Variant (n from 1 to 240, nⁿ ends in 3) answer **24**.
Parent (TWIN): `2026-12-14-self-powers-end-six` (n from 1 to 50, answer 15). Reuse its number board, cycle wheels, tally chips and trap cards.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. `caption_digits` is on.
The bank has no figure; nothing is drawn to scale.

Prompt (verbatim): "For how many integers \(n\) with \(1 \le n \le 1000\) does \(n^n\) have units digit \(6\)?"
Choices: A \(200\), B \(250\), C \(300\), D \(350\), E \(400\).

## What differs from the parent
- Range 1 to 1000, so counts are 100 per ending, found by "one in ten" and "every other one", not by listing. No name in the hook (the parent has one).
- Solution 2 is new: blocks of twenty (the parent grouped by fours). No bins, no n squared row.
- Every choice, trap sum and the variant are new. Leftovers to look for: 50, 60, 15, 5 + 5 + 2 + 3, choice D ticked, `50⁵⁰`, "85 digits".

## Shared visuals
- **Board**: columns = last digit 1, 2, ..., 9, 0; cells ~110 x 80 px, column pitch 116, row pitch 88, numbers 48 px. Six rows: 1-10, 11-20, 21-30, 31-40, then
  a "⋮" row (5th slot), then 991-1000 (3 digits fit at 48 px; narrow 1000 to fit its cell).
  Cells show plain n (an exponent would not fit); a tag "n -> nⁿ" sits above. Full size centred (960, 430), x 383-1537, y 170-690.
  From sol1-six on, keep only columns 2, 4, 6, 8, still full size, x 160-618, so the wheel and rows fit from x 860 without shrinking digits. The "⋮" row is required: without it the board looks like 50 numbers.
- **Wheel**: ring of last digits for powers 1, 2, 3, 4 with arrows and exponent labels outside (4: two stations; 6: one; 2, 8, 3, 7: four). Radius ~150, centre (1370, 330).
- **Block strip** (sol2, variant-answer): 1-20 as 2 rows x 10 columns, same last-digit columns, cells 110 x 86, x 383-1537, y 250-430.

## Not on screen too early
- Before sol1: tiles neutral, no board, no colours, no wheel, no "multiple of 4", no blocks of twenty.
- 300 or a tick on C not before sol1-add L1 (L0 shows `100 + 100 + 50 + 50 = ?`). Tally chips appear on the line that says them; never a running total 200 or 250.
- sol2: count 6 not before L5; `50 x 6 = 300` on L6.
- Variant: no choices. 13 and 7 not before L3 and L5, "2 per block" not before L5, `12 x 2 = ?` on L6, 24 only on L7. The recap repeats neither answer.

## Scenes
- **intro** (chapter "The question"): L0 tiles from frame 0: `1^1, 2^2, 3^3, 4^4, ..., 1000^{1000}`, last digits not shown; "ends in 6?" chip on the last words.
- **question**: tiles shrink to a strip at the top (y 80-220), card below with the full prompt from L0. L1 underline nⁿ and "units digit 6". L2 chips A, B, C as read. L3 chips D, E. L4 nothing new.
- **asked**: L0 `1000^{1000}` with a long ribbon of digits running off screen, label "over 3000 digits", last box glows. L1 ribbon folds to the last box; goal pill "count the n with nⁿ ending in 6".
- **try1**: pause card, question and choices.
- **sol1-rule**: L0 generic `...□ x ...□ -> ...□`, last boxes glow. L1 `16^k ends like 6^k`. L2 the full board enters, odd columns grey out. L3 column 0 greys out, headers 2 4 6 8 brighten.
  L4 under the four headers "1 in every 10", then `1000 ÷ 10 = 100`, "100 each" below the board (y 720-840).
- **sol1-six**: L0 one-station wheel, `6 x 6 = 36`. L1 6, 16, 26 turn green, sweep through "⋮" to 996; tally `100`.
- **sol1-four**: L0 wheel 4 <-> 6. L1 "odd power -> 4", "even power -> 6", tag "even!" on column 4. L2 column 4 turns green from 4, 14, 24; tally `100`.
- **sol1-two-eight**: L0 wheel 2, 4, 8, 6 with station 6 green. L1 `power = n`, "n must be a multiple of 4". L2 column 2: 2 cross, 12 tick, 22 cross, 32 tick.
  L3 `10 = 2 x 4 + 2`, "+10" hops between those cells: no, yes, no, yes. L4 `100 ÷ 2 = 50`, tally `50`. L5 wheel 8, 4, 2, 6. L6 column 8: 8 tick, 18 cross, 28 tick; tally `50`.
- **sol1-add**: L0 the tallies fly into `100 + 100 + 50 + 50 = ?`. L1 `= 300`, C ticked.
- **sol2** (chapter "Solution 2: blocks of twenty"; board off): L0 `n -> n + 20`. L1 "same last digit", `20 = 5 x 4`, "same leftover after fours" (example chips 12 -> 32, unmarked).
  L2 a number line repeating in blocks 1-20, 21-40, ... L3 block strip; odd cells, 10 and 20 grey out. L4 4, 6, 14, 16 green. L5 8, 12 green; 2, 18 crossed; "6 in each block".
  L6 `1000 ÷ 20 = 50 blocks`, `50 x 6 = 300`. L7 pill "long list, even blocks".
- **traps**: L0 card A `100 + 100 = 200`. L1 `12^{12}` ends in 6 (green). L2 card E `4 x 100 = 400`. L3 `22^{22}` ends in 4 (red). L4 card B `100 + 100 + 50 = 250`, "eights skipped".
  L5 card D `100 + 100 + 50 + 100 = 350`, "eights not halved".
- **variant** (chapter "Your turn: ending in three"): card "For how many n from 1 to 240 does nⁿ end in 3?", the 3 in violet. **try2**: same card, countdown.
- **variant-answer** (chapter "Ending in three: the answer"): L0 block strip (y 250-430; wheels below it, centre (560, 660), radius 120, text right of x 800); even columns, then columns 1 and 5 grey out. L1 wheel 9 <-> 1, column 9 greys out.
  L2 wheel 3, 9, 7, 1 with station 3 (power 1) lit, "n = one more than a multiple of 4". L3 3 crossed, 13 green (`13 = 12 + 1`).
  L4 wheel 7, 9, 3, 1 with station 3 (power 3) lit, "n = three more than a multiple of 4". L5 7 green (`7 = 4 + 3`), 17 crossed, "2 in each block".
  L6 `240 ÷ 20 = 12 blocks`, `12 x 2 = ?`. L7 `= 24`.
- **recap**: L0 the wheels for 2, 4, 6, 8 in a row. L1 one block of 20 highlighted in a long strip, no counts. L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 200: only endings 4 and 6 · B 250: eights skipped · D 350: twos halved, eights not · E 400: all of 2, 4, 6, 8, no multiple-of-4 check.

## Thumb
Chip "AMC 10 Practice", hook **"Too Big to Write?"** ("Write?" red). Figure: big tiles `12^{12}`, `347^{347}`, `998^{998}`, each with a "?" box for its final digit. No greens, no wheel, no counts, no choices.
Picked over "1,000 Powers: How Many End in 6?" (near the parent's title) and "Can You Tame 1000^1000?" (names a power that isn't the question).
Query test: "AMC 10 units digit problem", "units digit of n^n" -> description lines 1 and 4; "AMC 10 number theory" -> title.

## As built (differences from the plan above)
- Full board: 76 px row pitch (x 380-1544, y 200-656); narrow board (columns 2, 4, 6, 8) at x 200-664, y 200-680; tallies sit under their columns, "even!" in the 4 tally's place until the tally arrives.
- "+10" hops are three chips left of column 2 (between rows) on L3 of sol1-two-eight; column 8 marks 38 and 998 as "no" on "half again"; 992 turns green on "half".
- sol2: L1 shows `20 = 5 x 4`, "same last digit", "same leftover after fours" and a `12 -> 32` chip; L2 a row of blocks 1-20, 21-40, 41-60, ..., 981-1000; the strip (y 250-430) follows.
- variant-answer: strip at y 160, wheels at (560, 600) R 120 with step numbers, equations from x 810; chip/labels per brief. Recap L1: row of eight "20" blocks, the first filled.
- Thumb: three tiles `12^12`, `347^347`, `998^998` with "?" boxes, hook "Too Big to Write?".
