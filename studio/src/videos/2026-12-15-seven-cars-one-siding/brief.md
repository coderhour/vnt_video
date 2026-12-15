# Builder brief: 2026-12-15-seven-cars-one-siding

Question `amc_practice_amc10_mixed_template:c2-020` (AMC 10, level 5). Answer **429 (choice B)**.
Choices: A 132, B 429, C 572, D 1430, E 3432.
Contract: `narration.json` (60 lines, `caption_digits: true`) + `verify.py` (asserts everything below, prints the grid).
`meta.json` has `"mp4": "pending"`: app-first, do NOT render video.mp4. Its description has a `CHAPTERS` placeholder line to
replace with tts.py's chapter list.
Hook pattern: which is bigger / guess first ("Do more arrival orders work, or jam? Guess first!"; answered in the recap: 429 of 5040 work, most jam).
Sign-off: "Keep exploring!" (`<SignOff start={at('recap', 3, 0.1)} text="Keep exploring!" />`).

## Title + thumb
Title: "7 Train Cars, One Dead-End Track | AMC 10 Counting" (50 chars). **Thumb hook: "Work or Jam?"** ("Jam?" in red #ef4343).
Pairs considered: (1) "7 Train Cars, One Dead-End Track" / "Work or Jam?" (chosen: problem number + the two concrete nouns a
searcher types, the thumb carries the guess-first hook, no shared words); (2) "Sort 7 Train Cars With One Siding" / "Which Orders Jam?"
(runner-up: "sort" sounds like a coding task and "siding" is a word kids don't search); (3) "Can These Train Cars Leave 1 to 7?" /
"Guess First!"; (4) "Railway Siding Puzzle: 7 Cars" / "Most Orders Jam?"; (5) "Last In, First Out: 7 Train Cars" / "Work or Jam?".
Query test: "AMC 10 counting train cars", "railway cars dead end siding problem", "stack permutations Catalan" -> title has
train cars / dead-end / AMC 10 Counting; description line 1 + 4 have railway, siding, stack, Catalan numbers.

## The figure (shared): track + siding (screen y grows down)
- Main track: a horizontal rail at y = 330 from x = 140 to x = 1780. Junction J at (960, 330).
- Arrival side = RIGHT of J: waiting cars queue at x = 1060, 1185, 1310, ... 1810 (125 px pitch), the NEXT car nearest J. Reading
  left to right = arrival order.
- Exit side = LEFT of J: cars that leave slide left; the first car out goes furthest left (x = 150, 268, 386, ... 858: 118 px pitch, so 7 cars clear J),
  so the exit line also reads left to right = 1, 2, 3 ... Label it "EXIT" (left end), arrival end "ARRIVE".
- Siding = a vertical dead-end spur going DOWN from J to a buffer stop at y = 830 (keep above 860). Cars stack from the
  bottom up (first in sits at the bottom, against the buffer), slot centres y = 790, 718, 646, 574, 502, 430 (72 px pitch,
  6 slots: max 6 cars ever wait, e.g. order 7,6,...,1). "On top" = higher on screen = nearest J: matches the voice literally.
- Car = rounded rect 112 x 62, soft fill, its number ≥ 48 px. Same car colour for the same number in every scene.
- Moves step slot to slot (never tween a car through another car or off the rails): arrive -> J -> either exit or down the spur.
- The question scene can scale this figure down (e.g. 0.75) under/next to the question text; the full question must be on
  screen by ~8 s.

## Scenes
**intro** (figure from frame 0): 7 cars queued on the arrival side in a scrambled order (use 4, 1, 3, 2, 7, 5, 6: it
happens to work, never say so). Line 1: siding spur draws in. Line 2: two big pills appear, green "WORK ✓" and red "JAM ✗",
with a "?" between them. No numbers 429/5040 anywhere here.

**question**: full question text (KaTeX for numbers) + the figure. Line 2 numbers on the cars; line 3 a car demo-path to exit and a
second down the spur (ghost arrows only); line 4 "last in, first out" label next to the spur; line 5 the exit line shows empty
slots "1 2 3 4 5 6 7"; line 6 the choices row A–E (132, 429, 572, 1430, 3432), no highlight.
**asked**: line 1 a stack-of-plates icon next to the spur ("only the top one" arrow at the top car). Line 2: 
`7! = 7×6×5×4×3×2×1 = 5040` row and "how many leave as 1, 2, …, 7?" goal pill.
**try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-three**: left: the six orders of 3 cars as a column (123, 132, 213, 231, 312, 321). Right: a 3-car figure.
Line 2: highlight 231 in the list; car 2 goes down the spur (bottom slot). Line 3: car 3 lands on top of car 2.
Line 4: car 1 goes to exit; car 2 pulses red under car 3, red "Stuck!" tag. Line 5: 231 gets a red ✗, the other five
get green ✓ one by one; big "3 cars → 5 orders".
**sol1-split** (7-car figure): line 1 a spotlight on the first arriving car. Line 2: car 4 arrives first and drops to the bottom
slot. Line 3: in the arrival queue, brace cars 1, 2, 3 (green, "small cars") right after 4, then 5, 6, 7 (purple, "big cars").
Line 4: a GHOST car 6 drops onto car 4, red ✗ "blocks 4" (then fades: it's the "what if"). Line 5: the green group runs
through (one working order, e.g. 2,1,3 with 4 as the floor) while 4 stays put. Line 6: car 4 leaves; the siding is empty;
the purple group runs through. Line 7: equation `5 × 5 = 25` with 5 under each brace (reuse "3 cars → 5" chip).
**sol1-table**: a table row "cars: 0 1 2 3 4 5 6 7" / "orders: 1 1 2 5 14 42 132 ?" filled cell by cell on its line
(line 2 fills 0, 1, 2; the 3-cars cell = 5 from before, filled on line 2 too). Below it, a sum row per n:
- line 3-4 (n = 4): chips "first car 1 | 2 | 3 | 4" with `1×5`, `1×2`, `2×1`, `5×1` (small group × big group) then
  `5 + 2 + 2 + 5 = 14`; cell 4 = 14.
- line 5: `14 + 5 + 4 + 5 + 14 = 42`; line 6: `42 + 14 + 10 + 10 + 14 + 42 = 132`.
- line 7-8 (n = 7): `132 + 42 + 28 + 25 + 28 + 42 + 132` built left to right (25 in the middle on line 7, the rest on line 8),
  the row is symmetric: colour mirror pairs alike.
- line 9: `= 429`, cell 7 = 429, answer badge **B 429** (chime at the END of the line). **Never show 429 before this line.**
  Each sum row replaces the previous one (one row at a time) and must end before x ≈ 1880.
**sol2-moves**: line 2: one car = chip pair "IN" (green) "OUT" (purple), straight-out car shown as IN then OUT at once.
Line 3: 14 empty chip slots. Line 4-5: a running counter "INs so far / OUTs so far" with the rule `OUTs ≤ INs`.
Lines 6-8 use the example word **IN IN OUT IN OUT OUT** (3 cars): line 6 the OUT chips get labels 1, 2, 3 in order;
line 7 an arrow from each OUT back to the latest unmatched IN (OUT#1 -> IN#2, OUT#2 -> IN#3, OUT#3 -> IN#1), copying the
number onto that IN, so the INs read 3, 1, 2; line 8 the arrival order `3, 1, 2` pops out (verify: `decode('IIOIOO') == (3,1,2)`).
**sol2-grid**: corner lattice 8 × 8 (i = INs 0..7 across, j = OUTs 0..7 up), 96 px pitch, corner (i, j) at
(200 + 96 i, 830 − 96 j): (0,0) bottom-left at (200, 830), (7,7) top-right at (872, 158). Diagonal y = x drawn dashed;
the region above it greyed. Line 1-2: the example path RIGHT, RIGHT, UP, RIGHT, UP, UP on the small corner of the grid.
Line 3: show the rule at one corner (e.g. (4,2): 9 = 4 + 5, arrows from left and from below). Line 4: fill the numbers
row by row (values from verify.py, `[outs j]` across `i = 0..7`):
```
j=0: 1 1 1  1  1   1   1   1
j=1:   1 2  3  4   5   6   7
j=2:     2  5  9  14  20  27
j=3:        5 14  28  48  75
j=4:          14  42  90 165
j=5:              42 132 297
j=6:                 132 429
j=7:                     429
```
(corners above the diagonal stay empty; numbers ≥ 48 px won't fit 3 digits in 96 px at full width: use 44–48 px tabular,
or 104 px pitch shifting the origin left, as long as the top row stays above the stage). Top corner 429 gets a green ring.
Line 5: highlight the diagonal 1, 1, 2, 5, 14, 42, 132, 429 and fly a copy of the sol1 table beside it (right panel x ≥ 1000).
Line 6: "matching in / out steps, like brackets" card: `( ( ) ( ) )` under IN IN OUT IN OUT OUT.
**traps**: one red trap card per line, value big:
A `132` = "6 cars" (table cell 6 highlighted); D `1430` = "8 cars" (extra cell 8 = 1430 appended to the table, only now);
E `3432` = "all grid paths" with a red path crossing above the diagonal, side note `C(14,7) = 3432` (not spoken: keep small,
or drop it); C `572` = "not in the table" with the table row 1, 1, 2, 5, 14, 42, 132, 429, 1430 and no 572 in it.
**variant**: 6-car figure, car 3 at the front of the queue with a star. **try2**: pause, `<Countdown seconds={5}>`.
**variant-answer**: line 1 car 3 to the bottom of the siding, brace cars 1, 2 "2 ways"; line 2 brace 4, 5, 6 "5 ways";
line 3 `2 × 5 = 10`, green badge.
**recap**: line 1 `429 of 5040 work` (green) vs `4611 jam` (red) bar, the intro's WORK/JAM pills return with JAM winning;
line 2 the split picture: first car k, a group "smaller" and a group "bigger" (key idea card); line 3 the table again;
line 4 SignOff.

## Global rules
- Never show 429 (or a highlighted B) before sol1-table line 9. Never show 1430 as "8 cars" before traps.
- Every number the voice says is on screen on that line (5040, 25, the sums, 572, 3432, 10).
- "On top" always means higher on screen in the siding (closest to the junction).
- No animation passes through a choice value early (no ticking counters running past 132 / 429).

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`, 1280 x 720)
Chip "AMC 10 Practice". Hook "Work or Jam?" at 96 px ("Work or" dark, "Jam?" red #ef4343), top-left.
Figure, big, lower 60 %: the track with the siding spur going down, 4 numbered cars waiting on the arrival side
(e.g. 7, 1, 5, 3), two cars already in the siding (2 at the bottom, 6 on top of it: a visible jam), the exit side showing
empty dashed slots "1 2 3 …". A small red "?" by the siding. No answer, no choices, no captions, no 429 / 5040.
Check it at scale 0.25: numbers on cars must still read.
