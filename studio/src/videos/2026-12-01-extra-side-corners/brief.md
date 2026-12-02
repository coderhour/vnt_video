# Build brief: 2026-12-01-extra-side-corners

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-113` (difficulty 5). Answer **n = 9** (choice C,
index 2). Variant (n sides vs n + 2 sides, interior angles 2° apart) answer **n = 18**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Each interior angle of a regular polygon with \(n\) sides is \(4^\circ\)
smaller than each interior angle of a regular polygon with \(n + 1\) sides. What is \(n\)?"
Choices (in this order, lettered A–E): 6, 8, 9, 10, 12. The bank has no figure and no choice_notes.

Hook pattern: **surprise / claim** ("One extra side widens every corner by four degrees. How many sides did it have?").
No size claim, no method named, no choice ruled out.

## Global rules
- **Packaging deadline:** the full question card AND the A–E choice row are on screen by ~8 s (question L2 at the latest
  for the card, L4 for the chips; better: card on question L1, chips fade in on L4 but row slots already visible).
- Never draw a 9-sided or 10-sided polygon, never show 140° or 144°, and never highlight 9 / chip C before sol1-table L7
  ("Nine sides!"). Exception: the sol1-table rows 9 | 40° and 10 | 36° appear on L2 as plain rows with the others (they
  are said there); the 9 ↔ 10 pairing bracket appears on L5, `n = 9` and the green ✓ on chip C on L7.
- Never show 18, 20, 720 → 360 factoring or an 18/20-gon before variant-answer L5. variant / try2 show only the variant
  question (no choices).
- Pre-pause figures are **off-scale on purpose**: draw the polygon fragments with corner angles **126°** (the "n sides"
  shape) and **133°** (the "n + 1 sides" shape). As regular-polygon corners these imply ≈ 6.7 and ≈ 7.7 sides, so the
  drawing points nowhere near 9 (checked in verify.py), and their drawn difference (7°) is not a 4° ruler. Show only 3–4
  sides of each fragment, the rest a dashed arc with a "…", so no side count can be counted. Corner labels are symbols
  only: "?" on the first, "? + 4°" on the second. No degree numbers on the drawing.
- Bug-walk figure (sol1-turns, after the pause) is a regular **pentagon** (not a choice). Its turn arcs are unlabelled
  (don't show 72°: it isn't said).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` (never `\tfrac`), longest row ends before x ≈ 1880. One equation per
  row; never chain false equations (write `360(n+1) − 360n = 360` as its own row, then `\dfrac{360}{n(n+1)} = 4` on the next).
- Angles on screen use the ° sign (e.g. `40°`); the voice says "degrees" or just the number.
- Answer reveals (sol1-table L7 "Nine sides!", variant-answer L5 "Eighteen!"): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`. "Inside" angles in primary `#0cc281`,
  "outside" (exterior) angles in secondary `#7b61ff` everywhere, so the flip reads by color.

## Shared visuals
- **Fragment pair** (intro/question/asked, variant/try2): two polygon fragments side by side (left center x ≈ 520, right
  x ≈ 1400, y ≈ 420), each 3 solid sides + dashed arc. Labels under them: "n sides" and "n + 1 sides" (variant: "n + 2 sides").
- **Exterior-angle wedge**: at one vertex, extend a side outward as a dashed ray; the inside angle shaded green, the
  outside angle (between the extension and the next side) shaded purple. Together they sit on a straight line.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the fragment pair, big. On "widens" the right fragment's corner arc grows a touch and its "? + 4°" label pops.
Numbers: 4.

### question, 4 lines
Fragment pair shrinks to the top-right (scale 0.6); full prompt card at left from L1 ("Hi, I'm Vantee.").
- L2: highlight "regular polygon with n sides" and "n + 1 sides". Numbers: 1 (inside "n + 1").
- L3: highlight "4° smaller". Numbers: 4.
- L4: choice chips A 6, B 8, C 9, D 10, E 12 slide in one per spoken value. Numbers: 6, 8, 9, 10, 12.

### asked, 2 lines
"What we know" panel:
- L1: row "Regular: all sides equal, all interior angles equal". Tick marks on the fragment sides. No numbers.
- L2: row "one more side → each corner 4° wider"; row "find n (the smaller one)". Numbers: 4.

### try1 (pause, hold 5)
PauseCard with the prompt card + choice chips. Countdown 5.

### sol1-turns (chapter "Solution 1: walk around the outside"), 4 lines
- L1: the regular pentagon, center-left (center ≈ (620, 450), radius 260). Arrow "outside" pointing at it. No numbers.
- L2: a small bug (simple dot with a direction arrow is fine) walks one edge; at the corner a purple turn arc appears
  (outside angle) with the dashed extension ray. Label "turn = outside angle". No numbers.
- L3: the bug finishes the lap (step corner to corner, a purple arc left at each); the 5 arcs then slide together into a
  full circle at the right with the row `all turns = 360°`. Numbers: 360.
- L4: row `each outside angle = \dfrac{360°}{n}` (n equal turns). Numbers: 360.

### sol1-flip, 2 lines
- L1: zoom on one vertex: green inside angle + purple outside angle on a straight line; row `inside + outside = 180°`.
  Numbers: 180.
- L2: animate the inside wedge growing (label "+4°") while the outside wedge shrinks ("−4°"). Row
  "inside +4° ⇔ outside −4°". Numbers: 4. Keep the wedge drawn generic (corner angle ~ 126° → ~ 130°, off-scale).

### sol1-table, 8 lines
Two-column table at left: "sides" | "outside angle".
- L1: row 6 | `\dfrac{360}{6} = 60°`. Numbers: 6, 360, 60.
- L2: rows 8 | 45°, 9 | 40°, 10 | 36°, 12 | 30°, one per spoken value. Numbers: 8, 45, 9, 40, 10, 36, 12, 30.
- L3: caption-style note at right "neighbors n, n + 1 → outside angles 4° apart". Numbers: 1, 4.
- L4: bracket joining rows 8 and 9; row `45° − 40° = 5°` in red with "≠ 4°". Numbers: 8, 9, 45, 40, 5.
- L5: bracket joining rows 9 and 10; row `40° − 36° = 4°` in green. Numbers: 40, 36, 4.
- L6: lead-in "smaller polygon: n = …" (no number yet). No numbers.
- L7: big `n = 9`, chip C (9) turns green with ✓ (strong motion beat). Chime at line end. Numbers: 9.
- L8: draw a regular 9-gon and 10-gon side by side (right half), interior angles labelled `140°` and `144°`; rows
  `180° − 40° = 140°`, `180° − 36° = 144°`. Numbers: 9, 140, 10, 144.

### sol2 (chapter "Solution 2: one fraction"), 8 lines
Equation column, one row per line:
- L1: header "No choices? Write one equation." No numbers.
- L2: `\dfrac{360}{n} - \dfrac{360}{n+1} = 4` (purple fractions = outside angles). Numbers: 360, 1, 4.
- L3: `\dfrac{360(n+1)}{n(n+1)} - \dfrac{360n}{n(n+1)} = 4` with the common bottom `n(n+1)` highlighted. Numbers: 1.
- L4: top row `360(n+1) - 360n = 360` (the two 360n terms cancel visibly). Numbers: 360, 1.
- L5: `\dfrac{360}{n(n+1)} = 4`. Numbers: 360, 1, 4.
- L6: `n(n+1) = 360 ÷ 4 = 90` — split as two rows: `360 ÷ 4 = 90` then `n(n+1) = 90`. Numbers: 360, 4, 90, 1.
- L7: `9 × 10 = 90` → `n = 9` (green). Numbers: 9, 10, 90.
- L8: "When to use it" pill: "no choices, or too many sides to list". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1 (D 10): "answered with the bigger polygon: n + 1 = 10, but n is the smaller one". Numbers: 10, 1.
- L2: rows `10 sides: 36°`, `11 sides: \dfrac{360}{11} ≈ 33°`, `gap ≈ 3°` (no decimals). Numbers: 10, 36, 11, 33, 3.
- L3 (B 8): `45° − 40° = 5° ≠ 4°` (near miss, reuse the sol1 table row). Numbers: 8, 9, 5, 4.
- L4 (A 6): row "6 and 7 sides: gap > 8°" (don't show 360/7 or 51°: not said). Numbers: 6, 7, 8.
- L5 (E 12): "12 and 13 sides: gap ≈ 2°". Numbers: 12, 13, 2.
- L6: small bar chart of the gap for n = 6, 8, 9, 10, 12 shrinking left to right (bars, no value labels except the 4° bar
  in green); note "more sides → smaller gap → only one n". Numbers: 4.

### variant (chapter "Your turn: two more sides"), 2 lines
Fragment pair again (off-scale, 126° / 133°), labels "n sides" and "n + 2 sides".
- L1: highlight "n + 2". Numbers: 2.
- L2: corner labels "?" and "? + 2°", "n = ?". Numbers: 2.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Two more sides: the answer"), 6 lines
- L1: `\dfrac{360}{n} - \dfrac{360}{n+2} = 2`. Numbers: 360, 2.
- L2: rows `360(n+2) - 360n = 360 × 2` then `360 × 2 = 720`, bottom `n(n+2)`. Numbers: 360, 2, 720.
- L3: `n(n+2) = 720 ÷ 2` then `720 ÷ 2 = 360` as two rows. Numbers: 720, 2, 360.
- L4: prompt "? × (? + 2) = 360". Numbers: 2, 360.
- L5: big `n = 18` (green). Chime at line end. Numbers: 18.
- L6: `18 × 20 = 360`; outside angles `\dfrac{360}{18} = 20°`, `\dfrac{360}{20} = 18°`, "2° apart". Numbers: 18, 20, 360, 2.

### recap (chapter "Recap"), 3 lines
- L1: card "Flip to the outside: each outside angle = \dfrac{360°}{n}". Numbers: 360.
- L2: card "Subtract as one fraction → side counts that multiply to the number". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Draw a few regular polygons of your own, and watch their corners open up. Keep turning!" />`

## TTS notes
- The letter n is spoken often ("n plus one", "n times n plus one"). If `--check` hears "and" / "end" for n, reword
  minimally ("the side count n") and list the change. No line starts with a bare "n".
- "three hundred sixty over n plus one" means 360/(n+1); the screen shows the brackets.

## Thumbnail (`Thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice"; hook **"Corners Widen?"** (96 px); figure: the off-scale fragment pair with "? " and "? + 4°"
corner labels (126° / 133° drawing). No answer, no 9/10-gon, no choices.

## Title + thumb pairs (≤ 60 chars)
1. "Add a Side, Gain 4°: How Many Sides? | AMC 8 Polygon Angles" (59) + "Corners Widen?" ← picked
2. "One More Side, Every Angle +4°: Find n | AMC 8 Polygon Angles" (61, too long) + "Which Polygon?"
3. "Interior Angles 4° Apart: Find n | AMC 8 Polygon Angles" (55) + "One Extra Side?"
4. "n Sides vs n+1 Sides: a 4° Gap | AMC 8 Polygon Angles" (53) + "Guess the Shape!"
5. "Which Regular Polygon Gains 4° Per Side? | AMC 8 Geometry" (57) + "Wider Corners?"
Pick 1 over 3: it states the puzzle as an action a kid can picture (add a side → +4°) and keeps "Polygon Angles"
for search; 3 reads like a textbook exercise. Thumb hook shares no word with the title.
Query test: "AMC 8 polygon angles problem", "regular polygon interior angle 4 degrees" → title + description line 1.
