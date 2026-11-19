# Builder brief: 2026-11-18-hexagon-midpoint-triangles

Question `amc_practice_amc8_counting_template:c1-568`. Answer **C = 214**. Variant answer **274**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). `captions` in narration.json overrides the caption text
for number-heavy lines (digits on screen); use them.

Choices (letters fixed): A 208, B 212, C 214, D 216, E 220.
Hook pattern: trap-first (the trap = "every 3 dots make a triangle" → 220).

## Global rules
- Never show 214 before `sol1-flat` L6. Never show 274 (or 286 − 12 as a finished result) before `variant-answer` L6.
  No running counter that sweeps through choice values (208–220).
- Off-scale: not needed. Nothing can be measured for the answer; keep the hexagon REGULAR (the edge and opposite-pair
  arguments rely on it).
- No corner letters on screen (the narration never names them). The letters below are for this brief only.
- Words: the narration says "midpoint" (on screen too), "corner", "flat group" (= 3 dots on one line).
- Colors: dots dark `#333333`; corners vs midpoints get a type color only in `sol2` (corners primary `#0cc281`, midpoints
  purple `#7b61ff`). Flat groups = red `#ef4343` (a thick red line through the 3 dots + red dots). Real triangles drawn
  with a light primary fill.
- Stage above y ≈ 860; math ≥ 48 px; `\dfrac` if any fraction; long rows must end before x ≈ 1880.

## Figure (bank SVG scaled; flat top and bottom like the bank)
Bank SVG viewBox 220×210, center (110,105), R = 80. Video version: center (600, 450), R = 300 (left half; right half = math panel).
Corners (angle 0°, 60°, … going counter-clockwise on screen, y down):
A (900, 450), B (750, 190.2), C (450, 190.2), D (300, 450), E (450, 709.8), F (750, 709.8).
Midpoints: AB (825, 320.1), BC (600, 190.2), CD (375, 320.1), DE (375, 579.9), EF (600, 709.8), FA (825, 579.9).
Hexagon outline stroke 4 px `#333`, dots r ≈ 14. Top side = BC, bottom side = EF (horizontal); the other four are "slanted".
For the variant add the center dot O (600, 450).
If a scene needs the figure smaller (e.g. the trap cards), scale the same coordinates.

## intro (1 line, chapter "The question" at 0:00) — figure on screen from frame 0
- L0: the 12-dot hexagon, big. On "make a triangle" a triangle B–(mid CD)–F draws in (primary). On "Not if they line up!"
  the three dots of side AB (A, mid AB, B) flash red with a red line through them and a small "?" / "flat!" tag.
  Numbers: 12 (optional chip "12 dots"); no others.

## question (4 lines) — full question card up by ~8 s
- Right panel card "Question": "The figure shows the 6 corners of a regular hexagon and the midpoints of its 6 sides.
  How many triangles have all three vertices among these 12 points?"
- L0: the 6 corners pulse once. Numbers: 6.
- L1: the 6 midpoints pulse once; chip "12 dots". Numbers: 6, 12.
- L2: Mark-sweep "How many triangles". No numbers.
- L3: Choices row A–E: 208, 212, 214, 216, 220 (all visible by poster time; poster ≈ 1 s into L3).

## asked (3 lines)
- L0: `"Hi, I'm Vantee."` (shared name clip). Keep the question card.
- L1: triangle B–(mid CD)–F fills (primary) with a green check; then the side-AB trio with a red line + ✗ "not a triangle".
- L2: two congruent triangles side by side in mini hexagons (e.g. A–C–E and B–D–F) with "2 different triangles" tag.
  No numbers besides "2" in the tag (optional; if unsure leave the tag as "different!").

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, question card + choices + figure visible.

## sol1-pick — chapter "Solution 1: count all, cross out" (5 lines)
Equation rows on the right panel; figure on the left.
- L0: plan card, 2 rows: "1. count all groups of 3 dots" / "2. cross out the flat ones". No numbers besides 3.
- L1: dots get picked one by one (ring + number badge 1st/2nd/3rd) with chips "12", "11", "10" appearing as said.
  Picked dots must change: first ring on one dot, then the 11 remaining glow, etc. Numbers: 12, 11, 10.
- L2: row `12 \times 11 \times 10 = 1320`. Numbers: 12, 11, 10, 1320.
- L3: the same 3 picked dots shown in all 6 orders as tiny chip rows (1-2-3, 1-3-2, 2-1-3, 2-3-1, 3-1-2, 3-2-1),
  row `3 \times 2 \times 1 = 6`. Numbers: 3, 2, 1, 6.
- L4: row `1320 \div 6 = 220` with the label "groups of 3 dots" (NOT "triangles"). Numbers: 1320, 6, 220.

## sol1-flat (7 lines)
- L0: the side-AB trio goes red with a red line: label "flat". Keep `220` row visible at the top of the panel.
- L1: same trio: highlight A and B (corners) and mid AB on a straight red line; tag "flat, not a triangle". Numbers: none besides "two" corners (no chip needed).
- L2: the other five sides go red one by one (~0.2 s each), counter chip "×6" growing 1…6 — or simply a final "6 flat".
  Numbers: 6.
- L3: the whole hexagon edge glows (thick primary stroke), all 12 dots ON the edge. Numbers: 12 (chip "12 dots on the edge").
- L4: draw 2 example lines that are not sides, each extended past the hexagon, and ring the two points where each one
  crosses the edge: line through C and mid FA; line through mid BC and mid DE. Then a line laid ALONG side AB lights
  its 3 dots. Tag "only 2 crossings, unless along a side". Number: 2 ("twice").
- L5: back to the 6 red sides; tag "3 in a row ⇒ same side". Numbers: 6.
- L6: row `220 - 6 = 214`; answer badge **214**, choice C highlighted green; chime at the END of the line.

## sol2 — chapter "Solution 2: sort by dot type" (10 lines)
Recolor dots: corners primary green, midpoints purple, with a legend. Right panel: a 4-row table that fills in.
| type | count | flat | triangles |
- L0: legend "corner" (green) / "midpoint" (purple). Empty table with row labels
  "3 corners", "3 midpoints", "2 corners + 1 midpoint", "1 corner + 2 midpoints". No numbers.
- L1: row 1: a sample triangle of 3 corners (A–C–E) on the figure; cell `6 \times 5 \times 4 = 120`, `120 \div 6 = 20`.
  Numbers: 6, 5, 4, 120, 6, 20.
- L2: row 2: sample of 3 midpoints (mid AB, mid CD, mid EF); cell "20" + "6 midpoints". Numbers: 6, 20.
- L3: row 3 begins: corner pair chip `6 \times 5 \div 2 = 15` "pairs". Numbers: 6, 5, 2, 15.
- L4: cell `15 \times 6 = 90`; then one side's trio flashes red as an example "flat: −6". Numbers: 15, 6, 90, 6.
- L5: cell `90 - 6 = 84`. Numbers: 90, 6, 84.
- L6: row 4: sample (corner A + mid BC + mid DE); cell `6 \times 15 = 90`. Numbers: 6, 15, 90.
- L7: two midpoints on different sides with the line through them (crosses the edge only at those two dots); cell "0 flat",
  triangles 90. Numbers: 90.
- L8: total row `20 + 20 + 84 + 90 = 214` with a green check. Numbers: 20, 20, 84, 90, 214.
- L9: tag "see where the flat groups hide": row 3's "−6" cell pulses. No new numbers.

## traps — chapter "Common traps" (6 lines)
Trap cards with red border + ✗; mini hexagon on each card. Keep the choice letter + value big.
- L0: card E **220**: row `220 - 0` "forgot the flat groups". Numbers: 220.
- L1: card A **208**: mini hexagon, each corner sprouts 2 red side marks; row `6 \times 2 = 12`, `220 - 12 = 208`.
  Numbers: 208, 2, 6, 2, 12, 220, 12.
- L2: on the same card: one side shows two red marks (one from each end corner), tag "counted twice"; row
  `12 \div 2 = 6` "flat groups" (or chip "only 6 flat"). Numbers: 2, 6.
- L3: card D **216**: mini hexagon with the 4 slanted sides red, top and bottom sides grey with "?"; row `220 - 4 = 216`.
  Numbers: 216, 4 (220 is fine).
- L4: card B **212**: row `220 - 212 = 8` "flat groups?", chip "only 6 lines hold 3 dots". Numbers: 212, 8, 220, 6.
- L5: habit card: "Check every line for 3 dots. Cross out each flat group once." Number: 3.

## variant — chapter "Your turn: add the center" (2 lines)
- L0: the same hexagon; a new dot pops in at the center O (600,450) in purple-outline highlight. Chip "12 dots + 1".
  Numbers: 12 (and "1 more").
- L1: prompt card "13 dots. How many triangles have all three corners on these dots?" Numbers: 13.
  Do NOT draw any line through the center yet (that's the twist to discover).

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card + 13-dot figure visible. No choices.

## variant-answer (7 lines)
- L0: row `13 \times 12 \times 11 = 1716`. Numbers: 13, 12, 11, 1716.
- L1: row `1716 \div 6 = 286` "groups". Numbers: 6, 286.
- L2: the 6 sides go red (fast); then the center dot pulses with "new lines?". Numbers: 6.
- L3: draw one line through the center at a slanted angle that hits NO dots (e.g. at 15° from horizontal); ring the two
  points P and P' where it crosses the edge, with an "opposite" tag and a small arrow from P through O to P'.
  Numbers: 2 ("two points").
- L4: connect each edge dot to its partner through O: the 3 long diagonals (A–D, B–E, C–F) and the 3 midpoint lines
  (mid AB–mid DE, mid BC–mid EF, mid CD–mid FA), drawn one by one in red; counter "6 pairs". Numbers: 12, 6, 6.
- L5: row `6 + 6 = 12` "flat groups" (labels "sides", "through center"). Numbers: 6, 6, 12.
- L6: row `286 - 12 = 274`; answer badge **274**; chime at the END of the line. Numbers: 286, 12, 274.

## recap — chapter "Recap" (3 lines)
- L0: rule card: "triangles = all groups of 3 − flat groups". Small reminder under it: `220 - 6 = 214`. Number: 3.
- L1: second row: "Find every line with 3 dots. Cross out each flat group once." Number: 3.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Spot the straight lines!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 8 Practice". Hook at 96 px, two lines: **"Any 3 dots"** / **"= a triangle?"** (the "?" in red `#ef4343`).
Figure: the 12-dot hexagon big on the right ~55 % (thick outline, big dots), one real triangle lightly filled (primary),
and ONE side's three dots in red with a red line (the trap). No numbers other than 3, no answer, no choices.

## meta.json text
- title (56 chars): `Any 3 Dots Make a Triangle? Not Always! | AMC 8 Counting`
- description (then a blank line and the chapter lines from tts.py):
  ```
  Twelve dots sit on a hexagon: its 6 corners and the midpoints of its 6 sides. How many triangles can you make with them?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting triangles from points on a regular hexagon, solved two ways: counting every group of three points and subtracting the ones on a straight line, and sorting the triangles by corner and midpoint types. (Level 5 of 5)
  Picking any three dots seems to give a triangle, but some groups of three fall flat. We find every one and check the count a second way.
  Then try the variant with one more dot in the center!
  ```
- pinned_comment:
  `The figure shows the 6 corners of a regular hexagon and the midpoints of its 6 sides. How many triangles have all three vertices among these 12 points? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_counting_template:c1-568`, posts `[]`.
