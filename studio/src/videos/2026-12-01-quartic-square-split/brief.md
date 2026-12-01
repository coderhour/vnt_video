# Build brief: 2026-12-01-quartic-square-split

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c4-107` (difficulty 5, algebra). Answer **k = 6**
(choice B, index 1). Variant (x⁴ − 4x − 1 = 0) answer **k = 2**. App-first: `meta.json` has `"mp4": "pending"` (description
has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on, plus 39 caption overrides for the algebra lines (keep them). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.
Graph in the left half (x 80-940), KaTeX rows on a right panel (x 990-1880), KaTeX >= 56 px, `\dfrac` for fractions, one
idea per row. Write √6 as `\sqrt{6}`, "root six x" as `\sqrt{6}\,x`.

Bank prompt (verbatim on the question card): "The sum of the real roots of \(x^4-12x+3=0\) can be written as \(\sqrt{k}\).
What is \(k\)?" Choices A-E: 3, 6, 12, 24, 36.

Hook pattern: **real-world setup** (assigned; fits: Maya graphs the curve on her graphing app and it hits the x-axis twice;
both facts are true). Sign-off "Happy solving!" -> `<SignOff start={at(recap, 2, 0.1)} text="Happy solving!" />`.
Title: "x⁴ − 12x + 3 = 0: Sum of the Real Roots? | AMC 10 Algebra" (57 chars). Thumb hook: **"Think It's √24?"** (the trap,
shares no key word with the title). Runner-up "Two Real Roots, Two Fake: x⁴ − 12x + 3" lost: it half-gives the method and
pushes the search words later; the equation itself up front is the most concrete hook and matches searches for it.

## Core figure: bowl meets line (intro, question, sol1, traps, recap, thumb)
Math plane, y up, NOT equal scale (ticks labelled so nothing misleads): X(x) = 320 + 200x for x in [-1, 3] (px 120-920),
Y(y) = 830 - 10.6(y + 12) for y in [-12, 50] (px 830-173). Axes: x-axis at Y(0) = 703, y-axis at X(0) = 320. x ticks at
-1, 0, 1/2, 1, 2, 5/2, 3 (labels 44 px+, "½" and "2½" allowed as `\tfrac` only if >= 48 px; else write 1/2, 5/2);
y ticks at 10, 20, 30, 40.
- Bowl `y = x^4 + 3` (secondary purple `#7b61ff`, 7 px), plotted from x = -1 (120, 660) to where it leaves the top at
  x ≈ 2.618 (844, 173). Clip at the plot box.
- Line `y = 12x` (primary green `#0cc281`, 7 px) from (120, 830) [x = -1, y = -12] to (920, 321) [x = 3, y = 36].
- Crossings (only reveal in sol1): root 1 at x ≈ 0.2503 -> (370, 671); root 2 at x ≈ 2.199 -> (760, 423).
  Never label their decimal values.
- Test-point pairs (sol1-squeeze), vertical dashed guide at each x with a dot on each curve:
  x = 0: bowl (320, 671) "3", line (320, 703) "0" ;  x = 1/2: bowl (420, 670) "3 1/16", line (420, 639) "6" ;
  x = 2: bowl (720, 501) "19", line (720, 448) "24" ;  x = 5/2: bowl (820, 257) "≈ 42", line (820, 385) "30".
  "On top" tag colour = whichever curve is higher (purple tag "bowl on top", green tag "line on top").
- Intro/question/asked (Maya's curve) use a different, single-curve picture: f(x) = x⁴ − 12x + 3 on its own plane (top-left inset 80-940 x 120-640; x in [-1, 3], y in [-12, 20]
  clipped) with two crossing points pulsing as plain dots with "?" badges, no values. sol1-picture L1 morphs this into the
  bowl + line plane above (rows: `x^4-12x+3=0` -> `x^4+3=12x`, the `-12x` travels across and flips sign).
  f values for the inset: f(-1) = 16, f(0) = 3, f(0.25) ≈ 0, f(1) = -8, f(2) = -5, f(2.2) ≈ 0, min ≈ -10 near x ≈ 1.44,
  f(2.5) ≈ 12.06. Crossings at x ≈ 0.25 and x ≈ 2.2 again (same x as the bowl/line crossings: a nice continuity).

## Global rules
- No "√6", "6 is the answer", or a check on choice B before sol1-answer L3. In sol1-answer the range rows come first.
- The squeeze must never show the sum's decimal (2.449) or the roots' decimals. Ranges only.
- Variant: never show √2 / "k = 2" before variant-answer L5.
- Chime at END of sol1-answer L3 (choice B check), END of sol2-check L6 (`k = 6` boxed green), END of variant-answer L5.

## Scenes
**intro** (chapter "The question"): frame 0: the f(x) inset graph already drawn, a phone/app frame around it (simple rounded
rect with a "graph" header bar, no brand). L1 label `y = x^4 - 12x + 3` types in over the graph. L2 the two crossing points
pulse with "?" badges.

**question**: question card (prompt + choice row; choices as `k = 3` ... 56 px) on the right panel by L2 (~8 s); graph stays
left. L2 highlight "real roots" and "√k" in the card. L3 equation pulse. L4-L5 pulse choices as read (A, B, C on L4; D, E on L5).

**asked**: L1 the two crossing dots glow, tag "real roots = crossings". L2 row `r_1 + r_2 = \sqrt{k}` then
`k = (r_1 + r_2)^2`.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, card + graph stay.

**sol1-picture** (chapter "Solution 1: a bowl meets a line"): L1 equation row morph `x^4 - 12x + 3 = 0` -> `x^4 + 3 = 12x`
(the -12x travels right of "=", becomes +12x), graph morphs to the bowl + line plane. L2 bowl draws (purple, label
"bowl: x⁴ + 3"), then the line (green, label "line: 12x", passing through the origin dot). L3 the crossing spots get two
hollow rings (still no values). L4 a second ghost line (dashed grey, e.g. y = 6x + 10) sweeps to show a line can cut the
bowl in 2 points but never 3; tag "at most 2". L5 shade the left half (x < 0) light red: bowl above y = 3 (dashed y = 3
guide), line below the x-axis; tag "no roots for x < 0".

**sol1-squeeze**: right panel becomes a 3-column table "x | bowl | line" filling row by row:
L1 x = 0: 3 | 0 -> "bowl on top" (purple). L2 x = 1/2: `3\tfrac{1}{16}` | 6 -> "line on top" (green).
L3 bracket on the x-axis between 0 and 1/2 (purple-green gradient), label "root 1"; the crossing ring at (370, 671) fills.
L4 x = 2: 19 | 24 -> "line on top". L5 x = 5/2: `(5/2)^4 + 3 = \tfrac{625}{16} + 3 \approx 42` | 30 -> "bowl on top".
L6 bracket between 2 and 5/2, label "root 2"; ring at (760, 423) fills. L7 badge "2 crossings = all of them" (links to the
"at most 2" tag).

**sol1-answer**: L1 rows `0 < r_1 < \tfrac12`, `2 < r_2 < \tfrac52`, then `2 < r_1 + r_2 < 3`. L2 row `4 < k < 9` (square each
end: `2^2 = 4`, `3^2 = 9`). L3 choice strip 3, 6, 12, 24, 36 on a number line 0-40 with the 4-9 window shaded green: only 6
sits inside; 3 falls left, 12/24/36 right; check on choice B, chime at end of L3.

**sol2-square** (chapter "Solution 2: square minus square"): right panel rows (graph shrinks to a small top-left icon).
L1 `x^4 = (x^2)^2`. L2 `(x^2 + a)^2 = x^4 + 2a\,x^2 + a^2` and "leftover = (x²+a)² − (x⁴ − 12x + 3)". L3 a 3-row try table:
"a | leftover | square?".
L4 a = 1: `2x^2 + 12x - 2`, the `-2` red, red X ("a square ends ≥ 0").
L5 a = 2: `4x^2 + 12x + 1` vs `(2x+3)^2 = 4x^2 + 12x + 9`, the 1 and 9 red, red X.
L6 a = 3: `6x^2 + 12x + 6 = 6(x+1)^2` green check (show `6(x^2 + 2x + 1)` as the in-between row).

**sol2-split**: L1 row `x^4 - 12x + 3 = (x^2+3)^2 - 6(x+1)^2` (with a small check row `(x^2+3)^2 = x^4 + 6x^2 + 9`).
L2 `6 = (\sqrt6)^2`, so `= (x^2+3)^2 - \big(\sqrt6\,(x+1)\big)^2`, p-block purple around `x^2+3`, q-block green around
`\sqrt6(x+1)`. L3 rule card `p^2 - q^2 = (p-q)(p+q)`. L4 factor one row (purple tag "factor 1"):
`x^2 - \sqrt6\,x + (3 - \sqrt6)`. L5 factor two row (grey tag "factor 2"): `x^2 + \sqrt6\,x + (3 + \sqrt6)`.

**sol2-check**: L1 tag `b^2 - 4ac`. L2 under factor 2: `6 - 4(3+\sqrt6) = 6 - 12 - 4\sqrt6 < 0`, factor 2 row fades red,
"no real roots". L3 under factor 1: `6 - 4(3-\sqrt6) = 6 - 12 + 4\sqrt6`. L4 `4\sqrt6 = \sqrt{96} > \sqrt{36} = 6`, so
`> 0` green. L5 rule `x^2 + bx + c:\; r_1 + r_2 = -b`. L6 `b = -\sqrt6 \Rightarrow r_1 + r_2 = \sqrt6`, then `k = 6` boxed
green, check on choice B, chime at end. Small note beside it "√6 is between 2 and 3: matches the squeeze" (visual only, no voice).
L7 strategy card: "Need it exact? Square minus square."

**traps** (chapter "Common traps"): trap cards on the right panel (red outline), the bowl/line graph small on the left.
L1 card D: `\sqrt6 + \sqrt6 = 2\sqrt6 = \sqrt{24}` with the second √6 labelled "factor 2". L2 that √6 struck red; factor 2
row with "no real roots" stamp; graph shows only 2 crossings.
L3 card E: `x^2 - 6x + \dots` (6 in red where √6 belongs) -> "roots add to 6 = √36". L4 `6 > 3`, the squeeze window
`2 < \text{sum} < 3` with 6 outside.
L5 card A: `k = 3` from "+3" in the equation (the constant term glows red); `\sqrt3 < 2` (since 3 < 4).
L6 card C: `k = 12` from "12x" (glows red); `\sqrt{12} > 3` (since 12 > 9).

**variant** (chapter "Your turn: a variant"): card `x^4 - 4x - 1 = 0`, "real roots add to √k. k = ?" L2 tag "square trick".
No graph of the variant (avoid hinting the roots).

**try2** (pause, hold 5): `<Countdown seconds={5}>`, the variant card stays.

**variant-answer** (chapter "Variant: the answer"):
L1 `(x^2+1)^2 = x^4 + 2x^2 + 1`. L2 `\text{leftover} = 2x^2 + 4x + 2 = 2(x+1)^2`. L3 factor 1 `x^2 - \sqrt2\,x + (1 - \sqrt2)`
(factor 2 `x^2 + \sqrt2\,x + (1 + \sqrt2)` shown grey beside/below it). L4 tests: factor 2 `2 - 4 - 4\sqrt2 < 0` (red),
factor 1 `2 - 4 + 4\sqrt2 = 4\sqrt2 - 2 > 0` (green; `4\sqrt2 = \sqrt{32} > 2`). L5 `r_1 + r_2 = \sqrt2`, `k = 2` boxed
green, chime at end.

**recap** (chapter "Recap"): L1 card "Build a perfect square; make the leftover a square too" with the small row
`(x^2+3)^2 - 6(x+1)^2`. L2 second card line "Split p² − q², keep the factor with real roots" (factor 1 purple, factor 2 grey
struck). L3 SignOff "Happy solving!".

## Thumb (`Thumb` export, `ThumbFrame`, 1280x720)
Chip "AMC 10 Practice". Hook at 96 px: "Think It's **√24**?" with √24 in red `#ef4343` (KaTeX or a drawn radical, >= 96 px).
Figure: the bowl (purple) and line (green) graph, big, with the two crossing points as white dots with a "?" badge each, and
the equation `x^4 - 12x + 3 = 0` as a 64 px KaTeX label above the graph. No answer (no √6, no 6), no choices.
