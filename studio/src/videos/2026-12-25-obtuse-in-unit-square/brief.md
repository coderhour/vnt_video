# Builder brief: 2026-12-25-obtuse-in-unit-square

Question: `amc_practice_amc10_mock_test_template:c1-443` (AMC 10, level 4).
Prompt: Two numbers \(x\) and \(y\) are chosen at random between \(0\) and \(1\). What is the probability that \(x\), \(y\) and \(1\) are the side lengths of an obtuse triangle?
Core trick: plot (x, y) in the unit square; x + y > 1 (triangle) and x² + y² < 1 (obtuse) = quarter circle minus triangle.

Answer **π/4 − 1/2 (choice B)**. Choices: A 1 − π/4, B π/4 − 1/2, C 1/2, D π/2 − 1, E π/4. Variant (third side 3/2): **1/8**.
Hook pattern: **which is bigger / guess first** (obtuse vs acute; paid off in traps L1). Contract: `narration.json` + `verify.py`.
Lines are 0-based (L0 = first line of a scene). Captions use digits (`caption_digits`) plus the overrides in `captions`.

## Global look
- **Map** (main figure): unit square, y goes UP. Side 640 px, X = 180 + 640x, Y = 800 − 640y. Axis names "x" and "y", ticks 0 and 1. Right panel for equations and the hinge: x 960–1800, rows from y = 170.
- **Curve**: circle centre (0,0) = the bottom left corner, radius 640 px, from (1,0) to (0,1). Draw a true arc. **Line** x + y = 1 from (1,0) to (0,1).
- Regions: under the line = grey "no triangle"; between line and arc = green #0cc281 "obtuse"; outside the arc (top right corner) = purple #7b61ff "acute". Use one solid tint per region, never stacked transparent layers. Red only on trap cards.
- **Triangle figures**: base = side 1 from (0,0) to (1,0), side x from the left end, side y from the right end.
  Obtuse one: x = 1/2, y = 3/4, apex (0.344, 0.363). Acute one: x = 0.9, y = 0.85, apex (0.544, 0.717). Same scale for both, never stretched.
- Sample dot everywhere: (1/2, 3/4). It is inside the arc (distance √13/4 ≈ 0.90) and above the line.
- Maths >= 48 px, `\dfrac`. Stage above y = 860. No decimals on screen.

## Never show X before Y
- The square: not before sol1-map L0 (it is the key idea). Intro, question, asked and try1 use triangle figures only.
- The line x + y = 1: not before sol1-triangle L2. The arc: not before sol1-circle L3 (the edge fills in on L4).
- The green slice: not before sol1-answer L0. π/4 − 1/2, or a highlighted choice B: not before sol1-answer L3 (the plain choice row is fine).
- The percents, or any sign that obtuse wins the guess: not before traps L1.
- Variant: no line, corner or 1/8 before variant-answer; no statement that test 2 always passes before L4.

## Scenes
- **intro** (frame 0: both triangle figures side by side, base labelled 1, the other sides x and y, no numbers for x and y). L1 "Obtuse" chip under the left one, "Acute" chip under the right one, a "?" between them. Equal size and weight: no hint.
- **question**: full prompt card up from L0. L1 highlight "x and y" and "between 0 and 1"; two sliders from 0 to 1 with a dot each. L2 Mark sweep on "obtuse triangle"; choice row A–E appears.
- **asked**: L0 the two sliders move one after the other to different spots. L1 the obtuse figure with its top angle arc and "> 90°", next to a square-corner mark for comparison. L2 two empty check boxes: "1. a triangle", "2. obtuse"; they stay as chips on top through sol1.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-map**: L0 empty square draws, axis names appear. L1 dashed lines from 1/2 on the x axis and 3/4 on the y axis meet at the dot. L2 seeded dots scatter evenly, then fade into a flat pale fill; sides labelled 1, "area = 1 × 1 = 1". L3 row "probability = winning area".
- **sol1-triangle**: L0 chip 1 glows; right panel shows the base of length 1 with "x < 1, y < 1". L1 on the panel, sides of 0.3 and 0.4 (unlabelled) swing down from the two ends of the base and leave a gap; row `x+y>1`.
  L2 the line draws with its label `x+y=1`; the part below turns grey, "too short". L3 the part above keeps a pale tint, `\dfrac12`; our dot is in it.
- **sol1-hinge** (panel large, map small in the corner): L0 the triangle figure with the angle opposite side 1 marked. L1 a hinge with arms x and y (1/2 and 3/4) at exactly 90°, square-corner mark.
  L2 dashed gap line, row `\text{gap}^2=x^2+y^2`. L3 the arms (fixed lengths) open to about 104° until the ends are exactly 1 apart; the angle arc grows, "wider than 90°". L4 rows `1^2=1`, then `x^2+y^2<1`.
  L5 `\left(\dfrac12\right)^2+\left(\dfrac34\right)^2=\dfrac14+\dfrac9{16}`, in-between row `\dfrac4{16}+\dfrac9{16}=\dfrac{13}{16}<1`, green check.
- **sol1-circle** (back to the map): L0 segment from (0,0) to the dot. L1 legs drawn: x along the bottom to (1/2,0), y straight up to the dot, square-corner mark at (1/2,0). L2 row `x^2+y^2=\text{distance}^2`. L3 a radius-1 segment from (0,0) sweeps from the x axis to the y axis, tracing the arc.
  L4 (**aha beat**) the quarter circle fills; radius label 1.
- **sol1-answer**: L0 the grey triangle and the quarter circle overlap; the slice between line and arc turns green; both chips get checks. L1 faint full circle flashes, `\pi\cdot1^2=\pi`, then `\dfrac{\pi}4`. L2 grey triangle with legs 1 and 1, `\dfrac12\cdot1\cdot1=\dfrac12`; both ends of the line pulse on the arc.
  L3 `\dfrac{\pi}4-\dfrac12`, choice B green, chime at the END of the line.
- **sol2-four**: new centred figure, circle centre (520, 480), radius 320 px. L0 the quarter picture turns by 90° three times around the shared corner, one copy at a time. L1 the circle outline glows, `\pi`. L2 the tilted square with corners at right, top, left and bottom glows, `4\times\dfrac12=2`.
  L3 four green slices, `\pi-2`. L4 one slice stays bright, `\dfrac{\pi-2}4=\dfrac{\pi}4-\dfrac24=\dfrac{\pi}4-\dfrac12` (chime at END). L5 two cards: "Four copies" / "Cut and subtract".
- **traps** (red cards, the map on each): L0 A: corner outside the arc in purple, `1-\dfrac{\pi}4`, a small acute figure. L1 map with all three regions: 50% no triangle, 29% obtuse, 21% acute ("about"); the intro's "Obtuse" chip gets the check.
  L2 C: everything above the line, `\dfrac12`. L3 D: `2\left(\dfrac{\pi}4-\dfrac12\right)=\dfrac{\pi}2-1`. L4 on the map, mirror line y = x dashed; the dot (1/2, 3/4) flips to (3/4, 1/2), both inside the slice. L5 E: whole quarter circle, `\dfrac{\pi}4`, the part under the line hatched red, "too short".
- **variant**: prompt card "Two numbers x and y are chosen at random between 0 and 1. What is the probability that x, y and `\tfrac32` are the side lengths of an obtuse triangle?"; `\tfrac32` marked as changed.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-answer** (map, side 640): L0 `x+y>\dfrac32`, line from (1,1/2) to (1/2,1). L1 dot (1,1/2) with `1+\dfrac12=\dfrac32`, then dot (1/2,1). L2 corner triangle (1,1/2), (1,1), (1/2,1) outlined, legs `1-\dfrac12=\dfrac12`. L3 `x^2+y^2<\left(\dfrac32\right)^2=\dfrac94`.
  L4 `x^2+y^2<1+1=2`, `2<\dfrac94=2\tfrac14`; the radius-3/2 arc passes just outside the corner (1,1), distance √2 (keep the map small enough to show it). L5 corner fills green, `\dfrac12\cdot\dfrac12\cdot\dfrac12=\dfrac18`, chime at END.
- **recap**: L0 the final map with the green slice, `\dfrac{\pi}4-\dfrac12`. L1 card `x+y>1` "triangle", `x^2+y^2<1` "obtuse", headed "longest side 1". L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Two Random Sides"** ("Sides" in red). Figure: the obtuse and the acute triangle on one shared base labelled 1, big, sides x and y on each, a "?" at both top corners. No square, no arc, no fraction, no choice row.

## Title / thumb pairs considered
1. **"Obtuse or Acute: Which Is Likelier? | AMC 10 Probability" + "Two Random Sides"** (chosen)
2. "Sides x, y and 1: Obtuse Odds? | AMC 10 Probability" + "Pick Two Numbers"
3. "Can You Find the Odds of Obtuse? | AMC 10 Probability" + "Sides at Random"
4. "Random Triangle: How Often Obtuse? | AMC 10 Probability" + "Side 1, Then Luck"
5. "It Looks Easy: x, y, 1 and Obtuse | AMC 10 Probability" + "Two Random Sides"
#1 beats #4: it gives the viewer two choices to guess between, and #4 is close to the published "Random Triangle, Perimeter at Most 2".
Query test: "AMC 10 geometric probability", "probability random numbers obtuse triangle", "unit square probability triangle": the key words are in the title or the first 3 description lines.
