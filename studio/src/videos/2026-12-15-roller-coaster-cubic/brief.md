# Builder brief: 2026-12-15-roller-coaster-cubic

Question `amc_practice_amc10_algebra_template:c2-055` (AMC 10, level 5): f(x) = x(x−3)², how many real x satisfy
f(f(f(f(x)))) = 4? Choices A 14, B 27, C 40, **D 41** (correct_index 3), E 81. Variant: f(f(f(x))) = 0 → **14**.
`verify.py` (≈13 s, exact square-free root counts of the degree-81 polynomial + numeric backward layers) asserts all of it.
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").
Hook pattern: real-world setup (roller coaster track = the graph). Sign-off: "Happy solving!" (`SignOff text="Happy solving!"`).

## Title / thumb (chosen)
- Title: `Think It's 81? f(f(f(f(x)))) = 4 | AMC 10 Functions` (51 chars).
- Thumb hook: **"Watch the Hump"** (no word shared with the title).
- Pairs considered: (1) "Think It's 81? f(f(f(f(x)))) = 4" / "Watch the Hump"; (2) "f(f(f(f(x)))) = 4: How Many Solutions?" / "Think It's 81?"
  (too close to the tent-map video's title "f(f(f(x))) = x/2: How Many Solutions?"); (3) "Apply f Four Times, Land on 4" / "How Many x?";
  (4) "The Hump Top Breaks 3⁴" / "Not 81?"; (5) "Nested Cubic = 4: Count the Roots" / "Only Two at the Top". (1) wins: the trap 81 (3⁴, the
  natural guess) plus the literal equation a kid would type; the thumb hook points at the reason without saying the answer.

## Global rules
- The coordinate plane is maths-style (y up), like `2026-10-29-triangle-in-square`. Graph window x ∈ [−0.4, 4.4], y ∈ [−0.8, 5.2]
  (clip the curve at the window; for x < 0 it dives below 0, for x > 4 it shoots above 4). Equal-ish scale is not needed, but keep
  the hump visibly rounded: e.g. 1 x-unit = 300 px, 1 y-unit = 130 px. Key points: (0,0), (1,4) peak, (3,0) valley, (4,4).
  Use the SAME formula as verify.py, `x*(x-3)**2`, to draw the curve.
- Never show 41 (or "D" highlighted) before sol1-back line 8 ("Thirty-nine plus two is forty-one"); never show 14 as an answer
  in the variant before variant-a line 2 end ("…fourteen"). Never show the layer counts 5 / 14 / 41 ahead of their lines.
- Never show the choices row with D marked before sol1-answer line 1.
- f(x) = 1 crossings (for sol1-levels / sol2): x ≈ 0.121, 2.347, 3.532. f(x) = 2 crossings: 2 − √3 ≈ 0.268, 2, 2 + √3 ≈ 3.732.
  Use height 1 for the "slide a line" demo when it stops (it is the height used later). Don't label decimals by voice (none are spoken);
  dots on the x-axis without numbers are fine.
- Layer values (for an x-axis "number line" of dots, optional): layer 1 {1, 4}; layer 2 {0.121, 1, 2.347, 3.532, 4};
  layer 3 (14): 0.014, 0.121, 0.329, 0.628, 1, 1.426, 1.884, 2.347, 2.792, 3.194, 3.532, 3.787, 3.946, 4. Layer 4 = 41 points, too dense
  to draw well: show the count, not the dots.
- KaTeX: f(f(f(f(x)))) = 4 is wide; set it at ≥ 56 px and check it ends before x ≈ 1880.

## Scenes

**intro** (≤ 8 s, chapter "The question"). Frame 0: the graph of f on the plane, styled as a roller-coaster track (thick rail line,
optional small cart dot riding it). Line 0: the cart rides from (0,0) up to the peak (1,4), down to (3,0), up to (4,4), synced to
"climbs to four / dips to zero / climbs back to four"; mark heights 4 and 0 on the y-axis. Line 1: the equation f(f(f(f(x)))) = 4 fades in
top-right with "4 layers" as a small stacked-bracket visual (4 nested f's highlighted one by one).

**question**: question card with the graph still visible small: "Let f(x) = x(x−3)². How many real numbers x satisfy
f(f(f(f(x)))) = 4?" + choices row A 14, B 27, C 40, D 41, E 81 (all neutral). Full question up by ~8 s.

**asked**: Line 1 ("Hi, I'm Vantee") no new visual. Line 2: highlight the four f's (Mark sweep) and the "= 4". Line 3: highlight "How many real numbers x".

**try1**: pause card, `<Countdown seconds={5}>`, question + graph visible.

**sol1-graph** (chapter "Solution 1: graph, then work backward"): a value table on the right panel builds row by row:
line 1 → f(0) = 0 and f(1) = 1·(−2)² = 4 (plot points (0,0) and (1,4)); line 2 → f(3) = 3·0² = 0, f(4) = 4·1² = 4 (plot (3,0), (4,4));
line 3: the curve draws itself through the four points; label "peak 4 at x = 1", "valley 0 at x = 3". Line 4: tint the tails: x < 0 part
(below zero) and x > 4 part (above four) in grey with small labels "< 0" and "> 4".

**sol1-levels**: line 0: a horizontal dashed line enters at y = 2.6 and slides; line 1: it slides through middle heights (between 0.3
and 3.7, never reaching 0 or 4 while saying "three times"), with 3 crossing dots following it, and a counter "3 crossings"; settle at
y = 1 (crossings 0.121, 2.347, 3.532). Line 2: shade the strip 0 < x < 4 lightly and show the 3 dots' x-feet inside it.
Line 3: the line rises to y = 4: the crossing at the peak becomes a single TOUCH dot at (1,4) (red ring "touch"), plus the crossing at (4,4).
Line 4: row "f(x) = 4 → x = 1, x = 4 (2 solutions)", the "2" in red/secondary. Line 5: line drops to y = 0: dots at (0,0) and touch at (3,0);
row "f(x) = 0 → x = 0, x = 3 (2 solutions)". End with a small legend card: "middle height → 3 · height 4 → 2 · height 0 → 2".

**sol1-back**: a backward tree on the right (or layers as rows, right panel), graph shrinks left.
Line 0: title "Work backwards". Line 1: root node "4"; children "1", "4" (from f(y) = 4). Line 2: counter "Layer 1: 2 values".
Line 3: node "1" (green = middle) splits into 3 dots. Line 4: node "4" (purple = special) splits into "1", "4"; counter "Layer 2: 3 + 2 = 5".
From here collapse the tree into count rows (dots would get too many): Line 5: row "4 middle × 3 = 12"; line 6: "+ 2 (from 4) → 14",
counter "Layer 3: 14". Line 7: "13 middle × 3 = 39"; line 8: "+ 2 (from 4) → 41", counter "Layer 4: 41" (first time 41 appears).
Keep the rule visible: in every layer exactly ONE value is 4 (purple), the rest are middle (green). Rows: 2 → 5 → 14 → 41.

**sol1-answer**: line 0: the pattern row "2 → 5 → 14 → 41" with "×3 − 1" arrows between them. Line 1: choices row, D 41 highlighted
green + Answer chip; chime at the END of line 1.

**sol2** (chapter "Solution 2: when do you first hit four?"): a horizontal "path" strip: x → f(x) → f(f(x)) → f(f(f(x))) → f(f(f(f(x)))).
Line 0: one sample dot hops along it. Line 1: a "4 ⟲" loop badge (f(4) = 4). Line 2: highlight "FIRST becomes 4". Line 3: arrow "1 → 4"
(only way in from outside 4: f(y) = 4 means y = 1 or 4; reuse the graph's peak touch as a mini inset).
Lines 4–7 build a table "first hit on step k | condition | count": step 1 | x = 1 | 1; step 2 | f(x) = 1 | 3; step 3 | f(f(x)) = 1 | 9;
step 4 | f(f(f(x))) = 1 | 27. Line 8: mini inset: height-1 line crossing 3 times, all inside 0 < x < 4 ("stays in the middle").
Line 9: extra row "x = 4 itself | 1" in purple.

**sol2-sum**: line 0: sum row "1 + 1 + 3 + 9 + 27 = 41" (the first 1 purple = x = 4), green check "matches". Line 1: tip card
"A value stuck on itself? Sort by when you first arrive."

**traps** (chapter "Common traps"): one red card per choice, the sum on each card:
A 14: "3 layers: 2 → 5 → 14 (one short)". B 27: "missed x = 4 in f(x) = 4: 1 → 3 → 9 → 27" (show the f(x) = 4 graph with the (4,4) dot
crossed out / missing). C 40: "1 + 3 + 9 + 27 = 40, forgot x = 4 itself (f(4) = 4)". E 81: "3 × 3 × 3 × 3 = 3⁴ = 81, but the hump top only
touches: 4 → 2 solutions" (show the touch at (1,4)). Line → card: 0 A, 1–2 B, 3–4 C, 5–6 E. D is not a trap card.

**variant-q** (chapter "Your turn: a variant"): card "Same f(x) = x(x−3)². How many real x satisfy f(f(f(x))) = 0?" + small graph.
**try2**: pause card, `<Countdown seconds={5}>`, variant visible.

**variant-a**: line 0: graph with the y = 0 line: dot (0,0) and touch at the valley (3,0); row "f(x) = 0 → x = 0, 3: 2".
Line 1: rows "2", "3 × 2 − 1 = 5". Line 2: "3 × 5 − 1 = 14", answer chip 14 (chime at end of line 2). Line 3: "1 + 1 + 3 + 9 = 14" ✓
(first 1 = x = 0 itself; then first reach 0 from 3: 1, 3, 9).

**recap** (chapter "Recap"): line 0: "Work backward, one layer at a time." Line 1–2: graph with a line through the peak (1 touch + 1 = 2 dots)
and a line just below it (3 dots), labelled "2" vs "3". Line 3: `<SignOff start={at('recap', 3, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Watch the Hump" at 96 px (the word "Hump" in secondary purple or red). Figure: the cubic's graph big on the
right (x ∈ [−0.2, 4.3]), the red dashed line y = 4 touching the hump top at (1,4) with a red ring on the touch point and a dot at (4,4),
and f(f(f(f(x)))) = 4 in KaTeX under the hook. No answer, no 41, no choice row, no 81.
