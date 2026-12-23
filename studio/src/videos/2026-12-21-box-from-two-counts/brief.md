# Build brief: 2026-12-21-box-from-two-counts

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-786` (difficulty 5). Answer **96** (fifth
choice, index 4, "E"). Variant (16 bare cubes, 44 two-face cubes) answer **120** (box 3 × 4 × 10).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map that writes box sizes as `1 × 2 × 6` (keep it; if you
reword a line, update its key). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-16-painted-box-36`** (also the same topic as `2026-12-15-bare-core-box`, `2026-12-14-eighteen-bare-cubes`,
and the formula video `2026-11-19-painted-cubes`). Not the same problem (that one has one unknown n and asks for one-face
cubes), but keep visuals different: that video unfolds the box into faces and doubles the inner faces. Here the visual
language is **the inside block + the 12 edges as coloured rods**, and **lists of triples**. No unfolded net.

Bank prompt (verbatim on the question card): "A box with whole-number side lengths is painted on all six faces and then cut
into unit cubes. Exactly \(12\) of the unit cubes have no paint, and exactly \(36\) have exactly two painted faces. How many
unit cubes are there in all?"
Choices (in this order): A 60, B 72, C 84, D 90, E 96. The bank has no figure.

Hook pattern: **real-world setup (statement opener, no question)** ("Yvonne's painted box is in pieces now. Two counts are all she kept."). The assigned trap-first pattern was dropped: the most tempting trap, 90 (D), is next to the answer 96 (E).
The hook makes no size claim, names no method and rules out no choice.

## Global rules
- Never show 96, a ✓ on choice E, "3 × 4 × 8", "1 × 2 × 6", "sum = 9" or any inside-block size before the pause (try1).
  "1 × 2 × 6" first appears in sol1-list L5 (as the triple 1, 2, 6); "3 × 4 × 8" in sol1-box L2; 96 in sol1-box L3.
- Never show the variant answer 120, its box 3 × 4 × 10, "1 × 2 × 8" or "sum = 11" before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- **Figure before the pause is OFF-scale and has NO unit grid**: a plain painted box drawn with proportions width : height :
  depth = 5 : 3 : 4 (e.g. 500 × 300 px front face, depth 400 px foreshortened at 30°), solid paint colour, no cube lines, no
  labels. A countable grid would hand over the sides (or show a choice like 60 = 5 × 4 × 3). verify.py checks these
  proportions are nearer the trap box 3 × 5 × 6 than the answer's 3 × 4 × 8. "Cut into unit cubes" on question L3 = a small
  separate icon of 3 loose unit cubes beside the box, never a grid on the box.
- After the pause, the solved box 3 × 4 × 8 may be drawn to scale WITH its unit grid (sol1-box onward).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row; never chain equations
  (`3 × 4 = 12`, then `12 × 8 = 96`, two rows). No `\tfrac`.
- Answer reveals (sol1-box L3, variant-answer L5): the number gets its own line; chime at the END of that line.
- Traps use error red `#ef4343`; the correct count uses success `#21c45d`.
- Colour code (use everywhere): paint = primary `#0cc281` (light tint on painted faces); the bare inside block = secondary
  `#7b61ff`; two-face edge cubes = amber `#f5a623`; corner cubes = grey `#9aa3ad`; one-face cubes = pale green.

## Shared visual: the box (isometric, after the pause)
Box 3 (wide, x) × 4 (deep) × 8 (tall) unit cubes, cube size ~44 px, isometric, centred left (x ≈ 520, y ≈ 470). Helper
draws: paint shell (green), inside block (purple, can be shown "lifted out" to the right of the box), edge rods (amber, cubes
along an edge minus its 2 corners), corners (grey). Reuse a small copy (scale 0.5, top-left) in later scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the plain painted box (5 : 3 : 4, no grid), big, centre stage. On "in pieces" a thin knife line sweeps across and
the box gently splits into 3 loose small cubes off to the side (icon, not a grid). On "Two counts" two empty count chips
appear under it: "no paint: ?" and "two painted faces: ?". Numbers: none.

### question, 5 lines
The full prompt card AND the choice row (A 60 … E 96) are on screen from the START of this scene (by ~5 s, well before 8 s);
the box moves to the left at scale 0.6.
- L1 ("Hi, I'm Vantee."): card + choices in.
- L2: highlight "whole-number side lengths" and "painted on all six faces". Numbers: 6.
- L3: highlight "cut into unit cubes" and "Exactly 12 … no paint"; the "no paint" chip fills with 12 (purple). Numbers: 12.
- L4: highlight "exactly 36 have exactly two painted faces"; the second chip fills with 36 (amber). Numbers: 36, 2.
- L5: pulse each choice as it's said: 60, 72, 84, 90, 96.

### asked, 3 lines
Right panel "What we know".
- L1: rows "12 cubes: no paint" (purple) and "36 cubes: exactly 2 painted faces" (amber). Numbers: 12, 36, 2.
- L2: a single unit cube (big) with two adjacent faces painted green and a tag "where 2 painted faces meet". Numbers: 2.
- L3: goal row "Total = every unit cube, painted or not ?". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-inside (chapter "Solution 1: start from the edges"), 3 lines
Now draw a GENERIC box with grid, NOT the answer's sizes: use 5 × 4 × 6 (unlabelled side lengths) for sol1-inside and
sol1-edges, so nothing reveals 3 × 4 × 8 early.
- L1: the outer layer fades to translucent green; the inside block (purple) stays solid, then lifts out to the right.
  Numbers: none.
- L2: tag "bare cubes exist → every box side ≥ 3" (a side of 1 or 2 would leave no inside). Numbers: 3.
- L3: along one side, a bracket "box side" and under it "inside side = box side − 2" with the two end cubes crossed off
  (one on each end). Then three purple boxes `☐ × ☐ × ☐ = 12`. Numbers: 2, 12.

### sol1-edges, 4 lines
- L1: highlight ONE edge rod of the generic box in amber; its corner cubes grey. Numbers: none.
- L2: drop the 2 grey corner cubes from that rod; the amber remainder slides next to the purple block's matching side and
  matches it in length. Numbers: 2.
- L3: all 12 edges light up amber in three colour-banded groups of 4 (4 across, 4 deep, 4 up), with tags "×4" on each group.
  Numbers: 12, 4.
- L4: row `4 × (☐ + ☐ + ☐) = 36`, then row `☐ + ☐ + ☐ = 9`. Numbers: 4, 36, 9.

### sol1-list, 5 lines
A list table, two columns "add to 9" | "multiply", built row by row.
- L1: header; numbers: 9.
- L2: rows 1,1,7 / 1,2,6 / 1,3,5 / 1,4,4 appear one per said triple. Numbers: 1, 7, 2, 6, 3, 5, 4.
- L3: rows 2,2,5 / 2,3,4 / 3,3,3. Numbers: 2, 5, 3, 4.
- L4: the "multiply" column fills in order: 7, 12, 15, 16, 20, 24, 27. Numbers: those.
- L5: the 1, 2, 6 row glows green, the 12 circled; all other rows dim. Numbers: 12, 1, 2, 6.

### sol1-box, 3 lines (hold 1.2)
- L1: the purple block 1 × 2 × 6 drawn to scale (cubes); then a green layer wraps it: each side +2. Numbers: 1, 2, 6.
- L2: the full box 3 × 4 × 8 with unit grid, sides labelled 3, 4, 8; rows `3 × 4 = 12` then `12 × 8 = ?` (the ? stays).
  Numbers: 3, 4, 8, 12. Do NOT show 96 yet.
- L3: `= 96` lands green, choice E ✓; chime at end. Numbers: 96.

### sol2 (chapter "Solution 2: list the bare blocks"), 7 lines
- L1: the 12 purple cubes, loose. Tag "blocks of 12: only 4". Numbers: 12, 4.
- L2: the 4 purple blocks drawn small side by side: 1 × 1 × 12, 1 × 2 × 6, 1 × 3 × 4, 2 × 2 × 3. Numbers: those.
- L3: header row "edge test: 4 × sum"; under each block its result: 56, 36, 32, 28; 36 green, the others red ✗.
  Numbers: 4, 56, 36, 32, 28 (no sums shown: the line doesn't say them). Then the 1 × 2 × 6 block glows. Numbers: 1, 2, 6.
- L4: the 3 × 4 × 8 box (from sol1-box), its face middles shaded pale green: 1 × 2, 1 × 6, 2 × 6 each with "×2".
  Numbers: 1, 2, 6.
- L5: tally rows appear: `one face: 40`, `corners: 8`, `edges: 36`, `inside: 12` (each group lights in its colour on the box).
  Numbers: 40, 8, 36, 12.
- L6: sum row `8 + 36 + 40 + 12 = 96` (green). Numbers: 96.
- L7: tip card "Pick this when the bare count has only a few blocks". No numbers.

### traps (chapter "Common traps"), 5 lines
- L1–L2 (90, choice D): purple block 1 × 3 × 4 → box 3 × 5 × 6 (small grid), row `3 × 5 × 6 = 90`; then its edge test
  `4 × 8 = 32` in red next to "need 36"; strike the 90 chip. Numbers L1: 90, 1, 3, 4. L2: 3, 5, 6, 90, 4, 8, 32, 36.
- L3–L4 (84, choice C): row `96 − 12 = 84` with label "painted cubes only"; then the 12 purple cubes pop back in with
  "these count too"; strike 84. Numbers L3: 84, 96, 12. L4: none.
- L5 (60, 72, choices A, B): the 4 blocks of 12 from sol2 with their boxes' totals 126, 96, 90, 80 under them; the 60 and 72
  chips shake and strike ("no box fits"). Numbers: 60, 72, 12, 126, 96, 90, 80.
(verify.py checks all of this: 3 × 5 × 6 has 12 bare and 32 two-face cubes; boxes with 12 bare cubes are exactly 80, 90,
96, 126.)

### variant (chapter "Your turn: a new box"), 2 lines
Variant card with the plain painted box icon (no grid, no sizes). L1: card in. L2: chips "no paint: 16", "two painted faces:
44", "Total?". Numbers: 16, 44, 2.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A new box: the answer"), 5 lines
- L1: `4 × (sum) = 44` → `sum = 11`. Numbers: 4, 44, 11.
- L2: blocks of 16 drawn small: 1 × 1 × 16, 1 × 2 × 8, 1 × 4 × 4, 2 × 2 × 4. Numbers: those.
- L3: sums under them: 18, 11, 9, 8; 11 green, the rest red. Numbers: 18, 11, 9, 8, 1, 2.
- L4: box 3 × 4 × 10; rows `3 × 4 = 12`, `12 × 10 = ?`. Numbers: 2, 3, 4, 10, 12.
- L5: `= 120` green, chime at the end. Numbers: 120.

### recap (chapter "Recap"), 3 lines
- L1: card "Peel off the paint: bare block's sides MULTIPLY to the no-paint count". No numbers.
- L2: card "4 × their SUM = the two-face count". Numbers: 4 (the line says "four").
  ("Two clues, one box." in words, no digit shown.)
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Peel off a layer in your head. So long for now!" />`.

## TTS notes
- "one by two by six" etc. must keep every number; if a word drops, add "a" ("a one by two by six block").
- "forty cubes with one painted face" must not be heard as "forty-one".
- Spoken sign-off has no hyphen.

## Title options (title + thumb hook)
1. **Rebuild a Painted Box From 2 Counts | AMC 8 Painted Cubes** + "How Big Was It?" ← picked
2. Painted Box, Two Clues: How Many Cubes? | AMC 8 Counting + "Sliced Into Cubes"
3. Only 2 Counts: Rebuild This Painted Box | AMC 8 Painted Cubes + "Size It Up?"
4. 12 Bare Cubes, 36 on Edges: Whole Box? | AMC 8 Counting + "Find the Box"
5. Sliced Box, Two Counts: Total Cubes? | AMC 8 Painted Cubes + "Rebuild It?"
Picked 1 over 2: "rebuild" makes the puzzle a mission, and "Painted Cubes" is the search phrase; 4 leads with numbers like the
near-twin's "18 Bare Cubes" title.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Big Was It?"**. Figure: the plain painted box (5 : 3 : 4, NO grid) with two
count badges "12 no paint" (purple) and "36 two faces" (amber), and a few loose unit cubes spilling off. Never 96, no
3 × 4 × 8, no choice row.

## meta.json
Written: `videos/2026-12-21-box-from-two-counts/meta.json` (title above, description, pinned_comment, `"mp4": "pending"`).
Add chapters to the description after tts.py.
