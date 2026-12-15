# Builder brief: 2026-12-15-slide-line-w-hits

Question `amc_practice_amc10_algebra_template:c2-039` (AMC 10, level 5).
For how many integers k does ||x − 2| − 3| = (x + k)/2 have at least three real solutions? Choices 2, 3, 4, 5, 6.
**Answer 4 (C)**: k = 1, 2, 3, 4. Variant: ||x − 1| − 4| = (x + k)/2 → **5** (k = 3…7).
`verify.py` checks everything below (exact piece solver + brute-force grid scan). App-first: `"mp4": "pending"`, do NOT render video.mp4.

Hook pattern: **surprise** (true: as k rises the hit count goes 0, 1, 2, 3, 4, 3, 2, so a higher line can hit FEWER times).
Sign-off: `<SignOff text="Happy solving!" />` on recap[3].
Thumb hook (chosen with the title): **"Think It's 2?"** (the "2" in red). Title: "At Least 3 Solutions: How Many k? | AMC 10 Absolute Value".
Runner-up: "Higher Line, Fewer Solutions?!" + "How Many k?" lost on search words (no "absolute value", weaker query match).

## The plane (use everywhere, one shared component)
- Maths coordinates, y up, **equal units on both axes** (the W pieces must look like 45° slopes and the line visibly flatter).
- x ∈ [−6, 16], y ∈ [−4, 10.5], unit 46 px: `px = 70 + (x + 6)·46`, `py = 80 + (10.5 − y)·46` (plot = 70…1082 × 80…747).
  Right panel for equation rows: x 1140…1880. Stage stays above y 860.
- Light grid every 1 unit, axes darker, tick labels only at −1, 2, 5 on x and 3 on y (≥ 48 px rule: label chips, not tiny ticks).
- W = `abs(abs(x−2)−3)`, drawn from x = −6 to x = 16 (same formula as verify.py). Corners (−1, 0), (2, 3), (5, 0).
  Pieces (colour them only from sol1-line on): left arm x ≤ −1 (y = −x − 1), rising −1…2 (y = x + 1), falling 2…5 (y = 5 − x), right arm x ≥ 5 (y = x − 5).
- Line L(k): y = (x + k)/2, slope 1/2, clipped to the plot rect. Hit dots = exact solutions (from the piece solver, not a numeric search).
  Useful hit sets: k = −5: (5, 0). k = −3: (13/3, 2/3), (7, 2). k = 0: (10/3, 5/3), (10, 5). k = 1: (−1, 0), (3, 2), (11, 6).
  k = 2: (−4/3, 1/3), (0, 1), (8/3, 4/3), (12, 7). k = 2.5: four hits. k = 4: (−2, 1), (2, 3), (14, 9). k = 5: (−7/3, 4/3), (15, 10).
  Sweep never goes above k = 5 (the right-arm hit x = k + 10 leaves the plot after that).
- A "hits: N" pill (top-left of the plot, its own slot) shows the live count; it is a count of meeting points, styled differently from answer chips.
- No figure coincidences to worry about: line slope 1/2 vs piece slopes ±1, nothing perpendicular or parallel.

## Global rules
- Never show the answer "4 integers" / "C" / a k-list "1, 2, 3, 4" before sol1-count[0]; the answer chip + chime on sol1-count[1] (chime at the END of the line).
- During the sweep the k readout shows the current k only at the corner moments (k = −5, 1, 4) as the voice says them; don't show a running k counter passing through values.
- Variant answer "5" never before variant-answer[4]. The variant's k range "3 to 7" appears on variant-answer[3].
- Choice rows always show 2, 3, 4, 5, 6 (A–E). Trap cards use red `#ef4343`, correct green `#21c45d`.
- Captions: `captions` map in narration.json (digits, |x − 2|, (x + k)/2).

## Scenes
**intro** (figure from frame 0): the W (no axis labels needed) and L(k) sliding up. Line 0: k animates −8 → 2.5, hits pill climbs 0 → 1 → 2 → 3 → 4 (dots pop as they appear). Line 1: k continues 2.5 → 5; at k = 4 the two middle dots merge (count 3), then 2; on "LESS" flash the pill red. No equation, no k values.

**question**: question card on the right (or top): `\big||x-2|-3\big| = \dfrac{x+k}{2}` big, "For how many integers k … at least three real solutions?", choices row A 2 · B 3 · C 4 · D 5 · E 6. On line 1 highlight `|x−2|` then `−3`; line 2 the outer bars and the right side. Full question up by ~8 s.

**asked**: line 0: tag left side "graph 1", right side "graph 2", a meeting dot. Line 1: highlight "integers k" and "at least three" (Mark sweep). Keep it short.

**try1**: PauseCard, `hold: 5`, `<Countdown seconds={5}>`, question still visible.

**sol1-graph**: build the W step by step on the plane.
- [0] V y = |x − 2|, tip (2, 0) dot + label "(2, 0)".
- [1] the V slides down 3 (animate translation), tip (2, −3) labeled.
- [2] dots + labels at x = −1 and x = 5 on the x-axis.
- [3] the part below the x-axis (between −1 and 5) flips up (reflect animation, ghost of the dipped part fades) → W.
- [4] corner dots labeled (−1, 0), (2, 3), (5, 0) (each its own label slot, no overlaps).

**sol1-line**:
- [0] L(k) appears at k = 2 with a slope triangle (2 across, 1 up) labeled "slope 1/2"; then it slides up/down a little (no tilt). Right panel: `y = \dfrac{x+k}{2}`.
- [1] colour the four pieces and label each "slope −1" / "slope 1" / "slope −1" / "slope 1"; compare with "slope 1/2: flatter".
- [2] text row "each piece: ≤ 1 hit"; pulse the three corner dots ("count changes only here").

**sol1-sweep** (the main beat; L(k) driven by k):
- [0] k = −7: no dots, pill "hits: 0".
- [1] k = −5: line through (5, 0), dot there, pill 1; right panel row `k = −5`.
- [2] k = −3: dots (13/3, 2/3) and (7, 2), pill 2.
- [3] k = 1: line through (−1, 0); right panel rows `0 = \dfrac{-1+k}{2}` → `k = 1` (green).
- [4] pill 3; dots (−1, 0), (3, 2), (11, 6); circle the corner dot, bracket the two right-hand dots.
- [5] k = 2.5: four dots, one per piece (each dot in its piece colour), pill 4.
- [6] k = 4: line through (2, 3); rows `3 = \dfrac{2+k}{2}` → `k = 4` (green).
- [7] the two middle dots slide together and merge at (2, 3); pill 3. Dots: (−2, 1), (2, 3), (14, 9).
- [8] k = 5: two dots on the outer arms, (−7/3, 4/3) and (15, 10); pill 2; a small "→ always 2" note.

**sol1-count**: [0] a k number line −6…6 with green dots at 1, 2, 3, 4 (filled ends, both ends included), each pops as spoken. [1] Answer chip "4 integers · C" + chime at line end, Confetti optional.

**sol2** (piece by piece; plane on the left with the coloured pieces, rows on the right; one row per idea):
- [0] header "Solve on each piece · keep it only if it lands there".
- [1] left arm highlighted; row `x \le -1:\; -x-1`.
- [2] row `-x-1 = \dfrac{x+k}{2}` → `x = \dfrac{-k-2}{3}` (put the in-between row `-2x-2 = x+k` too, small but ≥ 48 px).
- [3] row `\dfrac{-k-2}{3} \le -1 \Rightarrow k \ge 1` (green tag).
- [4] rising piece highlighted; rows `x+1 = \dfrac{x+k}{2} \Rightarrow x = k-2`, `-1 \le k-2 \le 2 \Rightarrow 1 \le k \le 4`.
- [5] falling piece; `5-x = \dfrac{x+k}{2} \Rightarrow x = \dfrac{10-k}{3}`.
- [6] `2 \le \dfrac{10-k}{3} \le 5 \Rightarrow -5 \le k \le 4`.
- [7] right arm; `x-5 = \dfrac{x+k}{2} \Rightarrow x = k+10`, `k+10 \ge 5 \Rightarrow k \ge -5`.
- [8] clear rows; a k number line (−7…7) with four stacked bars in piece colours: left [1, →), rising [1, 4], falling [−5, 4], right [−5, →). Shade the overlap [1, 4] (all four bars); label the rest "≤ 2 bars".
- [9] at k = 1: the left and rising bars' ends both point to "x = −1" → "same point: 3 solutions".
- [10] at k = 4: rising and falling both give "x = 2" → "3 solutions". Green bracket "k = 1, 2, 3, 4 → 4 values".
- [11] small "When to use it" card: "hard-to-draw graph · checking a picture".

**traps** (one card per choice, red title, back to the plane where useful):
- [0]–[1] Card A "2": k = 2 and 3 marked "4 hits"; then k = 1 and 4 lines drawn with their 3 dots, label "3 ≥ 3 ✓". Sum shown: "only 4-hit k's: 2 values".
- [2]–[3] Card B "3": the left arm (x ≤ −1) dashed/faded "forgotten"; at k = 4 only (2, 3) and (14, 9) remain → "2 hits"; survivors k = 1, 2, 3 (3 values) with a red ✗ on the method. Wording on screen: "if you forget the left arm…".
- [4]–[5] Card D/E "5, 6": lines k = 0 (hits (10/3, 5/3), (10, 5)) and k = 5 (hits (−7/3, 4/3), (15, 10)), each "2 hits ✗"; arrows outward "never back to 3".

**variant**: new card `\big||x-1|-4\big| = \dfrac{x+k}{2}`, "how many integers k, at least three solutions?" Ghost the new W faintly only if it shows no k values (optional; no corner labels yet).

**try2**: PauseCard, `hold: 5`, `<Countdown seconds={5}>`.

**variant-answer**: plane with W2 = `abs(abs(x−1)−4)`, corners (−3, 0), (1, 4), (5, 0) labeled on [0].
- [1] line through (−3, 0); row `0 = \dfrac{-3+k}{2} \Rightarrow k = 3`.
- [2] line through (1, 4); row `4 = \dfrac{1+k}{2} \Rightarrow k = 7`.
- [3] number line, green 3…7 both ends filled (dots 3, 4, 5, 6, 7).
- [4] chip "5 values" + chime at line end.

**recap**: [0] the W + one line + up arrow; [1] text "line flatter than every piece ⇒ count changes only at corners"; [2] "k for each corner · keep the ends"; [3] SignOff "Happy solving!".

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice"; hook "Think It's **2**?" at 96 px, the 2 in red.
- Figure, big: the W (thick, primary green) with the line L(0) (purple, no hit dots: a dot count could read as the answer), plus two faint ghost copies below (k = −4) and above (k = 4) and a big up arrow showing the slide. No numbers, no axis labels, no equation, no k list, no choices.
