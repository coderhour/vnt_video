# Builder brief: 2026-12-25-ten-points-above-the-rest

Question: `amc_practice_amc10_algebra_template:c7-007` (AMC 10-style, level 4). **Answer C = 22.** Choices A 3, B 20, C 22, D 23, E 24.
Prompt: In a class of \(25\) students, each test score is a whole number from \(0\) to \(100\). A student earns a star if their score is more than \(10\) points above the mean score of the other \(24\) students. What is the largest possible number of students who earn a star?
Core trick: rewrite "10 above the mean of the others" as a total (24 gaps adding to more than 240, or 25x > T + 240), then test the weakest star student.
Variant: 21 students, extra help if more than 20 points BELOW the mean of the other 20; largest number helped = **16** (twist: 4 × 100 = 400 is exactly the limit, not more).
Hook pattern: guess first (as assigned). Sign-off: "You have got this!". Chip "AMC 10-style". App-first: `mp4: pending`, no mp4 render.
`caption_digits: true`, with `captions` overrides keyed by the exact line text: if a line is reworded, move its override too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py. Re-run `verify.py` (about 7 s) after any reword.

## Main figure: the class (one component)
25 student tokens (circle head + shoulders, or a rounded dot) in a 5 × 5 grid; props: score per token, starred or not, highlighted token.
Grid: columns x = 180, 320, 460, 600, 740; rows y = 200, 330, 460, 590, 720 (token about 90 px wide; all above y = 860). Right panel for text and equations: x from 900 to 1860.
Fill the grid row by row, star students first. So "22 and 3" = four full rows plus 2 tokens starred, last 3 tokens of the bottom row without. Score labels sit inside or under a token, at 48 px or more only for the tokens being discussed; elsewhere use one group label ("22 × 100", "3 × 0").
Colours: star students green, the student being checked violet with a ring, students without a star grey, traps red. Star = small gold star at the token's corner.

Second figure: gap bars. Vertical score scale 0–100 (y = 780 for 0, y = 230 for 100, 5.5 px per point). The checked student's score is a violet line across; each other student is a column up to their score, and the space from column top to the line is the gap, filled amber with its size.
Scores 80, 90, 100 are 80 → y 340, 90 → y 285, 100 → y 230. If 55 px gaps look too small, zoom the axis to 70–100 with a visible axis break and label the ends; never draw it unlabelled.

## Never show early
- 22 as the answer: no green choice mark, no "C" and no 22-star class before `sol1-lowest` L6 (bound) and `sol1-build` L5 (badge). In intro / question the class has "?" on the tokens, never a real split.
- "3 students without a star" not before `sol1-lowest` L6. Two such students are shown on L5 only.
- 240 not before `sol1-target` L2.
- Variant: 400 only from `variant-sol` L1, 5 from L4, 16 only on L5. Pause cards show no working.

## Scenes (L1 = first line)
**intro**: 5 × 5 class on screen from frame 0, all neutral with "?"; choices not shown. L1 a dashed "others' average" line with "+10" above it. L2 a counter reads "? of 25".

**question**: full prompt card and choice row from L1, small class beside it. L1 "25 students", "whole numbers 0 to 100" marked. L2 one token ringed, the other 24 bracketed "other 24: mean", chip "more than 10 above → star". L3 "largest possible number" marked.

**asked**: L1 small name moment, no wordmark. L2 token A ringed with its other 24 lit, then token B ringed with ITS other 24 lit (A is now among them): the groups differ. L3 goal chip "we pick the scores → most stars".

**try1**: `<Countdown seconds={5}>`, question and choices visible.

**sol1-gaps** (gap bars, 4 students): L1 "average" chip changes into "gaps". L2 formula "gap = your score − their score". L3 you = 100 (line), columns 80, 90, 100. L4 gaps 20, 10, 0 fill in; row `(20 + 10 + 0) ÷ 3 = 10`. L5 row `(80 + 90 + 100) ÷ 3 = 90`, `100 − 90 = 10`; the two 10s linked. L6 rule card "average gap = your score − mean of the others", with the reason row `((100−80) + (100−90) + (100−100)) ÷ 3 = 100 − (80+90+100) ÷ 3`.

**sol1-target**: L1 "average gap > 10". L2 "24 gaps", `24 × 10 = 240`. L3 box "sum of the 24 gaps > 240"; this box stays on screen through `sol1-lowest` and `sol1-build`.

**sol1-lowest**: class grid. L1 several star tokens; the lowest-scoring one is ringed "lowest star score". L2 arrows from it to the other star students, tag "gap ≤ 0". L3 those tokens dim; the ones without a star light up amber. L4 one gap bar from 0 to 100, "at most 100". L5 two amber tokens: `100 + 100 = 200 < 240 ✕`. L6 a third amber token: `300 > 240 ✓`, "at least 3 without a star", then `25 − 3 = 22`, "at most 22". Keep the number of star tokens undefined ("…") until L6.

**sol1-build**: L1 "at most 22 ✓ · reachable?". L2 grid fills: 22 × 100, 3 × 0. L3 one token ringed: "21 gaps of 0", "3 gaps of 100". L4 `300 > 240 ✓`, note `300 ÷ 24 = 12.5 > 10`; all 22 stars pop on together. L5 `Answer` badge "C · 22", chime at line end (the strong beat).

**sol2-rule**: rows on the right, one per line, all kept. L1 a bracket round all 25 tokens "T". L2 one token lifts out: "x" and "others: T − x". L3 `x > \dfrac{T − x}{24} + 10`, then `24x > T − x + 240` (show "24 × 10 = 240"). L4 `+x` on both sides, `25x > T + 240`, boxed.

**sol2-test**: box `25x > T + 240` stays. L1 23 tokens starred with "?", lowest one "m". L2 `T ≥ 23m`. L3 `25m > 23m + 240`. L4 `2m > 240`, then `m > 120`. L5 scale 0–100 with 120 above its top, ✕; small rows "24 stars: m > 240 ✕", "25 stars: 0 > 240 ✕". L6 switch to the 22 × 100, 3 × 0 class: `T = 2200`, `T + 240 = 2440`. L7 `25 × 100 = 2500 > 2440 ✓`, "22" (a soft tick; no second big reveal). L8 two small cards: "Gaps: one student vs the rest" / "Total: one rule for everybody".

**traps**: one red card per choice.
L1 E 24: 24 × 100 and 1 × 0; `gaps: 1 × 100 = 100`, "beats the mean, but 100 < 240 ✕" (bank story).
L2 D 23: 23 × 100 and 2 × 0; `100 + 100 = 200 < 240 ✕`.
L3 B 20: 20 × 100 and 5 × 50; `4 × 50 = 200 ✕`, `5 × 50 = 250 ✓`, `25 − 5 = 20`; note "0 is allowed, and it does more".
L4 A 3: the 3 grey tokens circled, "these have no star" (bank story); `25 − 3 = 22`.
B and D are worded "what you'd get if…".

**variant**: card with the full text. L1 21 tokens (3 rows of 7), scores 0–100. L2 "more than 20 BELOW" marked, arrow down, "other 20: mean". L3 "largest number helped?".
**try2**: `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: the gap is now "their score − your score" (say so on screen). L1 `20 × 20 = 400`, "sum of gaps > 400". L2 highest helped token ringed, the other helped ones tagged "gap ≤ 0". L3 `4 × 100 = 400`. L4 "400 is not more than 400 ✕", `5 × 100 = 500 > 400 ✓`. L5 5 × 100, 16 × 0; `500 ÷ 20 = 25 > 20 ✓`, `21 − 5 = 16`, badge "16", chime at line end.

**recap**: L1 a row of star tokens with the lowest one ringed, "check the one who just gets in". L2 "average > 10" → "total > 240". L3 `<SignOff text="You have got this!">`.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook "Half the / Class?" at 96 px, "Class?" in red. Figure, big on the right: the 5 × 5 class, every token neutral, one ringed with a gold star, and a large gold star with "?" over the grid. No numbers and no real split.

## Title + thumb pairs considered
1. "How Many Can Beat the Average by 10+? | AMC 10 Algebra" + "Half the Class?" (chosen: the whole puzzle in one line, and the thumb adds a guess to argue with)
2. "25 Students, How Many Stars? | AMC 10 Averages Problem" + "Beat the Rest!" (runner-up: has the numbers, but "stars" means nothing before the question is read)
3. "Can Most of a Class Beat the Average? | AMC 10 Algebra" + "By 10 Points?" (a yes/no, less to guess)
4. "Everyone Above Average? | AMC 10 Averages Problem" + "25 Kids, ? Stars" (different puzzle)
5. "Think It's 24 Stars? | AMC 10 Mean Problem" + "Forgot the 10!" (gives away the trap)
Query test: "AMC 10 average problem", "AMC 10 mean test scores problem", "AMC 10 algebra inequality word problem": covered by the title and the first description lines.
