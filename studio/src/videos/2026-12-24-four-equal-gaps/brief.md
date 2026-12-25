# Builder brief: 2026-12-24-four-equal-gaps

Question `amc_practice_amc10_algebra_template:c6-072` (AMC 10, level 4): the line y = c meets y = (x² − 2)(x² − 8) in four
points with equally spaced x-coordinates. Find c. Answer **7 (choice C)**; points x = −3, −1, 1, 3.
Variant: y = (x² − 6)(x² − 34) → **60**, points −6, −2, 2, 6. `verify.py` asserts everything. 57 narration lines,
`caption_digits` + a `captions` map (keep both). App-first (`"mp4": "pending"`): no full render.

Hook pattern: **trap-first** (0 = the line through the zeros, bank trap B).
Title: "Four Points, Equal Gaps: Find the Line | AMC 10 Algebra" (55 chars). **Thumb hook: "Think It's 0?"**
Pairs considered: (1) chosen; (2) "Slide the Line Until It Fits | AMC 10 Algebra" / "Equal Gaps?" (hides the topic);
(3) "Think c Is 0? Check the Gaps | AMC 10 Functions" / "Not Even!" (trap leads, but "c" means nothing in a feed);
(4) "A W Graph, One Line, Four Points | AMC 10 Algebra" / "How High?"; (5) "Equally Spaced Roots | AMC 10 Quartics" / "Same Gaps?"
(repeats itself). (1) beats (3): the puzzle is clear from the title alone and the trap still lands on the thumb.
Sign-off: `<SignOff text="Keep exploring!" />` on the last recap line.

## Global look
- **The W graph** is the figure. Draw it from the real formula f(x) = (x² − 2)(x² − 8), sampled finely (≥ 200 points), never by hand.
  Window x ∈ [−3.5, 3.5], y ∈ [−11, 20], clipped to the plot box. y-axis scale is squashed against x (about 95 px per x-unit,
  20 px per y-unit → plot about 665 × 620 px); y up. Suggested box: left panel x 110–775, y 190–810; the right panel (x ≥ 860) holds the algebra.
  Key heights: local top (0, 16); lowest points (±√5, −9) = (±2.236, −9); zeros ±√2 = ±1.414, ±2√2 = ±2.828.
- Three **gap bars** (double arrows) under the line or on a strip below the plot, spanning neighbouring crossings. Middle gap = purple
  `#7b61ff`, outer gaps = green `#0cc281`, all three `#21c45d` with "=" ticks only when really equal.
- Exact crossings for a line at height h: x² = 5 ± √(9 + h). Compute the points from this, never eyeball them:
  h = −6: ±1.808, ±2.595 · h = 0: ±1.414, ±2.828 · h = 3: ±1.239, ±2.909 · h = 7: ±1, ±3 · h = 12: ±0.646, ±3.096.
- Before the reveal the line is drawn at **h = 3** labelled only "y = c" (its gaps are visibly unequal, 1.67 / 2.48 / 1.67), with a
  small "c unknown, line can move" tag. No numeric ticks on either axis until `sol1-finish` (ticks would give 1, 3 or 7 away).
- **Never show before:** p = 1, q = 3 before sol1-heights L8; the points −3, −1, 1, 3 before sol1-finish L0; the value 7 (except in the
  choices row) before sol1-finish L2; −1 × −7 before sol1-finish L1–L2. In sol2 show u = 1, 9 only from L5. In the variant show 40 / 4 / 36 from
  variant-sol L0 / L1, and 60 from L3. A sliding line never shows a height number and never rests at h = 7 before sol1-finish.

## Scenes
- **intro** (L0–1): W graph with the line on the x-axis (h = 0) from frame 0. L0 red chip "0?" then a red ✗.
  L1 four dots pop at ±1.414, ±2.828, then gap bars: the middle bar clearly longer than the outer ones, with "≠".
- **question** (L0–5): full card up by ~8 s: "y = (x² − 2)(x² − 8)", "y = c meets it in 4 points", "x-coordinates equally spaced", "c = ?",
  choices A −9 · B 0 · C 7 · D 9 · E 16 (Tex ≥ 48 px). L0 the curve draws. L1 the line (h = 3) slides in, four dots. L2 dashed drops
  from the dots to the x-axis, gap bars with "?" . L3/L4 choices light up in turn. L5 name line, nothing new.
- **asked** (L0–2): L0 highlight "equally spaced" and the three gap bars. L1 step the line between rests h = −6 → 3 → 12 with bars and dots
  recomputed: at −6 the middle bar is far too long (3.62 vs 0.79), at 12 it is too short (1.29 vs 2.45). Move it with a quick slide between
  rests; tags "middle too wide" / "middle too narrow", no height readout. L2 line back at h = 3, goal card "3 equal gaps → c = ?".
- **try1**: `<Countdown seconds={5}>`, question card visible.
- **sol1-mirror** (chapter "Solution 1: make the gaps match"): L0 "(−x)² = x²" on the right. L1 y-axis turns into a dashed mirror line; the right half
  flashes, then the left. L2 label the four x-coordinates −q, −p, p, q. L3 middle bar gets "p − (−p) = 2p". L4 a CLEAN NUMBER LINE (separate from the
  graph, below or on the right panel) with −3p, −p, p, 3p at true equal spacing, each gap "2p", then "q = p + 2p = 3p". Don't put 3p on the h = 3 graph:
  there q is not 3p.
- **sol1-heights** (rows on the right panel, graph small on the left): L0 highlight the line: "height at p = height at 3p".
  L1 "(x² − 2)(x² − 8) = x⁴ − 2x² − 8x² + 16 = x⁴ − 10x² + 16". L2 "at p: p⁴ − 10p² + 16". L3 "(3p)² = 9p²", "(3p)⁴ = 81p⁴".
  L4 "at 3p: 81p⁴ − 10·9p² + 16 = 81p⁴ − 90p² + 16". L5 "p⁴ − 10p² + 16 = 81p⁴ − 90p² + 16", strike BOTH 16s.
  L6 in-between "90p² − 10p² = 81p⁴ − p⁴", then "80p² = 80p⁴". L7 "p ≠ 0" chip, "÷ 80p²" on both sides. L8 "1 = p²", "p = 1, q = 3" (p > 0 chip).
- **sol1-finish**: L0 the line slides to h = 7 (still labelled "c"), dots at −3, −1, 1, 3 with ticks, three equal bars "2" turn success green.
  L1 "x = 1: (1 − 2)(1 − 8) = (−1)(−7)". L2 "= 7", line label "c = 7". L3 "x = 3: (9 − 2)(9 − 8) = 7 · 1 = 7" ✓.
  L4 `Answer` C 7, chime at the END of the line: the one strong motion beat.
- **sol2** (chapter "Solution 2: work with x squared"): new plot, horizontal axis **u**, parabola y = (u − 2)(u − 8), window u ∈ [0, 10.5], y ∈ [−11, 20]
  (~60 px per u, 20 px per y). L0 "u = x²". L1 formula in u, parabola draws. L2 zeros 2 and 8 marked, dashed mirror line u = 5 ("(2 + 8) ÷ 2 = 5").
  L3 a line labelled "y = c" with two dots, equal arrows "d" to either side of u = 5; rest it at h = 3 (u = 1.54, 8.46), no u values shown;
  "(5 − d) + (5 + d) = 10". L4 "q = 3p → q² = 9p²", "big u = 9 × small u". L5 a bar split into 1 + 9 equal parts, total 10 → "small = 1, big = 9";
  the line moves to h = 7, dots at u = 1 and 9. L6 "(1 − 2)(1 − 8) = (−1)(−7) = 7" ✓. L7 chip "only x² and x⁴? → let u = x²".
- **traps** (chapter "Common traps"): W graph on the left with the trap line moving to each wrong height, a red card on the right.
  B (L0–1): h = 0, "x² = 2 or 8 → x = ±√2, ±2√2", bars: middle "2√2", outer "2√2 − √2 = √2", "≠". A (L2–3): h = −9, two dots at ±√5,
  "(5 − 2)(5 − 8) = 3 × (−3) = −9", "2 points, need 4". D (L4–5): "x² = 9 → x = 3" on the x-axis versus "height = 7" on the y-axis (an arrow across, an arrow up).
  Keep the line at the correct h = 7 here, not 9. E (L6): h = 16, three dots at 0 and ±√10 ≈ ±3.16, "(0 − 2)(0 − 8) = 16", "3 points, need 4".
- **variant** (chapter "Your turn"): card "y = (x² − 6)(x² − 34)", "y = c, 4 equally spaced points, c = ?". A plain W sketch from the real formula is
  fine (window x ∈ [−7, 7], y ∈ [−220, 240]); draw the line at h = −60 (x = ±2.88, ±5.63) with no numbers.
- **try2**: `<Countdown seconds={5}>`, variant card visible, hint chip "u = x²".
- **variant-sol**: L0 "(6 + 34) ÷ 2 = 20 → u's add to 2 × 20 = 40". L1 bar of 1 + 9 parts = 40, "one part = 4", "u = 4 or 36".
  L2 "4 − 6 = −2", "4 − 34 = −30". L3 "c = (−2)(−30) = 60" ✓ (answer, soft chime at the end). L4 number line −6, −2, 2, 6 with three gaps "4".
- **recap** (chapter "Recap"): L0 W graph (h = 7) with ±p, ±q pairs linked across the mirror. L1 number line −3p, −p, p, 3p, "q = 3p, so q² = 9p²".
  L2 `SignOff text="Keep exploring!"`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook "Think It's 0?" at 96 px with "0" in red. Figure: the W graph, big, thick green curve, a red horizontal line along y = 0 with its four dots, and three
gap bars (middle clearly longer). No 7, no tick numbers, no choices, no formula.
