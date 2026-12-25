# Builder brief: 2026-12-25-lower-the-higher-graph

Question `amc_practice_amc10_algebra_template:c6-132` (AMC 10-style, level 4, algebra / functions).
Prompt: For each real number \(t\), let \(M(t)\) be the larger of \(|t-1|\) and \(|t^2-4|\). What is the smallest possible value of \(M(t)\)?
Choices: A (√13−3)/2 | B (√17−3)/2 | C (√21−3)/2 | D 1 | E (√13−1)/2. Answer **C, (√21−3)/2 ≈ 0.79** (index 2). Variant (|t−2|, |t²−10|) → **1** (at t = 3).
Core trick: the lowest point of the larger of two graphs is at their crossing between the two zeros, because there one falls while the other rises.
Contract: `narration.json` (59 lines, `caption_digits: true` + `captions` map: if TTS forces a reword, change its `captions` key too) and `verify.py` (asserts every number and coordinate below).
Hook pattern: **guess first / which is bigger** (as assigned). Sign-off "Now go try the variant again without me!".
Duplicate check: none. Nearest: `2026-12-25-210-friends-meet` (a sum of absolute values), `2026-12-24-absolute-graph-two-hits`: different questions.

## Packaging
Title: "Bigger of |t−1| and |t²−4|: How Small? | AMC 10 Algebra" (55). **Thumb hook: "Think It's 1?"** (trap D).
Pairs considered: (1) chosen; (2) "Purple or Green: Which Is Higher? | AMC 10 Absolute Value" / "How Low?" (runner-up); (3) "Two Graphs Trade the Lead | AMC 10 Functions" / "Who's on Top?";
(4) "Push the Top Graph Down | AMC 10 Algebra" / "Not Zero!"; (5) "The Lowest Spot on Two Graphs | AMC 10 Algebra" / "Cross Here?" (gives the method away).
(1) beat (2): it shows the actual problem, and the hook fits the 40-character feed cut.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook at 96 px, "1" in `#ef4343`. Figure: the zoom graph below without numbers on the axes, purple and green thick, a red ring at (t, h) = (2, 1) with a red "1?" beside it.
Don't mark the crossing. Never √21, 0.79 or a choice row.

Lines are 0-based within a scene (L0 = first). Coordinates are px on 1920×1080, y down. Draw every curve from its formula, clipped to its panel.

## Global rules
- Never show (√21−3)/2, 0.79 or a ✓ on C before `sol1-solve` L6 (chime at the END of that line). The neutral choice row on the question card is fine. The t-value (−1+√21)/2 first appears on `sol1-solve` L3.
- No live readout of M or t while a marker slides. Mark heights only at t = 1 and t = 2 until the reveal.
- Don't draw the thick top edge before `sol1-graph` L2, and don't ring the crossing before `sol1-zoom` L3.
- Variant: never show 1 as its answer, or its graph, before `variant-sol` (graph at L0; "1" as the answer at L4, chime at the end).
- Colours: |t−1| (and |t−2|) = purple `#7b61ff`; |t²−4| (and |t²−10|) = green `#0cc281`; top edge M = thick orange `#f59e0b`; traps = `#ef4343`; correct = `#21c45d`.
- Maths ≥ 48 px, `\dfrac`, one idea per row, stage above y = 860, rows end before x = 1880. Every spoken number is on screen on its line. Equation panel: x from 1120 to 1880.

## Graph panels (x = t, y = height; the axes have different scales, so don't draw equal-angle marks)
- **Full view**, t from −3 to 3: x = 600 + 150t, y = 800 − 110h. Zeros: purple (750, 800); green (300, 800) and (900, 800). Green passes (600, 360) at t = 0 and (150, 250), (1050, 250) at t = ±3. Purple passes (150, 360) at t = −3.
  Crossings left to right: (181, 383), (405, 547), (869, 713), (945, 657). Top edge, by section: green, purple, green, purple, green.
- **Zoom view**, t from 0.8 to 2.4: x = 160 + 550(t − 0.8), y = 800 − 200h, clip above y = 150. t = 1 → x 270; t = 2 → x 820. Green at t = 1: (270, 200). Purple at t = 2: (820, 600). **Main crossing (705, 642)**; right crossing (987, 539).
- **Variant view**, t from 1.8 to 3.6: x = 160 + 490(t − 1.8), y = 800 − 200h, clip above y = 150. Purple zero (258, 800), green zero √10 at (828, 800), crossing (748, 600), right crossing (930, 526).

## Scenes
**intro** (≤ 8 s): zoom view from frame 0, both curves, no axis numbers, no top edge, no ring. L0: "purple?" and "green?" pills. L1: a thin vertical line sweeps left to right; the pill of the higher curve lights up (green, then purple after x = 705, then green after x = 987).

**question**: full question card with the choice row from the scene start. L1: |t−1| turns purple and |t²−4| green. L2: highlight "the larger". L3: highlight "smallest possible value of M(t)".

**asked**: L0: `|−3| = 3` and `|3| = 3`. L1: `t = 1`: `|1 − 1| = 0` (purple), `|1² − 4| = |−3| = 3` (green). L2: ring the 3, `M(1) = 3`; the 0 greys out. L3: a slider "t" under the two bars with an arrow down on "larger value"; no numbers.

**try1**: PauseCard, question and choices visible, `Countdown seconds={5}`.

**sol1-graph** (full view): L0: purple V draws itself, dot at t = 1. L1: green curve draws, dots at t = −2 and t = 2. L2: the orange top edge draws over the higher curve, section by section; pill "M = top edge".

**sol1-zoom**: L0: camera moves to the zoom view, zeros at t = 1 and t = 2 pulse. L1: vertical dashed line at t = 1, green dot at height 3. L2: the same at t = 2, purple dot at height 1.
- L3: arrows along the curves (green down, purple up), then ring the crossing. L4: orange segments left of it (on green) and right of it (on purple, up to t = 2). L5: the ring pulses, pill "lowest nearby". Label no value.

**sol1-solve** (zoom view left, equation rows right, keep earlier rows):
- L0: `t > 1` → `|t − 1| = t − 1`. L1: `t² < 4` → `|t² − 4| = 4 − t²`. Both hold at the crossing, between 1 and 2.
- L2: `t − 1 = 4 − t²`, then `t² + t = 4 + 1`, then `t² + t − 5 = 0`. The "4 + 1" row matters: traps A and B point back to it.
- L3: `1² − 4(1)(−5) = 21` (small), then `t = (−1 ± √21)/2`, which settles on `(−1 + √21)/2`. L4: ring the "+"; the minus version fades with "negative".
- L5: vertical arrow from the axis up to the crossing, "height = t − 1"; drop line to the axis labelled "t". L6: `(−1 + √21)/2 − 2/2` → `(√21 − 3)/2`, Answer badge "C) (√21 − 3)/2", chime at the end.

**sol1-check** (full view with the top edge and a dashed level line at the found height, y = 713):
- L0: `(√21 − 3)/2 ≈ 0.79 < 1`. L1: shade right of x = 869, "purple higher". L2: shade x from 600 to 869, "green higher". L3: shade left of x = 600, dashed line at height 1 (y = 690), purple stays above it, "distance from 1 is at least 1". The whole line is now covered: pill "lowest everywhere ✓".

**sol2-limit** (no graph). Number line at y = 500: x = 160 + 350t for t from 0 to 2.5 (t = 1 at 510, t = 2 at 860). Rows to the right.
- L0: `|t − 1| ≤ h` and `|t² − 4| ≤ h`. L1: `M(2) = 1`, so `h ≤ 1`.
- L2: purple bar centred on 1, from 1 − h to 1 + h, drawn for some small unnumbered h. L3: row `t² ≥ 4 − h`; green bar covering t ≥ √(4 − h), from the right. The bars don't overlap yet; the gap is visible. (Use h = 0.4: purple 370 to 650, green from 824.)

**sol2-solve** (rows, bars stay above them):
- L0: `t² ≤ (1 + h)²` and `t² ≥ 4 − h` → `(1 + h)² ≥ 4 − h`. The bars grow until they touch at x = 787 (no value shown).
- L1: `1 + 2h + h² ≥ 4 − h`, then `h² + 3h − 3 ≥ 0`. L2: `h² + 3h − 3 = 0`, tag "smallest h" (h is never negative, so the left side grows with h).
- L3: `3² − 4(1)(−3) = 21` (small), `h = (−3 + √21)/2`, "same as C ✓". L4: `t = 1 + h`: `t − 1 = h`, `4 − t² = h`. L5: two cards "Graph: where to look" and "Limit: straight to the height".

**traps** (choice row on top, the spoken one lit):
- L0 D: zoom view, red ring at (820, 600), "1"; green zero at (820, 800). L1: the ring slides back along purple to (705, 642), "lower".
- L2 E: ring the right crossing (987, 539), `t² − 4 = t − 1`, height `(√13 − 1)/2 ≈ 1.30 > 1`.
- L3 A: `t² + t = 4 − 1 = 3` in red against `4 + 1 = 5` in green → `t − 1 = (√13 − 3)/2`. L4 B: `t² + t = 4` in red, "+ 1 lost" → `t − 1 = (√17 − 3)/2`.

**variant**: card "M(t) = the larger of |t − 2| and |t² − 10|", L1 "Smallest possible M(t)?". No choices, no graph.
**try2**: PauseCard with the variant card, `Countdown seconds={5}`.
**variant-sol** (variant view left, rows right): L0 zeros 2 and √10 ≈ 3.16. L1 `t − 2`, `10 − t²`. L2 `t − 2 = 10 − t²` → `t² + t = 12`. L3 `9 + 3 = 12 ✓`, `16 − 4 = 12`, with −4 greyed "not between 2 and √10".
L4 `3 − 2 = 1`, check `|9 − 10| = 1`, Answer badge "1", chime at the end. L5 three small tags: "right: purple higher", "0 to 3: green higher", "t ≤ 0: purple at least 2".

**recap**: L0 the full view's top edge. L1 the zoom view, falling and rising arrows, the ring on the crossing. L2 the three shaded parts, then a vertical arrow "height". L3 `<SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />`.
