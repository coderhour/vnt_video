# Builder brief: 2026-12-25-chords-through-one-dot

Question `amc_practice_amc10_mock_test_template:c1-223` (AMC 10, level 4).
Prompt: Point \(P\) is \(12\) units from the center of a circle with radius \(13\). How many chords of the circle pass through \(P\) and have a whole-number length?
Choices: A 15, B 16, C 17, D 30, **E 32 (correct)**. Variant: radius 6, P 4 from the center → **7** (the shortest chord √80 isn't whole, so it isn't counted).
Core trick: chord lengths through P run from 10 (perpendicular to OP) to 26 (diameter); every length in between happens on two mirror tilts, so 2 · 15 + 2 = 32.

`verify.py` asserts every number and coordinate below. `L0` = first line of a scene. Hook pattern: **guess first** (assigned): length 11 or length 26, answered in `sol1-turn` L6.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
App-first: keep `"mp4": "pending"`, do not render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.

Title + thumb pairs considered:
1. **"One Dot, How Many Chords? | AMC 10 Circle Geometry" + "Count Them All!"** (chosen)
2. "Spin a Chord Through One Dot | AMC 10 Circle Geometry" + "Think it's 17?"
3. "Which Length Shows Up Twice? | AMC 10 Geometry" + "11 or 26?"
4. "Think It's 17 Chords? Look Again! | AMC 10 Circles" + "Mirror twins!"
5. "Radius 13, Point P at 12 | AMC 10 Circle Problem" + "Whole or not?"
#1 beats #2: it is the question itself, it reads alone in 24 characters, and the thumb hook dares the viewer to count without ruling out the 17 trap.

## Figure (maths units, y UP, equal scales; draw everything from the formula)
Center O (0, 0), radius 13, P (12, 0). Chord at tilt t (degrees from the line OP): u = (cos t, sin t); its ends are the two solutions of |P + s·u| = 13.
Distance to the center d = 12·|sin t|, length = 2√(169 − d²), foot of the perpendicular (= midpoint of the chord) F = (12 sin² t, −12 sin t cos t).
Screen: 25 px/unit, O at (420, 480): P (720, 480), rim's right end (745, 480); the circle spans x 95–745, y 155–805. Panel x 860–1880.
P is only 25 px from the rim: P's dot radius ≤ 9 px, its label OUTSIDE the circle on the right (about x 775, y 480, with a white halo). While the flat chord is shown move the label to (775, 430).

| pose | tilt | right-hand end (short piece) | left-hand end | F |
|---|---|---|---|---|
| **upright** | 90° | (12, 5) | (12, −5) | (12, 0) = P |
| **neutral** (not whole, about 23.07) | 30° | (12.99, 0.57) | (−6.99, −10.96) | (3, −5.20) |
| **steep** (not whole) | 50° | (12.95, 1.13) | (1.13, −12.95) | (7.04, −5.91) |
| **twelve** | 73.95° | (12.74, 2.58) | (9.42, −8.95) | (11.08, −3.19) |
| **flat** | 0° | (13, 0) | (−13, 0) | O |

Whole-length tilts: sin t = √(169 − L²/4) / 12 (11 → 78.99°, 12 → 73.95°, 16 → 58.64°, 20 → 43.81°, 24 → 24.62°, 25 → 17.31°); the mirror twin is −t. Neighbours are at least 3.4° apart, so thin lines stay separate at the far rim.
**The turn** always goes one way, clockwise on screen: tilt 90° → 0° → −90°. The top end tips right and over. A chord at −90° IS the chord at 90°: never count it again.
**Length gauge** (panel, `sol1-turn` on): horizontal number line, x 900–1840, ticks at whole numbers 10–26, marker driven by the live length. Ticks alone are thin; number labels 10, 11, 12, 25, 26 (≥ 48 px, 11 and 25 one row lower so nothing overlaps).

**Variant**: O (0, 0), radius 6, P (4, 0), 54 px/unit, O at (420, 480): P (636, 480), circle x 96–744, y 156–804. Tilts 9 → ±82.82°, 10 → ±56.01°, 11 → ±36.83°, 12 → 0°. Upright half chord √20.

Colours: circle ink #333, P and the moving chord purple #7b61ff, mirror twin green #0cc281, radius grey, distance to the center orange dashed, traps #ef4343, correct #21c45d. All maths ≥ 48 px, `\dfrac` not `\frac`, doubled backslashes in JS strings, stage above y ≈ 860.

## Global rules: never show X before line Y
- No live length number next to the moving chord before `sol1-turn`. The intro shows only the two guess chips "11" and "26".
- 26 as the longest: not before `sol1-long` L1. 10 as the shortest: not before `sol1-short` L5. "Shortest" label: not on the upright chord before `sol1-short` L3.
- No upright pose held before `sol1-short` L3, no flat pose before `sol1-long` L0. Before that, sweeps stay between tilts 65° and 15° (or their mirror); in the intro cut between the two sides, don't sweep through flat.
- "×2" / twins: not before `sol1-turn` L3–L4. 15: not before `sol1-count` L0; 30: L1; 32 and the E highlight: L2. (The plain choice row is fine earlier.)
- The gauge's marker may pass ticks; never add a running total of chords before `sol1-count`.
- Products and 25 for the pieces: not before `sol2` L1 / L5.
- Variant: no √80, "just under 9", nor whole-length list before `variant-sol` L2–L3; 7 only at L5. In `variant` and `try2` show one neutral chord (tilt 30°).
- Captions own y > 860.

## Scenes
**intro** (≤ 8 s) L0: circle, P and the chord in motion from frame 0, tilting 60° → 20° → 60°. No other numbers. L1: chips "11" and "26" with "Which one shows up more?" pop in the panel.
**question** L0: full prompt card in the panel from the first frame; radius 13 (drawn up-left from O, label 13) and segment OP with label 12 below it. L1: chord through P highlights, "whole-number length" marked in the prompt. L2: choice row lights up as read. L3: name line, nothing new.
**asked** L0: the chord's two ends on the rim pulse, then P pulses; a grey chord that misses P gets a small cross. L1: chord turns inside the allowed sweep, leaving 3–4 faint ghosts. L2: goal chip "how many tilts → whole length?".
**try1**: `<Countdown seconds={5}>`, neutral pose, prompt and choices visible.

**sol1-long** L0: flat chord draws through O and P, label "longest". L1: two radii glow one after the other, "13 + 13 = 26". L2: chord goes to the neutral pose; dashed perpendicular from O to F with a right-angle mark, equal ticks on both halves, F dot. L3: triangle O–F–left end fills; sides labelled "13" (radius), "½ chord", "distance". L4: panel "distance² + (½ chord)² = 13²"; then the chord turns 30° → 18° with the live triangle: distance shrinks (down arrow), ½ chord grows (up arrow). No values.
**sol1-short** L0: steep pose, distance glows, "farthest = ?". L1: SECOND triangle O–F–P fills in a different tint (right angle at F), side OP labelled 12, leg = distance; fade the radius triangle so only one triangle is on screen. L2: panel "leg ≤ longest side", "distance ≤ 12". L3: chord turns up to upright, F slides onto P, triangle squashes flat, right-angle mark at P, label "shortest". L4: triangle O–P–(12, 5): legs 12 and "½ chord", hypotenuse 13; row "(½ chord)² = 169 − 144 = 25", with 13² = 169 and 12² = 144 shown above it. L5: "½ chord = 5", then "5 + 5 = 10".
**sol1-turn** gauge appears. L0: marker at 10, chord starts tipping. L1: smooth turn 90° → 0° across the line, marker glides 10 → 26, distance to the center dashed and shrinking. L2: replay fast; ticks 11, 12, … 25 flash as the marker passes and each leaves a thin purple ghost chord. L3: chord goes on 0° → −90°, marker glides back 26 → 10. L4: dim the ghosts; show only the pair at ±73.95° (length 12) in purple and green with the mirror line OP dashed, labels "12" and "12". L5: upright and flat chords glow in turn, "×1" on gauge ticks 10 and 26, "×2" bracket over 11–25. L6: intro chips return: "11 → 2 chords", "26 → 1 chord"; pair at ±78.99° against the flat chord.
**sol1-count** L0: gauge ticks 1–25 as a strip, the first 10 cross out, "25 − 10 = 15 lengths" (label "11 to 25"). L1: "15 × 2 = 30", the 15 purple and 15 green thin chords fan in one at a time. L2: upright and flat join in ink, "30 + 1 + 1 = 32", Answer badge "E · 32", chime at the END of the line.

**sol2** clean figure. L0: pose twelve, short piece orange, long piece purple. L1: flat chord; pieces labelled "13 − 12 = 1" and "13 + 12 = 25" with leader lines (the piece of 1 is only 25 px: use a small zoom ring around P). L2: panel "piece × piece = same number". L3: inset "any circle" replaces the main figure (radius 260 px): chord ends at circle angles A 150°, B −15°, C 75°, D −110°; AB and CD cross at (−0.001, 0.142) × radius. Join A–C and D–B; triangles PAC and PDB tint; equal arcs at A and D (both 45°, they open onto the same arc BC, which is highlighted, "same arc BC → same angle") and the equal angles at P. L4: rows "PA / PD = PC / PB", then "PA × PB = PC × PD". L5: main figure back, "1 × 25 = 25", then "short piece × long piece = 25". L6: table, one row at a time: "5 + 5 = 10", "4 + 6.25 = 10.25", "2 + 12.5 = 14.5", "1 + 25 = 26", each with its product 25; note "bigger gap → bigger total". L7: pose twelve and its mirror twin, the short orange pieces pointing up-right and down-right. L8: upright (5 and 5) and flat (1 and 25). L9: "2 × 15 + 2 = 32 ✓". L10: compare card "Turn the chord → see every length once and its mirror" / "Two pieces → you know both pieces of one chord".

**traps** one red card at a time on the right, the ±73.95° pair on the left.
- L0, C: "10, 11, …, 26 → 26 − 10 + 1 = 17 lengths". L1: the length-12 pair flashes: "one length, two chords".
- L2, A: "11, …, 25 once each → 15".
- L3, B: "11, …, 26 once each → 16", 10 struck out.
- L4, D: "15 × 2 = 30", upright and flat chords pulse in red: "+ 2 missing".

**variant** L0: variant figure, 6 on a radius, 4 on OP. L1: full text card: "Point P is 4 units from the center of a circle with radius 6. How many chords of the circle pass through P and have a whole-number length?"; "shortest" gets a small warning mark, no value.
**try2**: `<Countdown seconds={5}>`, figure and text visible.
**variant-sol** L0: flat chord, "6 + 6 = 12". L1: upright chord with its triangle, "(½ chord)² = 36 − 16 = 20". L2: "chord² = 2² × 20 = 4 × 20 = 80". L3: "9² = 81 > 80", "shortest = √80 ≈ 8.94", cross on it; gauge from 8.94 to 12 with whole ticks 9–12. L4: pairs at 9, 10, 11 draw one after another, "3 × 2 = 6". L5: diameter glows, "6 + 1 = 7", Answer badge "7", chime at the end.
**recap** main figure. L0: slow turn with the gauge, "×2" bracket on the in-between lengths. L1: "×1" on both ends, note "only if whole". L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Count" / "Them All!" at 96 px or more, "All!" in red #ef4343 (never put 17 on the thumb). Figure: the thick circle, a big P dot near the right rim, and five chords through it at tilts 90°, 50°, 0°, −50° and 20°, thick, one purple, the others lighter. No 32, no 10 or 26, no choices, no captions.
