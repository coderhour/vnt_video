# Builder brief: 2026-12-24-two-turned-squares

Question `amc_practice_amc10_geometry_template:c2-071` (AMC 10, level 4): two side-6 squares, same center, one turned; the
overlap is an octagon of area 33. Perimeter of the union? Choices A 22, B 24, C 26, D 48, E 70. Answer **26 (C)**.
`verify.py` asserts everything below (exact, plus numeric clipping and a sampled union outline; variant 44; caption lengths).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **which is bigger / guess first**. Sign-off: "Now go try the variant again without me!"
(`<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`).
58 lines; `caption_digits: true` + `captions` map already in narration.json.
Duplicate check: nearest are `2026-11-15-sat-rotated-squares` (45-degree turn, overlap AREA) and `2026-11-30-turned-hexagon-overlap`
(overlap area); neither uses area -> perimeter or the union's outline.
meta.json description has a `CHAPTERS` placeholder line: replace it with the lines tts.py prints.

## Title + thumb hook (5 pairs considered)
1. **"Two Overlapping Squares: How Far Around? | AMC 10 Geometry" (58) + thumb "24 + 24?"** <- chosen
2. "Two Squares, One Turned: How Far Around? | AMC 10 Geometry" + "Just Add Them?"
3. "One Turned Square: The Perimeter? | AMC 10 Geometry" + "24 + 24?"
4. "Is the Star Longer Than One Square? | AMC 10 Geometry" + "Guess First!"
5. "Hidden Octagon, Area 33: Outline? | AMC 10 Geometry" + "Is It 48?"
Pair 1 beats pair 2: "overlapping squares" is what people search, and the thumb names the exact trap in numbers.

## Figure (px, y DOWN, relative to center O = (0,0); 100 px per unit; to scale, do not "tidy" it)
- Square A (fixed, green outline `#0cc281`): (300,-300), (-300,-300), (-300,300), (300,300).
- Square B (turned 11.69 degrees counterclockwise on screen, purple outline `#7b61ff`): (233,-354.5), (-354.5,-233), (-233,354.5), (354.5,233).
- Octagon corners, in order: (244.3,-300), (-30.7,-300), (-300,-244.3), (-300,30.7), (-244.3,300), (30.7,300), (300,244.3), (300,-30.7).
  All sides are equal (275 px) but it is NOT a regular octagon: never say or label "regular", never draw a 45-degree turn.
- Put O at about (520, 440): the figure spans x 165-875, y 85-795. Right panel x 960-1880 for equations. Stage above y = 860.
- Union outline = the 16-point path alternating octagon corner and square corner:
  (244.3,-300) (233,-354.5) (-30.7,-300) (-300,-300) (-300,-244.3) (-354.5,-233) (-300,30.7) (-300,300)
  (-244.3,300) (-233,354.5) (30.7,300) (300,300) (300,244.3) (354.5,233) (300,-30.7) (300,-300), close.
- One side to study = A's BOTTOM side, left to right: x = 55.7 px from (-300,300) to (-244.3,300); z = 275 px to (30.7,300);
  y = 269.3 px to (300,300). y and z are nearly equal in length but NOT equal: no equal-length tick marks on them.
- Tips: 4 of A at A's corners, e.g. corner (300,-300) with (244.3,-300), (300,-30.7); 4 of B, e.g. corner (233,-354.5)
  with (244.3,-300), (-30.7,-300). x is short: put its label outside the figure with a leader line, 48 px.
- Heights from O: to the octagon side on A's top, foot (0,-300); on A's right, foot (300,0). B's feet are those turned:
  (-60.8,-293.8) and (293.8,-60.8). Every foot is inside its octagon side.
- Colors: octagon fill light green, tips light amber, hidden pieces dashed red, outside edge thick violet.
- Any turning animation of B must end at 11.69 degrees and show no measurements while turning ("same center" stays fixed).

## Global rules
- Never show 26 as the answer (green badge, choice C lit) before `sol1-edge` line 6; chime at END of that line.
- P = 22 not before `sol1-slices` line 5. No octagon perimeter, side length 11/4 or "hidden 22" before that.
- 48 as a sum not before `sol1-edge` line 1 (the choice pills excepted). No perimeter counters or running length readouts.
- The hook's answer ("longer") is not shown before `sol1-edge` line 6. The intro shows a "?" and no numbers.
- x, y, z labels not before `sol2-tips` line 4. z = 11/4 not before `sol2-solve` line 3; 13/4 not before line 4.
- Variant: 36 not before `variant-sol` line 1, 44 not before line 3.
- Spoken = shown: each number appears during its line. KaTeX `\dfrac`, >= 48 px, rows end before x = 1880.

## Scenes (line numbers from 0)
**intro** (figure from frame 0, no numbers). L0: B turns from lying on A to its place. L1: on the left one plain square outline pulses,
on the right the union outline pulses; "?" between them ("Which outline is longer?").

**question**: question card up by ~8 s, figure at left. L0: "6" on one side of each square, center dot O. L1: octagon fills.
L2: "33" inside the octagon. L3: union outline draws itself. L4: choice pills pop on their spoken numbers. L5: name line.

**asked**: L0: octagon glows, chip "area 33". L1: a dot walks once round the union outline, chip "perimeter = ?".

**try1**: pause card, `<Countdown seconds={5}>`, question + figure + choices visible.

**sol1-center**: L0: the 8 octagon sides light up, green for those on A, purple for those on B. L1: square A alone: width 6, dashed
distances from O to all four sides, each "3". L2: the same four for B; all eight "3"s settle (keep one or two labels if crowded).

**sol1-slices**: L0: eight cuts from O to the octagon corners. L1: one slice lifts out: base bold, dashed height "3" with right-angle
mark. L2: "slice = 1/2 x base x 3". L3: slices light one by one, their bases bold, together "P". L4: "1/2 x 3 x P = 33".
L5: "3 x P = 66", then "P = 22".

**sol1-edge**: L0: both full squares, "4 x 6 = 24". L1: "24 + 24 = 48". L2: zoom on or highlight A's bottom side; its middle piece turns dashed
red. L3: the two end pieces turn violet. L4: the octagon slides in / glows so the shared side is seen. L5: all 8 square sides show a dashed
red middle, "hidden = 22". L6: dashed parts fade, only the union outline is left; "48 - 22 = 26", badge C, chime at end.
Small note while L6 holds: "each hidden piece belongs to ONE square, so subtract it once".

**sol2-tips**: L0: octagon fades to grey, tips turn amber. L1: tips numbered 1-8, right-angle marks at the square corners. L2: the picture
turns a quarter turn on screen and lands on itself. L3: mirror line through (-30.7,-300) and (30.7,300), extended to y = -380 and 380;
the picture flips across it, A and B swap (crossfade or scaleX about that line; no other axis works). L4: one enlarged tip beside the figure with
x, y (legs) and z (long side), drawn to scale.

**sol2-facts**: L0: A's bottom side, brackets x | z | y left to right, "x + z + y = 6". z is the long side of the B tip that sticks out below it: light that
tip, since all tips match. L1: square A 36, octagon 33, four A tips amber "36 - 33 = 3". L2: "tip = 1/2 xy", "4 x 1/2 xy = 2xy". L3: "2xy = 3".

**sol2-solve** (right panel, one row per step). L0: "(x + y)^2 = x^2 + y^2 + 2xy" (a small area square split into x^2, y^2, xy, xy helps).
L1: "= z^2 + 3" with x^2 + y^2 -> z^2 and 2xy -> 3 morphing. L2: "x + y = 6 - z", "(6 - z)^2 = 36 - 12z + z^2".
L3: "36 - 12z + z^2 = z^2 + 3", strike both z^2, "12z = 33", "z = 33/12 = 11/4". L4: "x + y = 6 - 11/4 = 13/4".
L5: the two legs of all eight tips glow = the whole outline; "8 x 13/4 = 26", small check, soft chime. L6: tip card: slice when the area is known.

**traps** (one card per line, figure beside it). L0 D: "24 + 24 = 48", dashed red hidden pieces still counted. L1 A: "octagon: 22". L2 B: "one square: 24".
L3: recall the intro: "26 > 24", "+2". L4 E: "48 + 22 = 70", red cross on +, "should be -".

**variant**: new figure, 60 px per unit, O = (0,0): A' half-side 300; B' (turned 14.80 degrees) (213.4,-366.7), (-366.7,-213.4),
(-213.4,366.7), (366.7,213.4); octagon (231,-300), (-39,-300), (-300,-231), (-300,39), (-231,300), (39,300), (300,231), (300,-39).
L0: side 10. L1: octagon "90", union outline "?".

**try2**: pause card, `<Countdown seconds={5}>`, variant figure and text visible.

**variant-sol**: L0: dashed height "10 / 2 = 5". L1: "1/2 x 5 x P = 90", "5 x P = 180", "P = 36". L2: "40 + 40 = 80".
L3: "80 - 36 = 44", green badge, chime at end.

**recap**: L0: sliced octagon with "area = 1/2 x distance x perimeter". L1: "outline = perimeter + perimeter - overlap's perimeter".
L2: SignOff card.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook **"24 + 24?"** in red (96 px, one line). Figure large on the right: both squares, A green and B purple outlines (thick), octagon
light green, union outline heavy. No side labels, no 33, no 26, no choices.
