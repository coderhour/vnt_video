# Builder brief: 2026-11-15-sat-rotated-squares

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_geometry_trig_template:c2-6835). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a bare noun on screen;
"digital SAT" in narration is fine. Choices lettered A–D. Viewers are teens 14–17: same Vantee style, slightly less babyish visuals.
Model video for structure and components: `2026-11-13-sat-parabola-line`.

## THE ANSWER LEAK (most important)
The answer is the octagon's area, 200√2 − 200 ≈ 82.84 (choice C). Until sol1c line 6 ("...That's C!"):
- No area readout, no "≈ 83", no decimal of any choice, no highlighted/ticked choice.
- No 1-ft grid or unit squares behind the figure (a kid could count ≈ 83). Plain background; the only labels allowed are "10 ft" on the
  sides (from the question) and "45°".
- No measured lengths 5√2, d, 10√2 − 10 before sol1b introduces them (they are fine from sol1b on: they are steps, not the answer).
- sol1c line 5 shows 300 − 200√2 (= choice A). Don't make it look like a result: label it "4 corners", grey, with a "don't stop!" tag.
- Thumb: the star figure with the octagon shaded, NO numbers except an optional "10 ft", no grid, no choice row.
  Hook "Covered by both?" (or "Find the overlap"). Chip "SAT Math Practice".
- Desmos decimals (≈ 17, 31, 83, 91) appear only in sol3 and traps, after the reveal.

## Figure (exact, checked in verify.py; feet, centre at origin, maths y up)
- Flat stone F: square |x| ≤ 5, |y| ≤ 5, corners (±5, ±5). Colour violet #7b61ff (stroke + light fill).
- Turned stone T: square |x| + |y| ≤ 5√2, corners (7.0711, 0), (0, 7.0711), (−7.0711, 0), (0, −7.0711). Colour green #0cc281.
  (Same size as F: side 10, turned 45°. Its diagonals lie on the axes.)
- Overlap: REGULAR octagon, corners (±5, ±2.0711) and (±2.0711, ±5), going round:
  (5, −2.0711) (5, 2.0711) (2.0711, 5) (−2.0711, 5) (−5, 2.0711) (−5, −2.0711) (−2.0711, −5) (2.0711, −5). Fill gold/amber, the hero shape.
  All 8 sides = 10√2 − 10 ≈ 4.142, all 8 at distance 5 from the centre. It must LOOK regular: same px scale on x and y.
- Tip triangle of T (right one, used in sol1): (7.0711, 0), (5, 2.0711), (5, −2.0711). Right angle at the tip (7.0711, 0); the cut is the
  segment on x = 5; height d = 2.0711 from the tip to (5, 0). Its legs are d√2 ≈ 2.929 (NOT d). The 4 tips: right, top, left, bottom.
- Corner triangle of F (used in sol3): top-right (5, 5), (5, 2.0711), (2.0711, 5); legs 2.929 ("almost three"), area ≈ 4.29.
- Suggested mapping: 44 px per foot, figure centre ≈ (520, 500) on 1920×1080 (T spans ±311 px → y 189..811). Equation rows (KaTeX, ≥ 48 px)
  on a right panel x ≥ 1000. Keep the stage above y ≈ 860 (captions).
- Variant figure: F as above; turned stone V: |x| + |y| ≤ 6, corners (±6, 0), (0, ±6), diagonals 12. Overlap octagon corners (±5, ±1),
  (±1, ±5). This octagon is NOT regular (sides 2 on F's edges, 4√2 ≈ 5.66 on V's): never call it regular. Tip triangle (6,0),(5,1),(5,−1),
  height 1, area 1. Same leak rule: no area / no "68" before variant-sol line 5.
  V is SMALLER than F (side 6√2 ≈ 8.49): draw it smaller; narration says "smaller".

## Scenes (key visuals per line)
- intro: figure from frame 0: F and T draw themselves (T rotating from 0° to 45° on L1 is nice), forming the 8-pointed star; L2 the
  octagon fills gold and pulses. No numbers.
- question: full prompt card (top right) + 4 choices by ~8 s: A 300 − 200√2, B 800√2 − 1100, C 200√2 − 200, D 100√2 − 50 (KaTeX).
  Figure stays left with "10 ft" labels on one side of each stone and a "45°" arc between a side of F and a side of T. L5 highlights A, B;
  L6 C, D (neutral highlight, all four the same colour).
- asked: L1 F violet / T green labels "flat stone" / "turned stone", octagon gold. L2 "area of overlap = ?" chip; highlight "covered by both
  stones" in the prompt.
- try1: PauseCard, Countdown seconds=5, question + figure still visible.
- sol1: L1 T highlighted, row "T: 10 × 10 = 100". L2 the 4 tips of T (outside F) flash red; row "overlap = 100 − 4 × (tip triangle)".
- sol1b: L1 dashed line centre → (5, 0) labelled "5" (half of 10). L2 dashed T diagonal along the x-axis from (−7.07,0) to (7.07,0),
  row "diagonal = √(10² + 10²) = 10√2", then half "centre → tip = 5√2". L3 bracket from (5,0) to (7.07,0) labelled "d = 5√2 − 5".
- sol1c: zoom into the right tip triangle. L1 right-angle mark at the tip, two equal tick marks on its two sides. L2 draw the height from
  the tip to (5,0) labelled "d"; mark it splitting into two small 45-45-90 halves (45° marks at the tip halves); each half of the cut
  labelled "d", whole cut "2d". L3 row "area = ½ · 2d · d = d²". L4 row "d² = (5√2 − 5)² = 50 − 50√2 + 25 = 75 − 50√2". L5 row
  "4 corners: 300 − 200√2" (grey, "don't stop!" tag; see leak). L6 row "100 − (300 − 200√2) = 200√2 − 200", Answer chip C, chime at END of line.
- sol2: L1 octagon alone. L2 dashed perpendiculars from the centre to each of the 8 sides, each "5". L3 all 8 sides get the same tick
  mark; label one "2d = 10√2 − 10". L4 8 spokes centre → corners, slices alternate two golds (pizza). L5 one slice highlighted, base
  "10√2 − 10", height "5"; row "½ · 5 · (10√2 − 10)". L6 rows "= 25√2 − 25", "× 8 = 200√2 − 200" ✓. L7 tip card "same distance to every
  side → slice it".
- sol3: draw OUR OWN calculator-style panel (white card, expression list on the left, graph on the right; no Desmos logo/screenshot).
  L2 expressions "max(|x|, |y|) ≤ 5" and "|x| + |y| ≤ 5√2", two shadings, overlap darker. L3 F's 4 corner triangles outlined; point
  (5, 2.07) shown, leg bracket "≈ 2.93 (almost 3)". L4 rows "each ≈ 4", "4 corners ≈ 17", "overlap ≈ 100 − 17 = 83". L5 expression list
  entries "300 − 200√2 ≈ 17", "800√2 − 1100 ≈ 31", "200√2 − 200 ≈ 83", "100√2 − 50 ≈ 91" (integers shown, matching the voice); C ticked.
- traps: L1–L3 circle of radius 5 drawn inside the octagon (it touches all 8 sides), row "25π ≈ 79", L3 "overlap > circle", number line 0…100 with A 17, B 31
  red-crossed below 79, C 83 and D 91 above. L4 card A: the 4 tips alone, "300 − 200√2 = just the corners". L5–L6 card B: widths 10√2
  (T, tip to tip) vs 10 (F) bracket, difference "10√2 − 10" shared by two opposite tips → "÷ 2 = d"; small text "B: 100 − 4(10√2 − 10)²".
  L7–L8 card D: tip triangle with "d" wrongly on a leg (red ✗, "d²/2"), then corrected: legs "d√2", height "d", area "d²" (green ✓);
  small text "D: 100 − 4 · d²/2".
- variant: prompt card "Flat stone: 10 ft side. Turned stone: diagonals 12 ft. Same centre, turned 45°. Area covered by both = ?" with the
  variant figure (no numbers except "10 ft" and "12 ft" on a diagonal). try2: PauseCard seconds=5.
- variant-sol: L1 row "area = diagonal² ÷ 2". L2 "144 ÷ 2 = 72". L3 brackets "6" (centre → tip) and "5" (centre → F side), "d = 1".
  L4 "each corner = 1² = 1". L5 "72 − 4 = 68" Answer chip, chime at end. L6 small "70? use d², not d²/2 · 56? halve the difference".
- recap: 3 rule rows (KaTeX where useful: "whole − pieces", "height d → area d²", "equal distance → slice"), then
  `<SignOff start={at(scene, 3, 0.1)} text="Spot the hidden octagon!" />` on the last line.

## Watch out
- "d" is a spoken letter: check the TTS says "dee" (not "the"). If it slips, reword that line minimally (e.g. "the length d") and report it.
- question L5/L6 start with "A:" / "C:": if TTS swallows the letters, reword to "Choice A, …" and report it.
- Direction words: the tip used in sol1 is the RIGHT tip (+x); keep it on the right in the zoom.

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, short.challenge 10). Replace the literal "CHAPTERS" line in its
description with the tts.py chapter list. Leave no "status". Fill the short's title/description/tags later (math-short skill).
