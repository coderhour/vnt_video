# Builder brief: 2026-12-28-twenty-one-lines-half-parabola

Question `amc_practice_amc10_algebra_template:c1-792` (AMC 10, level 4). Prompt (verbatim): "For how many integers \(k\) with \(-10\le k\le 10\) does the equation \(\sqrt{x}=x-k\) have exactly one real solution?"
Choices: A 9, **B 10** (correct: k = 1, …, 10), C 11, D 20, E 21. The bank has no figure.
Variant: 4√x = x − k, integers −6 ≤ k ≤ 6 → k = t(t − 4); k = 1…6 plus the touch k = −4 → **7**.
`verify.py` asserts every number below. App only: `"mp4": "pending"`, do NOT render video.mp4. Badge "AMC 10-style · Level 4".
Line refs = `scene[i]`, 0-based. Hook pattern: **guess first**. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Parent: `2026-12-25-lift-line-to-half-parabola` (reuse its fig.tsx / parts.tsx ideas; copy, never edit)
What differs, so nothing is left over:
- Curve is √x and starts at (0, 0), not (−3, 0). Line is y = x **−** k: a bigger k moves it DOWN (parent: up).
- Counts integers k with exactly ONE solution. No p, q, window, 1/8, 1/4 as an answer, 13/4, and no discriminant.
- Solution 2 is a VALLEY k = t(t − 1), not a hill. Solution 1's scenes are zero / down / up. Traps, fake root (k = 2, x = 1) and variant are new.

## Global rules
- The equation keeps "− k". Colours: curve `#0cc281`, line `#7b61ff`, traps `#ef4343`, answer `#21c45d`. KaTeX, `\dfrac`, ≥ 48 px, stage above y ≈ 860. Right panel x 980–1880.
- Plot the curve as (t², t) with t from 0 (≥ 100 points): it is vertical at its starting dot. Filled starting dot. Hit dots r ≈ 10 px plus a chip "0 hits" / "1 hit" / "2 hits".
- `<Countdown seconds={5}>` on both pause cards, question card visible. Chime at the END of `sol1-answer[0]` and `variant-sol[5]`.

## Not on screen too early
- Before `sol1-zero`: no hit dots, hit chips or k values on any line. Never colour lines by their hit count in intro / question / asked.
- 10 as a count, "k = 1 … 10" or B highlighted: not before `sol1-answer[0]` (the 10 in −10 ≤ k ≤ 10 and choice B in the choices row are fine).
- `sol2-valley`: −1/4 not before [5]. Variant: −4 not before `variant-sol[2]`, 7 not before [5] (no running counter that reaches 7).

## Figures (y up; I, A and F have equal scales, so lines are really at 45°)
- **I (intro)**: (70 + 42(x + 1), 80 + 42(12 − y)), x −1…19.8, y −6…12 → screen 70–944 × 80–836, clipped. Origin (112, 584). Curve √x and 21 thin purple lines y = x − k, k = −10…10.
- **A (curve and line)**: (70 + 120(x + 0.8), 70 + 120(3.8 − y)), x −0.8…6.4, y −2.6…3.8 → 70–934 × 70–838, clipped. (0, 0) → (166, 526); (1, 1) → (286, 406); (4, 2) → (646, 286). Ticks x 1–6, y −2…3.
  Hits of y = x − k: k = 0 → x = 0, 1; k = 1 → 2.618; k = 2 → 4; k = 3 → 5.303; k ≤ −1 → none. (y = √x.) Keep 0 ≤ k ≤ 3 when a hit dot must show; k = 10 hits at x = 13.70, outside this box.
  A smooth slide from k = 0 to k = −1 passes k = −1/4, where the line touches (1 hit): hide dots and chip during that slide, show "0 hits" at rest.
- **B (valley k = t(t − 1))**: (130 + 200(t + 0.3), 80 + 60(10.6 − k)), t −0.3…3.9, k −1.9…10.6 → 130–970 × 80–830, clipped. (0, 0) → (190, 716); (1, 0) → (390, 716); (2, 2) → (590, 596); bottom (1/2, −1/4) → (290, 731). The axes have different scales. t < 0 part dashed grey.
  **Inset Z** (the dip is only 15 px deep in B): (200 + 230(t + 0.3), 125 + 230(0.35 − k)), t −0.3…1.3, k −1.15…0.35 → box 200–568 × 125–470, opaque white, thin border. (0, 0) x = 269; (1, 0) x = 499; bottom (384, 263); level k = −1 at y = 435. Fade the ten flat lines before it appears.
- **F (trap-fake)**: (90 + 140(x + 0.6), 60 + 140(2.9 − y)), x −0.6…5.4, y −2.4…2.9 → 90–930 × 60–802. (0, 0) → (174, 466); (1, 1) → (314, 326); (1, −1) → (314, 606); (4, 2) → (734, 186).
- **V (variant valley k = t(t − 4))**: (130 + 150(t + 0.3), 80 + 55(6.6 − k)), t −0.3…5.3, k −7…6.6 → 130–970 × 80–828. (0, 0) → (175, 443); (4, 0) → (775, 443); bottom (2, −4) → (475, 663); k = 6 is hit at t ≈ 5.16 → (949, 113). t < 0 dashed grey.

## Scenes
- **intro**: Figure I, large, from frame 0; the lines sweep in as a fan. A "?" chip on "Guess now". No counts or dots.
- **question**: Figure I small on the left, full card + choices A–E on the right from the first frame. [0] sweep the equation. [1] sweep −10 ≤ k ≤ 10, chip "21 integers". [2] sweep "exactly one real solution".
- **asked**: [0] name line, no wordmark. [1] strip of 21 tiles −10…10, then three empty bins "none", "one", "two".
- **try1**: pause card.
- **sol1-graph** (Figure A): [0] tags "y = √x" (green), "y = x − k" (purple). [1] starting dot, row "√0 = 0". [2] dots (1, 1), (4, 2), rows "√1 = 1", "√4 = 2"; curve draws through them. [3] line at k = 1 with a "1 across, 1 up" step triangle, no k value and no hit dot; small slide. [4] pulse the minus sign; arrow "bigger k ↓".
- **sol1-zero**: [0] line k = 0, tag "k = 0". [1] rows "x = 0:  √0 = 0", "x = 1:  √1 = 1", two dots, chip "2 hits". [2] shade the thin gap 0 < x < 1 (curve above), then the line above for x > 1; k = 0 tile goes to the bin "two", crossed.
- **sol1-down**: [0] slide k 0 → 2, tag "k ≥ 1". [1] the part of the line below the x-axis turns grey, mark x = k at (2, 0). [2] at the right: "line: +1", "curve: less than +1/2", with step brackets from x = 2 to 3 (√3 − √2 ≈ 0.32). Note under it: "true for every step from x = 1 on". [3] one dot (4, 2), chip "1 hit"; then rest at k = 1 and k = 3 with one dot each. [4] back to k = 2: "√4 = 2,  4 − 2 = 2 ✓".
- **sol1-up**: [0] slide to k = −1, "x − (−1) = x + 1". [1] band 0 ≤ x ≤ 1: dashed horizontal at height 1; curve at or under it, line at or over it. [2] rows "x = 0:  line 1,  curve 0". [3] "x > 1:  √x < x < x + 1". [4] chip "0 hits", faint copies k = −2, −3 above; tiles −10…−1 go to the bin "none".
- **sol1-answer**: tiles 1…10 light green, "10 integers", badge B, on the words.
- **sol2-name** (rows stay): [0] "t = √x,  t ≥ 0". [1] "x = t²", "t = t² − k". [2] "k = t² − t". [3] "k = t(t − 1)".
- **sol2-valley** (Figure B): [0] "one t ≥ 0  ↔  one x = t²". [1] "t = 0:  0 · (−1) = 0", "t = 1:  1 · 0 = 0", two dots. [2] curve draws for t > 1; "t > 0,  t − 1 > 0". [3] ten flat lines k = 1…10, one dot each for t ≥ 0; the dashed t < 0 part gets no dot, note "t can't be negative". [4] inset Z, dashed vertical t = 1/2. [5] "1/2 · (−1/2) = −1/4", bottom dot. [6] red flat line k = −1 in the inset, under the valley, "0 hits"; then "k = 1, …, 10:  10 ✓". [7] pill "√ and plain x together → name the root".
- **traps** (one red card at a time, over the 21 tiles): [0] choices row. [1] A: 1…9 lit, 10 pulses, "10 is included". [2] C: 0…10 lit, 0 pulses red, "k = 0: x = 0 and x = 1". [3] D: 1…10 and −10…−1 lit, "10 + 10 = 20", negatives "0 hits". [4] E: all lit, "21".
- **trap-fake** (Figure F: green top half, dashed grey bottom half y = −√x, line y = x − 2): [0] "x = (x − 2)²", "x² − 5x + 4 = 0", "x = 1 or x = 4"; dots (1, −1), (4, 2). [1] "x = 1:  √1 = 1,  1 − 2 = −1 ✗", the dot (1, −1) turns red. [2] "x = 4:  √4 = 2,  4 − 2 = 2 ✓".
- **variant**: card "For how many integers k with −6 ≤ k ≤ 6 does 4√x = x − k have exactly one real solution?" [0] pulse the 4. [1] sweep −6 ≤ k ≤ 6. No valley.
- **try2**: pause card, variant card visible.
- **variant-sol** (Figure V): [0] "t = √x,  x = t²", "4t = t² − k", "k = t² − 4t". [1] "k = t(t − 4)", dots at t = 0, 4. [2] dashed vertical t = 2, valley draws, "2 · (−2) = −4". [3] flat line k = −4, one dot, "1 hit". [4] flat lines −3, −2, −1, 0 with two dots each; −5, −6 miss. [5] flat lines 1…6, one dot each; "6 + 1 = 7", badge.
- **recap** (Figure A): [0] both graphs. [1] line rests at k = 0 (2 hits), then k = 1 (1 hit); starting dot pulses. [2] SignOff.

## Traps in one line each
A 9: leaves out k = 10 · C 11: adds k = 0 (two solutions) · D 20: adds the ten negatives (no solution) · E 21: every integer in the range.

## Title + Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Title "How Many Lines Hit It Once? | AMC 10 Square Root Equation" + hook **"Cross or Miss?"** ("Miss?" in red): keeps the search words, and shares no word with the hook.
Figure: the fat green half-parabola with its starting dot and three purple lines (k = −2, 0, 3), no hit dots, no k values, no choices.
Runners-up: "21 Lines, 1 Curve: Which Hit Once?" + "Slide and Guess" · "Slide k From −10 to 10" + "Cross or Miss?" · "None, One, or Two Solutions?" + "Slide the Line" · "√x = x − k: How Many k?" + "Guess the Count".

## As built (differences from the plan above)
- Figure I is scaled (intro 0.96, question 0.8, asked / try1 0.58) so it clears the chapter pill; the asked / pause scenes use a wide two-row question card (x 640-1880) with the choices under it.
- asked: 21 tiles in two rows (11 + 10), three empty bins none / one / two under them. Later scenes use the bins as summary chips ("0" struck in "two", "−10 … −1" in "none"); sol1-answer and traps use the tile strip (3 rows of 7).
- sol1-graph step triangle sits above the line at x 3 to 4 (clear of the curve and the tick labels). Line tags ("k = 0", "k ≥ 1", "k = −1") are in the figure at the top (x 330).
- Figure B hit counts / "n hits" chips for B and V sit in the right panel (HitChip); Figure A keeps its in-figure chip. All KaTeX rows are 56 px or more.
- trap-fake: the x = 4 check is two rows; the squaring label sits under them.
