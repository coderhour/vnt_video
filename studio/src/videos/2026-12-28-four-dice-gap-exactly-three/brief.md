# Build brief: 2026-12-28-four-dice-gap-exactly-three

Question `amc_practice_amc10_mixed_template:c4-113` (AMC 10, level 4). Answer **B = 55/216** (index 1). Variant (three dice, gap exactly 2) answer **2/9**.
Parent: `2026-12-24-dice-highest-5-lowest-2` (highest exactly 5, lowest exactly 2). Reuse its dice, Venn picture and three case columns.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y = 860, maths >= 48 px (`\dfrac`),
longest row ends before x = 1880, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
The bank has no figure. App-only (`"mp4": "pending"`): scenes + Thumb, no video.mp4. Replace `CHAPTERS` in meta.json after the voice step.

Prompt (verbatim): "Four fair six-sided dice are rolled. What is the probability that the largest number rolled minus the smallest number rolled is exactly \(3\)?"
Choices: A \(\frac{47}{216}\), B \(\frac{55}{216}\), C \(\frac{101}{216}\), D \(\frac{16}{27}\), E \(\frac{85}{108}\).

## What differs from the parent
- The parent fixes one window (2 to 5). Here only the gap is fixed, so there are THREE windows (1-4, 2-5, 3-6), each with 110 outcomes: 330/1296 = 55/216.
- New: window strip, x 3 step, traps C and E, variant. Traps A and D have the parent's idea but times 3 (282 and 768 outcomes).
- LEFTOVERS to avoid: 110/1296, 55/648, 47/648, 175/1296, 4/27, 16/81, 1/9, the treasure chest, "roll 1 ... roll 4" (four dice at once: say "die 1 ... die 4").

## Figure conventions
- Dice: white rounded squares (130 px, 4 px #333 border, radius 22) with standard pips. Row of four, gap 40: left edges x = 640, 810, 980, 1150 (full stage)
  or 140, 310, 480, 650 (left panel, algebra at x 980-1860). Place in the row = which die, so order matters.
- Colours for the window 2-5: 5 = purple #7b61ff (high end), 2 = green #0cc281 (low end), 3 and 4 = amber #f59e0b (middle). Red #ef4343 only for misses and traps.
- Window strip: tiles 1 to 6, 120 px, gap 20, left edge of tile n = 550 + 140(n - 1). The window frame starting at a: x = 550 + 140(a - 1), width 540 (four tiles).
  Move it in whole-tile steps, never stopping between tiles. A frame at a = 4 reaches x = 1510, over a dashed ghost tile "7" at x = 1390.
- The left tile in the frame is green ("smallest"), the right one purple ("largest"), whichever window is shown.

## Not on screen too early
- The window frame and the count 3: not before sol1-windows. 256 not before sol1-misses L0. 110 not before sol1-misses L7. 330 not before sol1-total L1.
- 55/216 as the answer, or any highlight on choice B, not before sol1-total L3 (L2 ends with `330/1296` and "÷ 6" arrows, result blank).
- 12 and 48 not before variant-answer L4, 2/9 not before L5 (after the short pause).
- Intro dice, thumb and pause cards: never a count or a window frame.

## Scenes
- **intro**: frame 0 four dice 6, 2, 4, 2 (a gap of 4, so it answers nothing). L0 tags "highest" on the 6 and "lowest" on one 2, then `highest − lowest`. L1 `= 3 ?`
  replaces the tags and the dice go blank, so the picture never claims that 6 − 2 = 3.
- **question**: full verbatim card from frame 0. L1 marks "largest number rolled minus the smallest number rolled" and "exactly 3". L2 nothing new. L3 A, B; L4 C; L5 D, E; all neutral.
- **asked**: L0 dice 2, 5, 3, 5: purple ring on both 5s, green ring on the 2, `5 − 2 = 3`, green check. L1 second row 3, 5, 4, 5: ring on the 3 and both 5s, `5 − 3 = 2`, red cross.
  L2 four slots labelled die 1 ... die 4, `6 x 6 x 6 x 6 = 6^4 = 1296`.
- **try1**: countdown, question card and choices visible.
- **sol1-windows**: strip on screen from L0. L0 1 turns green, 4 turns purple, frame at a = 1. L1 frame steps to 2-5, then 3-6; at "four would need a seven" it steps to a = 4,
  ghost tile 7 in red, crossed, frame goes back. L2 three small strips stacked: 1-4, 2-5, 3-6, "3 windows". L3 the 2-5 strip grows and the other two shrink to the side with "same count".
- **sol1-misses**: Venn left: rounded rectangle x 90-930, y 150-800, labelled "all dice 2 to 5"; circles of radius 215 at (390, 490) "no 5" and (630, 490) "no 2", small note "not to scale".
  L0 rectangle, `4^4 = 256`. L1 the green-tinted region outside both circles is the goal: "has a 5 and a 2" (outlines of the circles only, no numbers). L2 left circle, `no 5: 3^4 = 81`.
  L3 right circle, `no 2: 3^4 = 81`. Each 81 sits on a leader OUTSIDE its circle (it counts the whole circle, overlap included). L4 mini dice 3, 4, 4, 3 step into the lens.
  L5 `only 3 or 4: 2^4 = 16` in the lens. L6 lens tag "removed twice", then "+16 once". L7 `256 − 81 − 81 + 16 = 110`, terms as spoken, 110 lands in the goal region.
- **sol1-total**: L0 the three strips with their smallest number ringed: "smallest = 1", "smallest = 2", "smallest = 3". L1 110 beside each, `3 x 110 = 330`.
  L2 `330/1296`, then "÷ 6" top and bottom. L3 `= 55/216`, B highlighted, the one strong motion beat, chime at the end.
- **sol2-sort**: L0 title "Sort by the middle numbers", strip 2 | 3 4 | 5 with a bracket "middle". L1 four slots, two reserved (green 2, purple 5) and two free; heads "0 middle", "1 middle", "2 middle".
- **sol2-cases**: three columns, centres x = 380, 960, 1540, sample dice 85 px with gap 12. Fade earlier columns to 50%, never remove them.
  L0 sample 2, 5, 5, 2; `2^4 = 16`. L1 strike rows 2, 2, 2, 2 and 5, 5, 5, 5; `16 − 2 = 14`. L2 sample 5, 3, 2, 5; an amber slot steps through the four places, "4 places", "3 or 4: 2 choices".
  L3 `2^3 − 2 = 8 − 2 = 6`. L4 `4 x 2 x 6 = 48`. L5 sample 3, 2, 4, 5; six place pairs as 4-dot strips (12, 13, 14, 23, 24, 34), "6 ways". L6 `2 x 2 = 4 ways` (33, 34, 43, 44).
  L7 `2 5` and `5 2`, "2 ways". L8 `6 x 4 x 2 = 48`.
- **sol2-total**: L0 `14 + 48 + 48 = 110`, "same as Solution 1", then small `3 windows: 3 x 110 = 330` and `330/1296 = 55/216`. L1 tip card "Few dice: sort into cases. Many dice: remove the misses."
- **traps**, one card at a time: L0 D, `3 x 256 = 768`, `768/1296 = 16/27`. L1 dice 3, 4, 4, 3 inside the 2-5 frame, red "no 2, no 5".
  L2 A, `256 − 81 − 81 = 94`, `3 x 94 = 282`, `282/1296 = 47/216`, red "+16 missing". L3 C, gap table 0, 1, 2, 3 with 6, 70, 200, 330, `606/1296 = 101/216`, gaps 0-2 in red.
  L4 E, gaps 3, 4, 5 with 330, 388, 302, `1020/1296 = 85/108`, gaps 4 and 5 in red; "exactly 3" marked on the question.
- **variant**: three blank dice, card "Roll 3 dice. P(largest − smallest = 2) = ?"; mark "3 dice" and "exactly 2". **try2**: countdown, card visible.
- **variant-answer**: L0 `6^3 = 216`, strip with a THREE-tile frame (width 400) stepping a = 1, 2, 3, 4. L1 "4 windows", frame on 2-4, `3^3 = 27`. L2 `no 4: 2^3 = 8`, `no 2: 2^3 = 8`.
  L3 dice 3, 3, 3, `1`. L4 `27 − 8 − 8 + 1 = 12`, `4 x 12 = 48`. L5 `48/216 = 2/9`. Here 2 is green, 4 purple, only 3 is amber.
- **recap**: L0 strip, frame steps 1-4, 2-5, 3-6. L1 small Venn, "− miss an end, + overlap once". L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 47/216: 16s never added back (282) · C 101/216: gap 3 or less (606) · D 16/27: 3 x 256, ends not required and windows overlap (768) · E 85/108: gap 3 or more (1020).

## Thumb (export `Thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Mind the Gap"** ("Gap" red; no word shared with the title). Figure: four big pip dice in a 2 x 2 block showing 2, 5, 3, 5, purple ring on one 5, green ring on the 2,
a double arrow between them labelled "?". No window strip, no fraction, no choice row. Check at scale 0.25.
Title: "Roll 4 Dice: High Minus Low Equals 3? | AMC 10 Probability" (58 characters).

## As built (2026-12-28)
Scenes follow the plan above with these differences: choices are on screen (neutral) from frame ~20 of `question`; windows scene has no ghost 7 shrink step (the three small strips dim and the 2-5 strip grows);
`sol1-total` keeps the three strips with "smallest = n" and 110 beside each, the fraction row and choice chips (B highlighted at "choice"); `sol2-cases` columns at x 340, 900, 1580;
traps C/E show a gap table (count per gap) with the sum and the fraction; the "lowest" tag in `intro` sits under its die. All reveals are keyed to `words.json` (`wf`/`sq` throw if a phrase is missing).

After review: intro cut to 7.7 s (no "Make a guess!"); the Venn rectangle first shows the tiles 2 to 5 ("4 choices for each die"), circles are white until counted, 110 sits after "has a 5 and a 2";
sort slots use sample dice instead of "2/5"; cases columns at x 340, 860, 1540; trap heads carry the choice's value and trap maths starts when the value is spoken; variant answer shows "÷ 24".
