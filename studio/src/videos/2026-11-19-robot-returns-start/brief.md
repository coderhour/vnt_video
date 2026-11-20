# Builder brief: 2026-11-19-robot-returns-start

Question: `amc_practice_amc8_mixed_template:c1-679` (no bank figure; draw your own).
Answer: **2 (choice B)**: x = 36 (ten-sided shape) and x = 108 (ten-point star). `python3 verify.py` checks every number below.
Hook pattern: real-world setup ("You're coding a robot..."). 49 lines. `caption_digits: true`.

## Geometry for every walk (one helper, used everywhere)

Maths coordinates, y up, left turn = counterclockwise. Robot starts at (0,0) facing +x (right).
Corner k: `P_k = sum_{j=0}^{k-1} (cos(j·x°), sin(j·x°))`, so P_0 = (0,0), P_1 = (1,0), ...
All corners lie on one circle: center `(1/2, 1/(2·tan(x/2)))`, radius `1/(2·sin(x/2))`
(x=90: R≈0.707; 36: R≈1.618; 72: R≈0.851; 108: R≈0.618; 144: R≈0.526). Scale each walk to its own panel.
The angle from the center between consecutive corners equals x (verify.py checks this).
Draw a walk step by step (one segment per beat, the robot icon at the tip, a small turn arc at each corner);
never tween the robot along a curve. Start = a green flag at P_0. A small robot icon (simple rounded box with an arrow nose) is fine; no mascot.

## Scenes

**intro** (1 line): from frame 0: start flag, robot, and a partial walk of 3 steps drawn with a turn of **50°**
(OFF-scale on purpose: 50 is not a solution; it first gets home after 36 m), each segment labelled "1 m",
the turn at P_1 marked "x°" (arc between the dashed extension of the previous step and the new step), and a dashed "?" curve back to the flag.
Text: "Home after exactly 10 m?" small above the figure is optional.

**question** (6 lines): full question card by the end of line 1 (≈ 8 s), same 50° partial walk beside it.
- L1 highlight "1 meter forward" + "x° left"; L2 "repeats"; L3 show `1 ≤ x ≤ 179`, x whole; L4 highlight "first" and "exactly 10 meters".
- L5 choice row: A 1, B 2, C 3, D 4, E 5. L6 name line (no new visual).

**asked** (2 lines): L1 chips "10 m = 10 steps", "home = same spot (any facing)". L2 big "FIRST" in purple; small note "home at 5 m → doesn't count".

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question + 50° figure still visible.

**sol1** (4 lines):
- L1: draw the square walk x = 90 (4 steps), label "x = 90°", "home after 4 m", row `4 × 90° = 360° = 1 full turn`.
- L2: draw the dashed circle through the square's 4 corners. Caption-level label "equal steps + equal turns → corners on one circle".
- L3: show the circle center and two radii to consecutive corners with the central angle marked "x°" (for the square: 90°), like a clock hand stepping forward.
- L4: rule card: "home ⇔ total turning = whole number of full turns (360°, 720°, …)".

**sol1-find** (4 lines): equation rows on the right panel.
- L1: `10 × x = multiple of 360°` (say/show 10 and 360).
- L2: `360 ÷ 10 = 36` → `x = multiple of 36`.
- L3: four chips: 36, 72, 108, 144 (and note "below 180").
- L4: highlight "FIRST" again; the four chips move into 4 empty panels (2×2 grid).

**sol1-draw** (6 lines): 2×2 grid of walks, each drawn step by step on its line, each with a step counter.
- L1: x=36 panel: decagon, 10 steps, "home after 10 m", green check.
- L2: x=72 panel: pentagon, `5 × 72° = 360°`, "home after 5 m", red cross (closes early).
- L3: x=108 panel: ten-point star, row `10 × 108° = 1080° = 3 full turns`.
- L4: replay the 108 star: corner counter 1..10, corners light up one by one, flag reached only at 10. Green check.
- L5: x=144 panel: five-point star, `5 × 144° = 720° = 2 full turns`, "home after 5 m", red cross.
- L6: green panels 36 and 108 glow; Answer badge **2 (B)** with chime at the END of the line.

**sol2** (8 lines): equation rows (KaTeX `\dfrac`, ≥ 48 px).
- L1: `turn = \dfrac{x}{360}` of a full turn.
- L2: `\dfrac{90}{360} = \dfrac14`; `4 × \dfrac14 = \dfrac44 = 1` turn.
- L3: rule: "lowest terms → bottom number = steps until first home".
- L4: `\dfrac{?}{10}` in lowest terms; and `x < 180 → \dfrac{x}{360} < \dfrac12`.
- L5: four fractions in a row: 1/10, 2/10, 3/10, 4/10.
- L6: `\dfrac{2}{10} = \dfrac15` → "5 steps"; `\dfrac{4}{10} = \dfrac25` → "5 steps"; both turn red (strike the whole row incl. result, so the row stays true).
- L7: 1/10 and 3/10 green; `\dfrac1{10} × 360 = 36°`, `\dfrac3{10} × 360 = 108°`.
- L8: "2 values" badge (green); small "when to pick: long walks" chip.

**traps** (6 lines): red trap cards, one per choice, with the number on the card.
- L1: card "D 4": chips 36, 72, 108, 144.
- L2: strike 72 and 144 with labels "home at 5 m" (mini pentagon + mini five-point star thumbnails).
- L3: card "A 1": only the decagon (36); the 108 star appears with "counts too".
- L4: card "C 3": 36, 108, 144 shown; 72 struck (pentagon caught), but 144 star still there with a red "home at 5 m" tag.
- L5: card "E 5": chips 36, 72, 108, 144, 180.
- L6: 180 struck: "x ≤ 179", and a mini drawing: forward 1 m, then back 1 m, "home after 2 m".

**variant** (2 lines): L1 card "x whole, 1 to 179", L2 "first home after exactly **9 m**. How many x?" No figure that hints at shapes.

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant card visible. Do NOT show 40/80/120/160 or any answer before this ends.

**variant-answer** (5 lines):
- L1: `9 × x = multiple of 360`, `360 ÷ 9 = 40` → multiples of 40.
- L2: chips 40, 80, 120, 160.
- L3: under each chip: 1/9, 2/9, 1/3, 4/9 (`\dfrac{x}{360}` reduced).
- L4: 120 / (1/3): mini triangle, "home after 3 m", red; the other three stay green "ninths".
- L5: Answer badge **3** (chime at end); small compare row `\dfrac29` (can't simplify) vs `\dfrac{2}{10} = \dfrac15`.

**recap** (3 lines): L1 rule card: "turn as a fraction of a full turn, lowest terms → bottom number = steps until home". L2 "FIRST: a shape that closes early doesn't count". L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy turning!" />`.

## Numbers on screen per line (shown == said)
intro: 10 m, 1 m, x°. question: 1, x, 1, 179, 10, choices 1–5. asked: 10, 10, 5, 10.
sol1: 90, 4, 90, 360, 1; (L2–L4 x only, 360). sol1-find: 10, x, 360; 360, 10, 36; 180, 36, 72, 108, 144. sol1-draw: 36, 10; 72, 5, 360, 5; 108, 10, 1080, 3; 10; 144, 5, 720, 2, 5; 36, 108, 2.
sol2: x, 360; 90, 1/4, 4, 4/4, 1; —; 10, 180, 1/2; 1/10, 2/10, 3/10, 4/10; 2/10, 1/5, 5, 4/10, 2/5, 5; 1/10, 3/10, 360, 36, 108; 2.
traps: 4, 36, 72, 108, 144; 72, 144, 5, 10; 1, 36, 108; 3, 72, 144; 5, 180, 36; 179, 180, 2.
variant: 1, 179; 9. variant-answer: 9, 360, 9, 40; 180, 40, 80, 120, 160; 360, 1/9, 2/9, 1/3, 4/9; 1/3, 3; 3, 2/9, 2/10.
(The 50° in the pre-pause figure is drawn, not labelled: label the angle "x°", never "50°".)

## Off-scale
The only figure before the pause is the 50° partial walk (labels "1 m" and "x°"). The answer is a count, so nothing
can be measured from it; 50° is not 36 or 108 and its walk isn't a 10-step shape (verify.py: first return 36 m).
Do not draw any closed shape before the try1 pause ends.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Home After 10 Meters?"** Figure: the robot + green start flag + the 3-step 50° partial walk
with "1 m" labels and "x°", a dashed "?" back to the flag. No decagon, no star, no choices, no answer.
(Different from 2026-11-18-robot-turns-north: that one is about facing south / turn count; this is about the path closing.)

## meta.json (videos/2026-11-19-robot-returns-start/meta.json)
- title: `Program This Robot to Get Home in 10 m | AMC 8 Angles` (53 chars)
- description:
```
A robot walks 1 meter, turns x° left, and repeats. For how many whole-number x does it first get home after exactly 10 meters?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on angles and full turns, solved by tracking total turning and writing each turn as a fraction of a full turn. (Level 5 of 5)
Watch two ways to solve it: draw every walk that could work, then a fast fraction shortcut.
Then see why each wrong choice is tempting, and try a 9-meter variant yourself.

<chapter lines from tts.py>
```
- pinned_comment: `A robot walks 1 meter forward, turns x° left, and repeats, with x a whole number from 1 to 179. For how many values of x does it first get back to its start after exactly 10 meters? Comment your answer before you watch the solution!`
- created: `2026-11-19`, question_id: `amc_practice_amc8_mixed_template:c1-679`, posts: [].
