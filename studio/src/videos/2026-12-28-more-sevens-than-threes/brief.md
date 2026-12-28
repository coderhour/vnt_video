# Build brief: 2026-12-28-more-sevens-than-threes

Question `amc_practice_amc10_counting_template:c1-490` (AMC 10, level 4). Answer **C = 220** (index 2). Variant (three-digit numbers from the digits 1 to 5, more 5s than 1s) answer **40**.
Parent: `2026-12-15-more-twos-than-ones` (same lock, case table, mirror bins and trap cards).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many integers from \(1\) to \(999\) have more digits equal to \(7\) than digits equal to \(3\)?"
Choices: A \(200\), B \(216\), C \(220\), D \(280\), E \(440\).

## What differs from the parent
- Base ten, not base 3: no place-value or base conversion scene. **3 dials**, each 0 to 9, not 7 dials of 0/1/2.
- The two digits are 7 (more) and 3 (fewer). All other digits (eight of them: 0 1 2 4 5 6 8 9) are neutral, not only 0.
- Solution 1 sorts by the number of **7s** (the parent sorts by the number of 1s, the smaller side).
- The tie table has two rows (none, one of each). Answer is choice C; every trap story is new. The variant has no 0 and no leading-zero step.
- Remove from any copied code: 2186, 2187, 897, 393, 242, base-3 subscripts, "Half of 2186?", "Keep that pencil moving!".

## Global rules
- Every code is a row of rounded dial tiles. **7 = green `#0cc281`, 3 = purple `#7b61ff`, every other digit light grey**. In the variant 5 = green, 1 = purple.
- An open dial shows "8 choices" or "9 choices" as a label under it, never a random digit that could read as the only choice.

## Not on screen too early
- 220 or a highlight on C (beyond the plain choice row): not before sol1-more L5. L4 shows `192 + 27 + 1 = ?`.
- 192 not before sol1-one L4, 27 not before sol1-more L2.
- 560 not before sol2-ties L4, 440 not before L5, `440 ÷ 2 = 220` not before L6 (sol2-mirror L5 shows only `(1000 − ties) ÷ 2`).
- Trap red marks and sums only in traps. 45 and 80 not before variant-answer L3, 40 not before L4.

## Scenes
- **intro**: lock with 3 dials from frame 0. L0 the dials step digit by digit and settle on `7 3 7`. L1 the 7s glow green, the 3 purple; tag "more 7s than 3s?".
- **question**: L0 name line, lock shrinks to a corner. L1-L2 full question card. L3 choices A to C as read, L4 choices D and E, all neutral.
- **asked**: L0 tiles `7 3 7`, "two 7s, one 3", tick. L1 tiles `3 7 0`, "one 7, one 3: tie", grey cross. L2 `7` becomes `0 0 7` and `37` becomes `0 3 7`: grey 0 tiles slide in on the left.
  L3 tiles become the lock dials; goal pill "count codes with more 7s than 3s".
- **try1**: pause card, question and choices visible.
- **sol1-one**: case table `number of 7s | places | other dials | codes`, filled row by row. L0 empty table. L1 row 0: 0. L2 one green 7 steps through the 3 dials (ghosts, x3 counter, step from dial to dial); a purple 3 beside it is crossed out, "tie".
  L3 digit strip 0 to 9 with 3 and 7 struck, eight left; "8 choices" under both open dials. L4 row 1: `3 x 8 x 8 = 192`.
- **sol1-more**: L0 two green 7s and one open dial; the open dial steps through 3 places. L1 digit strip with only 7 struck, the 3 circled; example `7 3 7`, "2 beats 1". L2 row 2: `3 x 9 = 27`. L3 `7 7 7`, row 3: 1.
  L4 `192 + 27 + 1 = ?`. L5 `= 220`, choice C lights green.
- **sol2-mirror**: L0 code `7 3 7` with swap arrows 3 <-> 7. L1 it becomes `3 7 3`, colours swap with the digits. L2 a loop arrow back; bins "more 7s" and "more 3s" joined by pairing arrows, "same size".
  L3 third bin "ties", off to the side: `3 7 0` becomes `7 3 0`, still in the bin (do NOT draw ties as fixed by the swap). L4 "1000 codes" over all bins, `0 0 0` drops into ties. L5 strip `(1000 − ties) ÷ 2`.
- **sol2-ties**: L0 three open dials, "8 choices" each. L1 `8 x 8 x 8 = 512`. L2 a purple 3 takes one of 3 dials, then a green 7 one of the 2 left. L3 `3 x 2 x 8 = 48`. L4 "two 3s + two 7s = 4 dials", crossed; `512 + 48 = 560`.
  L5 `1000 − 560 = 440`. L6 `440 ÷ 2 = 220`, "Same answer!". L7 tip card "Pick it when a swap flips the question and the ties are easy to count".
- **traps**: L0 card E `1000 − 560 = 440`, both side bins lit. L1 the "more 3s" bin fades, `÷ 2`. L2 card D `560 ÷ 2 = 280`, "halved the ties". L3 card B `220 − 4 = 216`. L4 the four codes: `7 7 7`, then `3 7 7`, `7 3 7`, `7 7 3`. L5 card A `220 − 20 = 200`.
- **variant**: L0 three tiles and a strip of digits 1 to 5; example `2 5 5` ("repeats are fine"). L1 card "How many three-digit numbers with digits 1 to 5 have more 5s than 1s?".
- **try2**: pause card, variant card visible.
- **variant-answer**: L0 `5 x 5 x 5 = 125`. L1 strip with 1 and 5 struck (2, 3, 4 left), `3 x 3 x 3 = 27`. L2 `3 x 2 x 3 = 18`. L3 `27 + 18 = 45`, `125 − 45 = 80`. L4 `80 ÷ 2 = 40`.
- **recap**: L0 the two bins and the mirror, "same size". L1 three steps "count the ties -> take them out -> ÷ 2". L2 `<SignOff text="See you at the next one!" />`.

## Figure layout (checked: three tiles centred on x = 960, equal gaps)
- Big lock (intro): tiles 200 x 240, centres x = 720, 960, 1200, y = 430. Table scenes: tiles 120 x 144, centres x = 300, 450, 600, y = 330; table from x = 860 to 1840.
- Bins: "more 7s" x 160-640, "more 3s" x 720-1200, same width and height because they are the same size; "ties" x 1320-1800 with a gap. Label bin sizes only when spoken; bins are not to scale, so add no area claim.

## Traps in one line each
A 200: twenty short, no single slip claimed · B 216: misses 777, 377, 737, 773 · D 280: halves the ties · E 440: both sides, not halved.

## Thumb
Chip "AMC 10 Practice", hook **"Who's Ahead?"** ("Ahead?" red). Figure: the big lock on `7 3 7`, 7s green and 3 purple. No sums, no swap arrows, no choice row.
Title shares no key word with it. The title gives the puzzle and its range; it beat "From 1 to 999: Where Do 7s Beat 3s?" because it asks for a count.

## As built (2026-12-28)
- Written from scratch against the parent's primitives; every reveal keyed to `words.json` (`wf`, throws if a phrase is missing). Badge "AMC 10-style · Level 4".
- Table scenes use square 120 px tiles (pitch 190, centres x = 260, 450, 640) and a table 860-1840 with columns 7s / places / others / codes; digit strips are two rows of five.
- Mirror scene: bins at x 160-640, 720-1200, 1320-1800 (ties appear at "tie"); "same size" pill above the gap; formula strip after the bins fade.
- Trap cards: E (440, both bins, then "÷ 2"), D (280, "halved the ties" struck), B (220 − 4, the four codes in a 2x2 grid), A (220 − 20).
- Variant: strip of digits 1-5 and an open lock; example `2 5 5`; variant-answer stacks 125 / 27 / 18 / 45 / 80 and a green 40 circle.
- Thumb: "Who's Ahead?" with the big 7 3 7 lock.
- After review: asked scenes and the pause card show the question, choices and lock; the question scene starts with the small lock in the corner; `0 0 0` pops into the ties bin; header "000 to 999: 1000 codes".
