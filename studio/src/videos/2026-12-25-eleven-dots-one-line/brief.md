# Builder brief: 2026-12-25-eleven-dots-one-line

Question `amc_practice_amc10_mock_test_template:c2-060` (AMC 10-style, level 4):
Eleven real numbers \(x_1,\dots,x_{11}\) each lie between \(0\) and \(1\) (they may be equal). What is the largest possible value of the sum of \(|x_i-x_j|\) over all \(55\) pairs \(i<j\)?
Choices A 25 | B 30 | C 33 | D 36 | E 55. Answer **B, 30**.
Core trick: push every number to an end (0 or 1), then maximise a(11 − a).
Variant: nine numbers from 2 to 5 → 4 · 5 · 3 = **60**.
`verify.py` asserts every number below. L0 = first line of a scene. Related but different: `2026-12-25-210-friends-meet` (fixed houses, minimise over one x).
Hook pattern: surprise (the even spread is not the best; paid off in `sol2-bound` L6: 22 < 30).
Title: "11 Numbers, 55 Differences: How Big? | AMC 10 Absolute Value". **Thumb hook: "Spread Them Out?"** It beat the runner-up because it raises the viewer's own first guess, while the title carries the numbers.
Other pairs considered: "11 Dots, 55 Distances: Find the Max | AMC 10 Algebra" + "How Far Apart?" (runner-up; repeats the title's idea); "Can You Beat the Even Spread? | AMC 10 Algebra" + "11 Dots" (half-spoils the guess); "How Big Can 55 Differences Get? | AMC 10 Algebra" + "All 55?" (points at one choice); "11 Numbers Between 0 and 1 | AMC 10 Absolute Value" + "Max Total?" (flat).
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never show dots stacked at BOTH ends before `sol1-ends` L3, and no 5 | 6 stack before `sol1-count` L3. Never single out 30 or B before `sol1-count` L3 (30 as a table entry) and L5 (answer). The plain choices row on the question card is fine.
- No numeric "total" readout while dots slide; use an up arrow / rising bar with no scale. The even spread's 22 appears only in `sol2-bound` L6.
- Variant: no 4 | 5 stacks, 20, 3 or 60 before `variant-answer`.
- Colours: neutral dots grey-blue; moving dot ink with a ring; dots behind / left = purple `#7b61ff`; dots ahead / right = green `#0cc281`; traps red `#ef4343`.
- All maths ≥ 48 px. Stage above y = 860. Captions run up to ~100 characters: check for 3-line captions and split if needed.

## The line figure (reused everywhere)
Segment from 0 at X = 260 to 1 at X = 1660: X(x) = 260 + 1400x, so 1/20 = 70 px. Line y = 640, end ticks, labels "0" and "1" at y = 720. Dots radius 24, on the line. Dots at the same spot stack UPWARD, pitch 52: dot j at y = 640 − 52(j − 1) (6 dots reach y = 380). A stack means equal numbers, so keep it exactly vertical. Equations go above y = 340 or, with stacks at the ends, in the middle (x 420–1500).
- **Even spread** (intro, `sol2-bound` L6): x = 0, 0.1, …, 1 (140 px apart).
- **Slide demo** (`sol1-slide`), units of 1/20: behind 0, 2, 4, 5, 7, 8; mover 10; ahead 12, 14, 17, 20.
- **Gap figure** (`sol2-*`), units of 1/20: 0, 1, 3, 5, 8, 10, 12, 13, 16, 18, 20. Dots 70 px apart at the closest, so radius 24 still leaves a visible gap. The third gap is 3 → 5 (X 470 → 610).

## Scenes
**intro**: even spread on screen from frame 0. L0 the ten equal steps tick along the line. L1 "biggest total?" chip with a red cross; no total shown, no better arrangement shown.
**question**: full card up by ~8 s with the exact prompt and the choices row. L0 Mark "between 0 and 1" and "(they may be equal)". L1 Mark `|x_i - x_j|` and "55 pairs". L2 Mark "largest possible value". L3 name line, no wordmark.
**asked**: L0 eleven dots drop on the line at the gap-figure positions; ends 0 and 1 glow, note "0 and 1 allowed". L1 two dots light up with a bracket between them, `|x_i - x_j| = distance`. L2 one dot sends short lines to its 10 partners, `\dfrac{11 \times 10}{2} = 55`; goal chip "biggest total distance".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-slide** (chapter "Solution 1: Slide the dots"): slide demo.
 L0 ten dots get a small "frozen" look, the mover its ring. L1 left dots turn purple "6 behind", right dots green "4 ahead". L2 mover steps 10 → 11 (one unit), arrow right. L3 bars to the six purple dots each gain one small tile "+1 step", bars to the four green dots each lose one: `6 - 4 = 2` steps up, up arrow. L4 mover passes the dot at 12 (arcs over it, then rests at 13); that dot turns purple, counters `7 | 3`. L5 mover continues to 20, passing 14 and 17; counters 8 | 2, 9 | 1; it lands on top of the dot at 1 (stack of 2).
**sol1-ends**: L0 a different single-mover picture: 3 purple behind, 7 green ahead, mover goes left to 0. L1 5 | 5 with arrows both ways, "never drops". L2 a dot sharing the mover's spot, the mover leaves it, bar between them grows from 0. L3 from any arrangement, dots go one by one to the ends; use the fixed final split 4 at 0, 7 at 1 (NOT 5 | 6). L4 chip "every number is 0 or 1".
**sol1-count**: stacks at the ends.
 L0 two dots of one stack "0 apart"; one from each stack "1 apart". L1 `total = left × right`. L2–L3 rows appear on the words, and the stacks change with them (one dot crosses each time): `1 × 10 = 10`, `2 × 9 = 18`, `3 × 8 = 24`, `4 × 7 = 28`, `5 × 6 = 30`. L4 ghost row `6 × 5 = 30, 7 × 4 = 28, …`. L5 row 30 highlighted, badge "B  30", chime at the END of the line.

**sol2-gaps** (chapter "Solution 2: Count the gaps"): gap figure, neutral dots.
 L1 ten gap brackets under the line, numbered 1–10 (numbers at y ≈ 720; the 70 px gaps need the number centred below, 0/1 labels move to the outer sides). L2 dots 5 and 8 (units 8 and 13): the long bracket = gaps 5 + 6 + 7 laid end to end. L3 one gap glows, "?" pairs. L4 third gap glows: 3 purple left, 8 green right, a few sample arcs over it (not all 24), `3 × 8 = 24`.
**sol2-bound**: L0–L1 the counts land in a row, in gap order: 10, 18, 24, 28, 30, 30, 28, 24, 18, 10. Set them as an evenly spaced row of ten chips above the figure with thin leader lines to the gaps; each chip shows its product small (`1 × 10` …) only if it stays ≥ 48 px, otherwise leave it out. L2 the two 30 chips ring, "each gap: at most 30 times". L3 the ten gaps slide end to end into one bar, `gaps add up to ≤ 1`. L4 `total ≤ 30 × 1 = 30`. L5 five dots at 0, six at 1, the fifth gap = the whole line (length 1), all other gaps 0. L6 the even spread returns: `\dfrac{10+18+24+28+30+30+28+24+18+10}{10} = \dfrac{220}{10} = 22`. L7 card "all pairs of distances → count who crosses each gap".
**traps** (chapter "Common traps"):
 L0 E: `55 × 1 = 55` red. L1 three dots, two at 0 and one at 1; the pair at 0 marked "0 apart". L2 D: `6 × 6 = 36`, `6 + 6 = 12 dots` red. L3 A: `5 × 5 = 25`, `5 + 5 = 10 dots`. L4 the last dot lands on the right stack, five bars to the left stack, `25 + 5 = 30` green. L5 C: `3 × 11 = 33` red, `3 + 11 = 14 dots`; then `3 × 8 = 24`.
**variant** (chapter "Your turn"): card "Nine numbers, each from 2 to 5 (they may be equal). Largest possible sum of the distances over all 36 pairs?" Line with ends labelled 2 and 5 at the same X = 260 and 1660, ticks at 3 (X 726.7) and 4 (X 1193.3); nine loose dots, not at a 4 | 5 split. L2 a "?" bracket along the whole line. No choices.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 dots go to the ends as 1 | 8. L1 rows `1 × 8 = 8`, `2 × 7 = 14`, `3 × 6 = 18`, `4 × 5 = 20`, stacks following. L2 `5 - 2 = 3` on the bracket. L3 `20 × 3 = 60`, chime at line end.
**recap** (chapter "Recap"): L0 dots run to the ends. L1 the 5 | 6 stacks, `5 × 6 = 30`. L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Spread" / "Them Out?" at 96 px ("Out?" in red `#ef4343`). Figure (big, right or lower half): the 0–1 line with eleven large evenly spread dots, ends labelled 0 and 1, and two or three distance arcs of different lengths above. No stacks at the ends, no answer, no choices.
