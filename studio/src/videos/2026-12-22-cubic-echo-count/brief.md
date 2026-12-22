# Builder brief: 2026-12-22-cubic-echo-count

Question `amc_practice_amc10_mock_test_template:c2-145` (AMC 10, level 5). f(x) = x(x−3)². How many real x satisfy
f(f(f(x))) = f(x)? Choices A 9, B 21, C 23, **D 25** (correct_index 3), E 27. 58 narration lines.
`verify.py` asserts everything (degree-27 polynomial: 25 distinct real roots, double roots at x = 1 and x = 3).
Related earlier video (same f, different equation): `2026-12-15-roller-coaster-cubic` (f⁴(x) = 4). Reuse its track-drawing ideas if handy, but nothing from its script.

Hook pattern: real-world setup (a number machine). Sign-off: `<SignOff text="See you at the next one!">`.
Thumb hook chosen: **"Think It's 27?"** (27 in red `#ef4343`).

## Global rules
- L1, L2, … = the scene's narration lines, 1-based (L1 = `lines[0]`; `at(scene, 0, t)` is L1).
- Maths plane, y up. Track panel: x and y from −0.5 to 4.5, unit ≈ 150 px (box 0..4 = 600 px), on the left/centre; equation rows on a right panel (x ≥ 1150, end before 1880). Stage above y ≈ 860.
- Never show 25 before `sol1-back` line 7 ("Twenty-one plus four is twenty-five"); the D highlight / answer chime only on `sol1-answer`.
- Never show the count 9 (laps or y values) before `sol1-laps` L4 ("Three times three is nine laps"); the choice chip "9" in the question / try card is fine.
- Never show the variant answer 7 before `variant-a` line 3. The variant's y values 0, 2, 4 may show on line 1.
- No decimals spoken; decimals for the mirror pairs may appear small on screen only if you want (not required).
- Choice lines: show the 5-choice row as `<Tex>` chips, ≥ 48 px.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: a simple "machine" box labelled `f` with an input arrow and output arrow; L1: a number goes in, the output is written on a sticky note ("write it down"). L2: the output goes through the machine twice more (two loop arrows "run 2", "run 3") and lands on the same sticky note (green ✓ glow). The track graph (below) can sit faded behind/next to it from frame 0.

**question**. Card: f(x) = x(x−3)² and "How many real numbers x satisfy f(f(f(x))) = f(x)?" on L1–L2, full question up by ~8 s. L3: choice row 9, 21, 23, 25, 27 (A–E).

**asked**. L1 name line. L2: machine diagram as a chain x → f(x) → f(f(x)) → f(f(f(x))) with the first and last boxes both marked `f(x)` and an "=" bracket joining them. Highlight "every real x" (count them all).

**try1**: pause card, hold 5, `<Countdown seconds={5}>`, question still visible.

**sol1-name** (chapter "Solution 1: Name the inner part").
- L1: `f(x)` in the chain gets a purple tag `= y`.
- L2: rows: `f(f(f(x))) = f(f(y))` and goal row `f(f(y)) = y` (boxed).
- L3: two-step plan card: "① find every good y" "② count x with f(x) = y".

**sol1-track**. Draw the track y = f(x) on [−0.3, 4.3] (clip the plot to the panel; f(−0.3) ≈ −3.2 and f(4.3) ≈ 7.3, so clip at the panel edges).
- L2: dots (0,0) and (1,4) with labels f(0)=0, f(1)=1·(−2)²=4 (show the working row on the right).
- L3: dots (3,0), (4,4); row f(3)=0, f(4)=4·1²=4.
- L4: draw the curve through them (self-drawing), arrows "up, down, up". Dashed grey box 0..4 × 0..4.

**sol1-outside**. Right panel rows, one per line:
- L1: `f(y) − y`
- L2: `= y[(y−3)² − 1]`
- L3: `= y(y−2)(y−4)` (keep this row on screen; it is reused in sol2 and the variant).
- L4: red zone x < 0 on the number line/graph, tag "negative → f(y) < y", small arrow chain y → lower → lower.
- L5: red zone x > 4, tag "positive → f(y) > y", arrow chain going higher.
- (no separate line) Both outside zones grey out; the 0..4 strip stays bright.

**sol1-laps**. Second plot (or replace the track) of g(y) = f(f(y)) on [0,4] in the same box. Its turning points (verified):
y ≈ 0.121, 0.468, 1, 1.653, 2.347, 3, 3.532, 3.879, with g alternating 0 / 4: g(0)=0, g(0.121)=4, g(0.468)=0, g(1)=4, g(1.653)=0, g(2.347)=4, g(3)=0, g(3.532)=4, g(3.879)=0, g(4)=4.
- L2: on the small inset track, a dot slides f(y) from 0 up to 4 as y goes 0 → 1.
- L3: on the big plot, draw g on [0,1] only: up, down, up — 3 laps, numbered 1-2-3.
- L4: draw [1,3] (laps 4–6) then [3,4] (laps 7–9); counter "3 × 3 = 9 laps". Laps are NOT equal widths; draw the real curve (sample g densely), not a schematic.
- L5: diagonal line "height = y" from (0,0) to (4,4) in green; each lap's crossing gets a dot as it is mentioned (all 9 dots by the end of L5).
- L6: row "degree 9 → at most 9 roots".
- L7: "exactly 9 good y"; the dots at (0,0) and (4,4) get labels 0 and 4.

**sol1-back**. Back to the track y = f(x).
- L2: a horizontal dashed line slides (smoothly is fine: every height counts here) from low to high.
- L3: park it at a middle height (e.g. 2): 3 crossing dots at x ≈ 0.268, 2, 3.732 (f(x) = 2 → x = 2, 2 ± √3; verified). Tag "3".
- L4: line at height 4: dot at (1,4) where it just touches the hump top (draw a small "touch" ring) and dot at (4,4). Tag "2".
- L5: line at height 0: dots at (0,0) and (3,0) (touch at the bottom of the dip). Tag "2".
- L6–L7: tally rows: `7 × 3 = 21`, then `21 + 2 + 2 = 25` (25 appears only on L7).

**sol1-answer**. Answer card: D, 25 (green), chime at the END of the line, hold 1.5.

**sol2** (chapter "Solution 2: The mirror trick"). Square plot 0..4 × 0..4 (axes y across, z up).
- L2: rows `z = f(y)`, `f(z) = y`.
- L3: point (y, z) on the track (teal); swapped point (z, y) shown, also on the track.
- L4: draw the diagonal z = y, then the mirror image of the track (the curve y = f(z), purple), sweeping as a flip.
- L5: crossing dots on the diagonal at (0,0), (2,2), (4,4); show row `y(y−2)(y−4) = 0` → 0, 2, 4.
- L6: six off-diagonal crossings in pairs (verified): (0.382, 2.618) & (2.618, 0.382); (0.586, 3.414) & (3.414, 0.586); (1.382, 3.618) & (3.618, 1.382). Connect each pair with a faint dotted line across the diagonal. Counter "3 + 6 = 9".
- L7: row `9 × 3 = 27`, then `− 1 − 1 = 25` (each of heights 0 and 4 tagged "−1").
- L8: tip pill "sketch f, not f(f)".

**traps** (chapter "Common traps"). One red trap card per wrong choice, with its sum:
- A 9: "counts y, not x" (show 9 y-dots → arrow to x).
- B 21: `7 × 3 = 21` with heights 0 and 4 crossed out; L3: show f(0)=0, f(4)=4 ✓.
- C 23: `21 + 1 + 1 = 23` vs right `21 + 2 + 2`.
- E 27: `9 × 3 = 27`; L6: on the track, the touch points x = 1 (top) and x = 3 (bottom) each with a "counted twice?" tag → "once".

**variant-q** (chapter "Your turn"). Card: "Same f. How many real x satisfy f(f(x)) = f(x)?"
**try2**: pause, hold 5, `<Countdown seconds={5}>`.
**variant-a**. L1: `y = f(x)`, `f(y) = y` → y = 0, 2, 4 (reuse the factored row). L2: track with flat lines at heights 0, 2, 4: height 0 → dots x = 0, 3 (2); height 2 → x = 2 − √3 ≈ 0.268, 2, 2 + √3 ≈ 3.732 (3); height 4 → x = 1, 4 (2). These 7 are exactly the variant's roots (verify.py prints them). L3: `3 + 2 + 2 = 7`.

**recap** (chapter "Recap"). Three rule pills (name the inner part → find its values → count back; count laps; turning heights touch). L4: `<SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's 27?" (96 px, "27" red). Figure: the track y = x(x−3)² on 0..4 (teal, thick) and its mirror image across the dashed diagonal (purple), with the 9 crossing dots; small label `x(x−3)²` on the track. No answer, no choices, no title words ("How Many Solutions", "f(f(f(x)))").

## Title + thumb pairs considered
1. "f(f(f(x))) = f(x): How Many Solutions? | AMC 10 Functions" + "Think It's 27?"  ← chosen (57 chars)
2. "Think It's 27? Count the Laps | AMC 10 Functions" + "x(x−3)² Three Times"
3. "Nine Laps, Then Count Back | AMC 10 Composite Functions" + "How Many x?"
4. "Run f Three Times, Get f(x) Back | AMC 10 Algebra" + "27? Look Again"
5. "The Mirror Trick for f(f(x)) | AMC 10 Functions" + "Count the Crossings"
Why 1 beats 2: the equation itself is what a kid types into search, and it leaves the trap number 27 to the thumb, so the two don't repeat.
Query test: "AMC 10 composite function problem", "f(f(f(x))) = f(x) how many solutions", "AMC 10 cubic function iteration": key words in the title or description lines 1–3.
