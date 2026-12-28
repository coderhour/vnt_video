# Build brief: 2026-12-28-largest-x-fourth-power-12x-plus-5

Question `amc_practice_amc10_algebra_template:c6-065` (AMC 10, level 4). Answer **B = 1 + √2** (index 1). Variant (x⁴ = 24x + 32) answer **1 + √5**.
Parent: `2026-12-01-quartic-square-split` (x⁴ − 12x + 3 = 0, sum of the real roots).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (`\dfrac`),
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is the largest real number \(x\) with \(x^4=12x+5\)?"
Choices: A \(-1+\sqrt{2}\), B \(1+\sqrt{2}\), C \(1+\sqrt{3}\), D \(2+\sqrt{2}\), E \(2+\sqrt{3}\).

## What differs from the parent
- Asks for the LARGEST solution, not a sum. No `\sqrt{k}`, no Maya, no `x^4 - 12x + 3` curve crossing the x-axis.
- The bowl is `y = x^4` (bottom at the origin), the line is `y = 12x + 5` (through (0, 5), NOT through the origin). One meeting spot is at a negative x: drop the parent's "no roots for x < 0" shading.
- Solution 2 adds the same thing to both sides, and the right side is a perfect square with a = 2 (the parent needed a = 3 and root 6). No p² − q² card, no b² − 4ac test: "never zero" comes from `(x+1)^2 + 4`.
- All traps and the variant are new.

## Core figure: bowl meets line (left half, x 80-940)
Plane, y up, axes not to equal scale, so label the ticks: X(x) = 320 + 200x, Y(y) = 830 - 10.6(y + 12). Plot x from -1.2 to 3, y from -12 to 50 (px 830 to 173), clipped to the box.
Axes: x-axis at py 703, y-axis at px 320. x ticks -1, 0, 1, 2, 3; y ticks 10, 20, 30, 40.
- Bowl `y = x^4` (purple `#7b61ff`, 7 px): from (80, 681) through (320, 703) to the top edge at (852, 173).
- Line `y = 12x + 5` (green `#0cc281`, 7 px): from (80, 803) to (920, 268).
- Meeting spots: left (237, 702), right (803, 343). Never label their coordinates. The left one lies almost on the x-axis: put its ring on both curves, so it does not read as "crosses the axis".
- Test points (bowl | line): x = -1: (120, 692) 1 | (120, 777) -7. x = 0: (320, 703) 0 | (320, 650) 5. x = 2: (720, 533) 16 | (720, 395) 29. x = 5/2: (820, 289) "≈ 39" | (820, 332) 35.
  The x = 5/2 pair and the right spot are only 17 px apart in x: use a zoom inset, or put the numbers in the table and keep only dots on the figure.

## Not on screen too early
- Curves: intro and question show only the equation card. The bowl from sol1-picture L0, the line from L1, rings from L2.
- Bracket "between 2 and 2½" not before sol1-squeeze L5. No decimals 2.414 or -0.414 anywhere.
- Tick on B not before sol1-answer L3. `(2x+3)^2` not before sol2-square L6. `1 + \sqrt2` as a result in solution 2 not before sol2-solve L4.
- Variant: `(2x+6)^2` not before variant-answer L1, `1 + \sqrt5` not before L5. No graph of the variant.

## Scenes
- **intro**: frame 0 big `x^4 = 12x + 5`. L1 a number line with a "?" marker sliding right and off, never resting on a value.
- **question**: L0 name line, the full card is already up (by ~8 s). L1 highlight "largest real number". L2 choices A, B, C pulse as read. L3 D, E.
- **asked**: L0 number line with `\sqrt2` dotted between 1 and 2. L1 two unlabelled dots on a blank line, arrow to the right one, tag "largest = farthest right".
- **try1**: pause, card stays.
- **sol1-picture**: L0 left side `x^4` glows, bowl draws. L1 right side `12x + 5` glows, line draws through (0, 5). L2 rings on the two meeting spots, no values. L3 a dashed grey line sweeps across the bowl, tag "at most 2 spots".
- **sol1-squeeze**: right panel table "x | bowl | line | on top", one row per test point.
  L0 `-1 | 1 | -7`, bowl. L1 `0 | 0 | 5`, line. L2 bracket on the x-axis from -1 to 0, "spot 1". L3 `2 | 16 | 29`, line.
  L4 `(5/2)^4 = \dfrac{625}{16} \approx 39 | 35`, bowl. L5 bracket from 2 to 2½, "spot 2", row `2 < x < 2\tfrac12`.
- **sol1-answer**: L0 `\left(\dfrac32\right)^2 = \dfrac94`, also written 2¼. L1 `2 < 2\tfrac14 < 3`, so `\sqrt2 < 1\tfrac12 < \sqrt3`.
  L2 choices beside the window 2 to 2½: A crossed (`< 1`), then C, D, E crossed (C `1 + \sqrt3 > 2\tfrac12`, D and E `> 3`). L3 tick on B, chime.
- **sol2-square**: rows on a wide panel, figure gone. L0 `x^4 = (x^2)^2`. L1 `(x^2 + a)^2 = x^4 + 2a\,x^2 + a^2`. L2 a balance: the same block lands on both sides; "x⁴ + ▢ = 12x + 5 + ▢".
  L3 a = 1: `(x^2+1)^2 = 2x^2 + 12x + 6`, the added `2x^2 + 1` in amber on both sides. L4 `2(x+3)^2 = 2x^2 + 12x + 18`, 6 and 18 red, cross.
  L5 a = 2: added `4x^2 + 4` in amber on both sides. L6 `4x^2 + 12x + 9 = (2x+3)^2`, green tick.
- **sol2-split**: L0 `(x^2+2)^2 = (2x+3)^2`. L1 fork: "equal" and "opposites", small example `3^2 = (-3)^2`. L2 `x^2 + 2 = -(2x+3) = -2x - 3`. L3 `x^2 + 2x + 5 = 0`.
  L4 `x^2 + 2x + 1 + 4 = (x+1)^2 + 4 \ge 4`; the branch fades, stamp "no real x".
- **sol2-solve**: L0 the "equal" branch `x^2 + 2 = 2x + 3`. L1 `x^2 - 2x = 1`. L2 `x^2 - 2x + 1 = 2`, then `(x-1)^2 = 2`. L3 `x - 1 = \sqrt2` or `-\sqrt2`. L4 `x = 1 + \sqrt2` boxed, tick on B, chime; `1 - \sqrt2` grey, tag "smaller".
  L5 strategy card "Need it exact? A square on each side."
- **traps**: one card per choice, the slip in red beside the correct row.
  L0 A: `x^2 + 2x = 1`, `(x+1)^2 = 2`, larger x `-1 + \sqrt2`. L1 C: `x^2 - 2x + 1 = 1 + 1 + 1`, `(x-1)^2 = 3`.
  L2 D: `(x-2)^2 = 2`. L3 `(x-2)^2 = x^2 - 4x + 4`, -4x against -2x. L4 E: `(x-2)^2 = 3`, tags "slip C + slip D".
- **variant**: card `x^4 = 24x + 32`, "largest real x = ?". **try2**: pause, card stays.
- **variant-answer**: L0 `4x^2 + 4` lands on both sides, left `(x^2+2)^2`. L1 `4x^2 + 24x + 36 = (2x+6)^2`. L2 `x^2 + 2 = -2x - 6`, then `x^2 + 2x + 8 = 0`. L3 `(x+1)^2 + 7`, faded.
  L4 `x^2 + 2 = 2x + 6`, `x^2 - 2x = 4`, `(x-1)^2 = 5`. L5 `x = 1 + \sqrt5` boxed, chime.
- **recap**: L0 `(x^2+2)^2 = (2x+3)^2`, both sides boxed. L1 fork icon "equal / opposites". L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A -1+√2: sign of 2x flipped · C 1+√3: 1 added twice on the right · D 2+√2: (x − 2)² in place of (x − 1)² · E 2+√3: the C and D slips together.
The bank gives no reasons for the wrong choices, so all four stay worded as "what you'd get by / if".

## Thumb
Chip "AMC 10 Practice", hook **"How Far Right?"** ("Right?" red). Figure: bowl and line, big, a "?" badge on the right meeting spot, no tick values, no equation rows, no choices.

## As built
Left half: the plane (bowl, line, rings, test dots, brackets). Right: equation rows / table. Question card + choices (2 columns) stay on `asked` and `try1`.
sol1-answer shows the mixed numbers as text (1½, 2¼); chips A-E with a cross each (A: `< 1`, C/D/E: `> 2½`) then the tick on B. sol2 scenes are full-width rows (a = 1 block fades when a = 2 starts).
Traps are four cards A, C, D (two lines), E. Thumb: "How Far Right?", bowl + line, "?" on the right meeting spot.
After review: on `asked` the numbered line leaves before the two blank dots come; the window tag `2 < x < 2½` stays on sol1-answer; the -1 tick label sits above the axis;
the a = 1 rows stay until "grow" in the a = 2 line; trap rows A and C start at "what you'd get" so each stays 2 s; trap D also shows `x = 2 + \sqrt2`.
