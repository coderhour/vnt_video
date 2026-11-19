# Builder brief: 2026-11-18-absolute-value-sum

Question `amc_practice_amc8_arithmetic_template:c1-775` (no bank figure, so draw our own number line).
Smallest value of |x + 9| + |x + 4| + |x − 2| + |x − 5| + |x − 11|. Answer **B, 29** (at x = 2, the middle point).
Variant answer **21** (any x from −2 to 3). `python3 verify.py` checks every number below.
Choices on screen (letters fixed): A 25, B 29, C 30, D 31, E 33.
Hook pattern: which is bigger / guess first (average vs middle point).

`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers below are 0-indexed within each scene (L0 = first line). 50 lines total.

## Global rules
- Every on-screen number must be said on that line or before; bar length labels only where the line says them.
- Never show 29 (as a total, readout or badge) before `walk` L3. The readout first reaches 29 on `walk` L3 ("Down to twenty-nine").
  Never show 21 before `variant-ans` L2. Never show "−2 to 3 works" before `variant-ans` L3.
- Totals change in discrete steps only (31 → 30 → 29 → 30), on the words. No smooth tween of x with a live readout
  (it would sweep through non-integer totals and choice values). The x pin jumps (or slides quickly with the readout hidden
  during the slide and shown at the landing).
- Captions use digits (`caption_digits: true`). Say "negative nine" = show `−9` (a real minus sign, U+2212 or KaTeX).
- Math ≥ 48 px, stage above y ≈ 860, captions own the bottom.
- Colors: points = dark `#333333` dots with labels; the x pin = secondary purple `#7b61ff`; distance segments = primary
  `#0cc281`; "farther" = `#ef4343` arrows/flash, "closer" = `#21c45d`. Pair brackets: outer pair purple, inner pair green.

## The figure: one number line (reused in almost every scene)
- Number line from −12 to 14, 1 unit = 64 px, so screen x = 160 + 64·(n + 12) → −12 at x = 160, 0 at x = 928, 14 at x = 1824.
  Line at screen y ≈ 560. Tick marks every unit (small), labels only at the five points and at 0 (≥ 48 px, below the line).
- The five points (dots r ≈ 12): −9 (x = 352), −4 (x = 672), 2 (x = 1056), 5 (x = 1248), 11 (x = 1632).
- The x pin: purple downward triangle above the line, label "x" (and its value "x = 0" etc. when it stands somewhere).
- Distance segments: drawn as stacked thin horizontal bars ABOVE the line (one row per point, rows ~34 px apart, between
  y ≈ 300 and 520), each from the pin to its point, with its length as a label at the bar's middle. Five rows, top to bottom:
  −9, −4, 2, 5, 11 (fixed order so the eye can track them). A zero-length bar = just the dot, label "0".
- Total readout: top-right box "total = 31" (KaTeX), ≥ 60 px.
- Expression strip at the top (y ≈ 140): `|x+9| + |x+4| + |x-2| + |x-5| + |x-11|`, one row, check it fits before x ≈ 1880 (~56 px).

## intro (1 line, ≤ 8 s)
- L0 (frame 0): the expression strip, big and centred (~72 px), plus two chips under it: "average point?" and "middle point?",
  BOTH the same purple (green = correct in this project, so never color one of them green before the reveal), with a "which x?" tag. No number line yet, no values.

## question (4 lines) — full question card by ~8 s
- L0 "Hi, I'm Vantee.": the question card appears: "What is the smallest possible value of" + the expression + "for a number x?".
- L1–L2: Mark-sweep the five terms one by one as they are read (|x+9|, |x+4|, |x−2| on L1; |x−5|, |x−11| on L2).
- L3: Choices row A–E: 25, 29, 30, 31, 33 (all visible by the end of L3; poster-safe).

## asked (2 lines)
- L0: "you choose x → one total each" (small arrow diagram: x = ? → total = ?), "Goal: the SMALLEST total".
- L1: tag "answer = the total, not x" (underline "total").

## try1 (pause, hold 5): PauseCard, question + choices visible, countdown 5.

## distance — Solution 1 (5 lines)
- L0: big card "absolute value = distance".
- L1: number line appears with only the point 2 and the pin at some x (say x = 6, no total); a bar from 6 to 2 labelled "4",
  and `|x − 2|` = "distance from x to 2".
- L2: rewrite on screen: `|x + 9| = |x - (-9)|` and the point −9 appears with the label "distance from x to −9".
- L3: all five points appear, labelled −9, −4, 2, 5, 11, popping in as they are said (pin hidden).
- L4: tag "sum = total distance from x to all five points" (five faint bracket lines from a generic pin to all five points, no numbers).

## walk (7 lines)
- L0: pin at 0 ("x = 0"). Five bars: 9, 4, 2, 5, 11. Readout: `9 + 4 + 2 + 5 + 11 = 31`, then "total = 31".
- L1: pin jumps to 1 ("x = 1"). The bars to 2, 5, 11 shrink by one, each gets a green "−1" tag (the L0 length labels fade out from here: new lengths aren't said, so no labels until `middle` L1).
- L2: bars to −9 and −4 grow by one with a red "+1" tag. Tally chip: "3 closer, 2 farther → −1". Readout "total = 30".
- L3: pin jumps to 2 ("x = 2"): bars to 2, 5, 11 shrink (green −1 tags), bars to −9, −4 grow (red +1 tags).
  Tally "3 closer, 2 farther → −1". Readout "total = 29".
- L4: pin jumps to 3 ("x = 3"): bars to 5, 11 shrink (green −1 tags).
- L5: bars to −9, −4, 2 grow (red +1 tags). Tally "2 closer, 3 farther → +1". Readout "total = 30" (with a small up arrow).
- L6: small strip of totals under the line by position: x = 0: 31, 1: 30, 2: 29, 3: 30 (all said earlier), with arrows pointing
  outward both ways from 2 labelled "keeps growing". No other numbers (no slope chips).

## middle (3 lines)
- L0: pin on 2, highlight "2 points | 2 points" (left group −9, −4 in one tint, right group 5, 11 in another), label "middle point". Strong motion beat.
- L1: bars from 2: 11, 6, 0, 3, 9 (labels appear as said).
- L2: `11 + 6 + 0 + 3 + 9 = 29`, Answer badge "29", choice B lights green. Chime at the END of the line.

## pairs — Solution 2 (7 lines)
- L0: number line with the five points, no pin. Card "pair from the outside in".
- L1: purple bracket spanning −9 to 11 labelled "20" (`11 - (-9) = 20`).
- L2: pin placed inside (e.g. at −2) with two purple bars to −9 and 11, laid end to end they exactly cover the 20 bracket
  (no length labels: those numbers aren't said); then pin outside (at 13): the two bars overlap past 11, so they cover MORE
  than the bracket. Text "inside: exactly 20" / "outside: more".
- L3: green bracket −4 to 5 labelled "9" (`5 - (-4) = 9`), "≥ 9".
- L4: dot 2 alone labelled "≥ 0". Then the inequality row: `\text{total} \ge 20 + 9 + 0 = 29`.
- L5: pin drops on 2: it sits inside both brackets and on the middle dot; all three light up; "= 29".
- L6: tip card "Many points? Pair them and add the gaps."

## traps (8 lines) — trap cards with a red border + ✗, each with its total row. Keep the number line small at the top.
- L0: card C 30: `-9 - 4 + 2 + 5 + 11 = 5`, `5 ÷ 5 = 1` → "average = 1" (pin at 1 labelled "average").
- L1: pin at 1, readout "total = 30" only (the bar lengths 10, 5, 1, 4, 10 aren't said, so no sum row and no bar labels);
  compare chip "30 vs 29 at x = 2" with the pin at 2 ghosted.
- L2: small note: the far points −9 and 11 glow (they pull the average), and the "2 | 2" split from `middle` reappears.
  Don't claim which way the average moves.
- L3: card D 31: pin at 0, `9 + 4 + 2 + 5 + 11 = 31`.
- L4: card E 33: flipped points list `9, 4, -2, -5, -11` next to the real list `-9, -4, 2, 5, 11` (sign flip arrows).
- L5: arrow 2 → −2 in the lists, the flipped list's middle `-2` circled ("new middle"); pin at −2 on the REAL line with
  unlabelled bars and readout "total = 33" only (7, 2, 4, 7, 13 aren't said).
- L6: card A 25: "impossible" stamp; row `\text{total} \ge 29` from Solution 2, and `25 < 29`.
- L7: the slip: bar from 2 to −9 labelled "9 − 2 = 7" struck through (strike the 7 and the whole wrong sum),
  correct label "11"; small row `7 + 6 + 0 + 3 + 9 = 25` struck out together with its 25.

## variant — Your turn: four points (3 lines)
- L0: card "Your turn!".
- L1: the expression `|x+7| + |x+2| + |x-3| + |x-9|` (Mark-sweep terms as read). "smallest value?"
- L2: hint chip "4 points: no single middle point". Do not draw the points yet (that's the first step of the solution).

## try2 (pause, hold 5): PauseCard with the variant expression, countdown 5.

## variant-ans (5 lines)
- L0: new number line (same scale, it fits: −7 at x = 480, −2 at 800, 3 at 1120, 9 at 1504) with the four points labelled.
- L1: purple bracket −7 to 9 "16" (`9 - (-7) = 16`), green bracket −2 to 3 "5" (`3 - (-2) = 5`).
- L2: `16 + 5 = 21`, Answer badge "21". Chime at end of line.
- L3: shade the stretch from −2 to 3 green: "any x here".
- L4: pin at 0: bars 7, 2, 3, 9; `7 + 2 + 3 + 9 = 21` ✓.

## recap (3 lines)
- L0: rule card: "Sum of distances: pair the points from the outside in, and add the gaps."
- L1: second row: "Odd number of points → stand on the middle one, wherever the average lands".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Middle or average?"**.
- Figure: the expression `|x+9| + |x+4| + |x-2| + |x-5| + |x-11|` big, with the number line under it showing the five dots
  (−9, −4, 2, 5, 11) and two pins with "?", BOTH the same purple — one at 1 ("average?"), one at 2 ("middle?"). No totals, no 29, no choice row.

## meta.json
- title: `AMC 8 Practice: Smallest Sum of Absolute Values — Middle or Average?` (68 chars)
- description line 1: `AMC 8 practice problem on the smallest value of a sum of absolute values, solved with distances on a number line and a pairing trick. (Level 5 of 5)`
- description lines 2–3: `Five absolute values, one x. Should x sit at the average of the numbers, or at the middle one? We turn each absolute value into a distance, walk along the number line, then find a faster way by pairing points from the outside in.`
  `Then try a four-point challenge on your own!`
  (then a blank line and the chapter lines from tts.py)
- pinned_comment: `What is the smallest possible value of |x+9| + |x+4| + |x-2| + |x-5| + |x-11|? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_arithmetic_template:c1-775`, posts [].
