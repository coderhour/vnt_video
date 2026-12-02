# Builder brief: 2026-12-01-hundred-can-stacks

Question `amc_practice_amc10_algebra_template:c4-085` (AMC 10, level 5). Answer **20 (choice C, correct_index 2)**.
59 narration lines. Hook pattern: real-world setup (100 cans stacked in rows that grow by the same amount).
Sign-off: `<SignOff text="Keep that pencil moving!" />` on recap line index 2 (the last line, `at(scene, 2, 0.1)`).
Title: "How Many Arithmetic Sequences Sum to 100? | AMC 10 Algebra". Thumb hook: **"Count Every Stack"**.
Related (not a duplicate): `2026-11-29-step-lists-to-100` (AMC 8: first term fixed at 1). Here the first term is free, so
each length needs its own count. Nothing is shared at runtime.

Words on screen: "terms", "step" (= common difference d), "first", "last". Use n for the number of terms (the voice says "n" once).
Spoken "first plus last" is on screen as `n × (first + last) = 200` (KaTeX `n\times(\text{first}+\text{last})=200`).

## Can stack figure (intro, question, Thumb, sol2)
- Cans = circles, Ø 40 px, light grey-blue fill (`#cfd8e3`) with a darker rim. Rows centred on one vertical axis, top row shortest.
- Intro stack: rows 9, 10, 11, 12, 13, 14, 15, 16 (8 rows, 100 cans; a real solution, no count shown). 16 × 40 = 640 px
  wide, 8 × 40 = 320 px tall. Centre around (960, 470). Rows drop in top to bottom over line 1 (one row every ~8 frames)
  with a small counter "cans: 100" that reaches 100 at the end of line 1. Show a small "+1" label beside each row edge
  (rows grow by the same amount). Line 2: a "?" pill "how many stacks?" fades in.
- Don't draw a stack whose row count is the answer (never 20 rows).

## Scenes
1. **intro** (≤ 8 s): stack above from frame 0. No text card beyond the "+1" labels and the counter.
2. **question**: stack slides to the left third (scale 0.6); question card on the right with the full prompt (KaTeX). Line 1 is
   the shared name line. Lines 4–5: choice row A 18, B 19, C 20, D 22, E 27 (`Choices`), each chip pops as it is read.
   Full question visible by ~8–10 s.
3. **asked**: highlight (`Mark`) "three or more", "positive integers" on line 1; "common difference … positive integer" and
   "sum of 100" on line 2. Side notes: `n ≥ 3`, `every term ≥ 1`, `step d ≥ 1`, `sum = 100`.
4. **try1**: PauseCard, `<Countdown seconds={5}>`, question still visible.
5. **sol1-pairs**: chips `7 10 13 16` (line 1), arcs pairing 7↔16 and 10↔13 each labelled 23 (line 2). Line 3: a second row
   underneath, reversed `16 13 10 7`; each column sums to 23; show `4 × 23 = 92 = 2 × 46` (46 = the list's sum).
   Line 4: rule card `n × (first + last) = 2 × sum`, then `= 200` swaps in (green).
6. **sol1-lengths**: line 1 `1 + 2 + … + n` (smallest sum: start 1, step 1). Line 2: `1 + … + 13 = 91` ✓ green,
   `1 + … + 14 = 105` ✗ red ("> 100"). Line 3: `3 ≤ n ≤ 13`, `n` divides 200. Line 4: `200 = 2·2·2·5·5`, then a strip
   of chips 3…13 where 4, 5, 8, 10 light up green and the others grey out.
7. **count5** (chapter "Counting each length"): put a small persistent tally card top-right: `n=4: ?`, `n=5: ?`, `n=8: ?`,
   `n=10: ?` (filled in as each length finishes; order on the card 4, 5, 8, 10).
   Line 1: `5 × (first + last) = 200 → first + last = 40`. Line 2: middle chip `20` (centre of a 5-chip row), step 1 row
   `18 19 20 21 22`. Line 3: step 9 row `2 11 20 29 38`, then a ghost row step 10 `0 10 20 30 40` with the 0 in red ✗.
   Line 4: `steps 1–9 → 9` and the tally fills `n=5: 9`.
8. **count4**: line 1 `first + last = 50`, middle pair adds to 50. Line 2: number line around 25 with the two middle terms
   at 25 − d/2 and 25 + d/2 (e.g. d=2 → 24, 26; label "whole numbers → step even"). Don't show unspoken numbers like 24.5.
   Line 3: step 16 row `1 17 33 49`.
   Line 4: `d = 2, 4, …, 16 → 8`; tally `n=4: 8`.
9. **count8**: line 1 `first + last = 25`. Line 2: `2·first + 7·d = 25` → 25 odd → d odd. Line 3: rows
   `9 10 11 12 13 14 15 16` and `2 5 8 11 14 17 20 23` (8 chips each; keep chips ≥ 48 px, two rows may need 2 lines of 4 —
   check width). Line 4: `2·first = 25 − 35 = −10` red ✗; tally `n=8: 2`.
10. **count10**: line 1 `first + last = 20`, `2·first + 9·d = 20` → d even. Line 2: row `1 3 5 … 19` (10 chips or 1 3 5 … 19),
    `d = 4: 2·first = 20 − 36 < 0` ✗; tally `n=10: 1`.
11. **sol1-total**: tally card moves centre: `8 + 9 + 2 + 1 = 20`; Answer reveal on line 2 ("20, choice C"), chime at END of line 2.
12. **sol2-blocks** (chapter "Solution 2: Blocks"): can stack 22, 24, 26, 28 (4 rows, 100 cans; scale cans to ~26 px so 28 fit,
    or draw each row as a bar of cans). Colour the first 22 cans of every row green ("top row" block) and the extra cans purple
    in 2-can step blocks: row 1 has 0 step blocks, row 2 has 1, row 3 has 2, row 4 has 3 (a staircase on the right).
    Line 3: count labels `0, 1, 2, 3` beside the rows → `6 steps`. Line 4: `4·top + 6·step = 100` and the check
    `4·22 + 6·2 = 88 + 12 = 100`.
13. **sol2-table**: table n = 3…13, column `n·top + T·step`:
    3: 3t+3s ÷3 ✗ · 4: 4t+6s ✓ · 5: 5t+10s ✓ · 6: 6t+15s ÷3 ✗ · 7: 7t+21s ÷7 ✗ · 8: 8t+28s ✓ · 9: 9t+36s ÷9 ✗ ·
    10: 10t+45s ✓ · 11: 11t+55s ÷11 ✗ · 12: 12t+66s ÷6 ✗ · 13: 13t+78s ÷13 ✗  (write "top" and "step" if it fits; reason
    column: "both ÷3, 100 isn't"). Line 1 highlights row 6, line 2 row 7, line 3 the other ✗ rows together then the 4 ✓ rows
    glow. Line 4: row 5 expands `5·top + 10·step = 100 → top + 2·step = 20 → 9`. Line 5: small "pairing vs blocks" note.
14. **traps** (chapter "Common traps"): one red trap card per choice, sums visible:
    - E 27: `20 + 7 = 27`; flat lists drawn as chips `20 20 20 20 20` + "6 more flat lists" (they are 25×4, 10×10, 5×20, 4×25,
      2×50, 1×100: optional small list); ✗ "step ≥ 1".
    - A 18: `20 − 2 = 18` (the two n=8 lists greyed out on the tally).
    - B 19: `20 − 1 = 19` (the n=10 list `1 3 5 … 19` greyed out).
    - D 22: `8 + 11 + 2 + 1 = 22` with "steps 0–10 = 11" for n=5; line 6 shows `20 20 20 20 20` (flat) and `0 10 20 30 40`
      (starts at 0) both crossed.
15. **variant** + **try2** (chapter "Your turn: a variant"): card "Same rules, sum = 50". PauseCard `seconds={5}`.
16. **variant-sol**: line 1 `n × (first + last) = 100`. Line 2 `1+…+10 = 55` ✗ → `n ≤ 9`; chips 3…9, only 4, 5 green.
    Line 3: middle `10`, `d = 1, 2, 3, 4` → 4 (first terms 8, 6, 4, 2). Line 4: middle pair sum 25 → `d = 1, 3, 5, 7`
    (first terms 11, 8, 5, 2; e.g. `2 9 16 23`). Line 5: `4 + 4 = 8` success green (no chime needed, or a soft one at line end).
17. **recap** (chapter "Recap"): card `n × (first + last) = 2 × sum`; line 2 "lengths that fit → count steps"; line 3 SignOff
    `text="Keep that pencil moving!"`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook **"Count Every Stack"** (96 px; no word shared with the title); the can stack 9…16 (8 rows) big
on the right, with a red "?" beside it. No answer, no 20 anywhere, no choice row.

## Coordinates check
No geometry; the only drawn figures are can stacks (all real 100-can solutions: 9…16 and 22/24/26/28) and number chips. Never
show a stack/row count equal to 20 before the reveal. Chip rows of 10 (n=10) at 48 px font need ≥ 90 px pitch: 10 × 90 = 900 px, fits.
