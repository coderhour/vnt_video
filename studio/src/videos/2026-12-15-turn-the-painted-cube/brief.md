# Build brief: 2026-12-15-turn-the-painted-cube

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c1-659` (difficulty 5). Answer **10** (choice C,
`correct_index` 2). Variant (same rules, **5** colors) answer **55** (10 + 30 + 15).
APP-FIRST: meta.json has `"mp4": "pending"`. Do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on
1920×1080 (y down). Stage above y ≈ 860.

Related: `2026-12-01-cube-neighbor-colors` is the SAME cube rule with the cube held still (answer 96). This video adds
turning. Reuse its paint colors and its cube geometry/labels where handy (copy code into this folder, don't import).

Bank prompt (verbatim on the question card): "Each face of a cube is painted one of \(4\) colors so that faces sharing an
edge have different colors. Not every color has to be used. Two cubes count as the same if one can be rotated to look like
the other. How many different cubes are there?"
Choices (in this order, lettered A–E): 4, 6, 10, 15, 30.

Hook pattern: **trap-first** ("The tempting answer is six. It's wrong, and here's the trap.").

Title: "4 Colors on a Cube: It's Not 6! | AMC 10 Counting". **Thumb hook: "Turned or New?"** (shares no word with the title).

## Global rules
- **Full question card AND the A–E choice row are on screen by ~8 s** (they land at question L1, "Hi, I'm Vantee.").
- Before the pause (try1) show NO solution facts: no "only opposite faces match", no pair strip with matched/split labels,
  no "3 or 4 colors", no ✓ on any chip. The intro may show the red "6?" chip (the trap) only.
- "10" as a result first appears at sol1-total L2 (L1 shows "4 + 6 = ?"). The C chip turns success green `#21c45d` with ✓
  at sol1-total L2, chime at the END of that line.
- Variant: never show 55, or the variant case counts 10 / 30 / 15, before variant-answer. variant / try2 show only the
  variant question (no choices). 55 first at variant-answer L7 (L6 shows "10 + 30 + 15 = ?"), chime at end of L7.
- Shown == said: every number the voice says is on screen at that line, and no extra numbers.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One equation per row (`4×3×2 = 24`, then
  `3 × 24 = 72` as separate rows). Use `\dbinom` only if ≥ 48 px digits; otherwise write "pick 3 of 4 = 4" in words.
- **Paint colors** (never red or green: those mean trap / correct): blue `#3b82f6`, yellow `#facc15`, pink `#f472b6`,
  orange `#fb923c`; the 5th variant color purple-grey `#94a3b8` ("gray" is never said). The narration names blue, yellow,
  pink, orange; on-screen cubes must use exactly the named colors on the named faces.
- Traps use error red `#ef4343`. Strike only trap claims, never a true equation.
- Pair color-coding for outlines/labels (not paint): top–bottom teal `#0cc281`, front–back purple `#7b61ff`,
  left–right amber `#f59e0b`.

## Shared figures
**Turning cube (`Cube3D`).** Write a small projected-3D cube: 8 vertices (±1,±1,±1), a rotation (quaternion or 3×3 matrix)
driven by an animated angle about one axis, then a fixed view (yaw −30°, pitch −22°: you see top, front, right) and
orthographic projection, size ≈ 300 px edge. Draw only faces whose normal points at the viewer (3 faces), each filled with
its paint color, dark outline `#333`. A smooth turn is fine here (every in-between state is the same valid cube, so no
invalid states). Turns used: half turn about the front–back axis (flip over: top ↔ bottom, left ↔ right) and quarter turn
about the top–bottom axis (front → right → back → left). Ease 0.9–1.2 s per turn, curved arrow showing the axis while it turns.
Deterministic (angle from frame only).
**Pair strip (`PairStrip`).** The hidden faces can't be seen, so every cube is paired with a strip of three chips under
or beside it: "top | bottom", "front | back", "left | right", each chip = two 56 px color squares side by side, outlined in
the pair color. Matched pair = two equal squares with a teal "=" between; split pair = two different squares with a "≠".
The strip must always agree with the cube (after a turn, update both together). Place the strip below the cube, ending
above y ≈ 840.
**Net is NOT needed.** Faces' names: label visible faces "top", "front", "right" (small 40 px grey labels), hidden faces
"bottom", "back", "left" as small tags with leader lines (copy 2026-12-01's tag style) when a line talks about them.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: one `Cube3D` big, center-left (center ≈ (760,450)), painted blue top, yellow front, pink right (valid, no
answer shown), 4 paint blobs in a column at x ≈ 1300. It turns slowly (quarter turn) through L1.
- L1 "…four colors. The tempting answer is six.": a big red "6?" chip (96 px) pops at the right (x ≈ 1500, y ≈ 400) on "six".
- L2 "It's wrong…": the "6?" gets a red strike. Numbers: 4 (blobs), 6.

### question, 5 lines
Cube shrinks to the left third (center ≈ (380,430), edge ≈ 200). Full prompt card right (x 760–1860) + choice row
A 4, B 6, C 10, D 15, E 30 under it, both in at L1.
- L2: highlight "one of 4 colors". L3: highlight "sharing an edge … different" and "Not every color has to be used".
  On L3 the cube's front–top shared edge flashes (two faces sharing an edge).
- L4: highlight "rotated to look like the other"; the small cube does one quarter turn.
- L5: each chip pulses as said. Numbers: 4, 6, 10, 15, 30.

### asked, 2 lines
Two goal cards replace the prompt (keep the choice row): ① "touching faces: different colors · some colors may sit out"
② "turns don't make a new cube". L2: show two cubes side by side, the second = the first after a quarter turn (animate it),
with a teal "= same cube" between. Use blue/yellow/pink cube; still no pair strip, no facts.

### try1 (pause, hold 5)
`PauseCard` with `<Countdown seconds={5}>`, the question card + choice row still visible, cube small.

### sol1-facts (chapter "Solution 1: sort by colors used"), 5 lines
One big `Cube3D` (center ≈ (560,430)), white faces, face labels on.
- L1: highlight the top face; its 4 neighbors glow (front, right visible + back, left tags); then bottom tag highlighted
  as "opposite". Text right: "each face touches 4 others" / "its opposite: no touching". Numbers: 4.
- L2: pair strip appears (empty white squares, pair outlines), text "only opposite faces may share a color".
- L3: pick the top–bottom pair and the front–back pair: draw arrows from top to front and back, bottom to front and back
  (4 touching links), text "different pairs never share a color".
- L4: the near top-front-right corner gets a dot; the three faces fill blue / yellow / pink one by one; text "3 faces
  meet at a corner → 3 different colors". Numbers: 3.
- L5: two case cards slide in on the right: "Case 1: 3 colors" and "Case 2: all 4 colors". Numbers: 3, 4.

### sol1-three, 5 lines
- L1: "Case 1: exactly 3 colors" header; text "each color: at most one opposite pair".
- L2: pair strip shows all three chips with "=" (matched). Text "3 colors → 3 matched pairs". Numbers: 3.
- L3: cube painted blue top/bottom, yellow front/back, pink left/right (visible: top blue, front yellow, right pink); the
  strip shows blue=blue, yellow=yellow, pink=pink.
- L4: show 6 small cubes in a 3×2 grid (each the 6 ways to put blue/yellow/pink on the 3 pairs: top colors blue, blue,
  yellow, yellow, pink, pink); animate ONE of them turning into the main cube's look, then a teal bracket "all the same
  cube" over all 6. (verify.py: all 6 placements are one class.)
- L5: four color sets in a row: {blue,yellow,pink}, {blue,yellow,orange}, {blue,pink,orange}, {yellow,pink,orange}, each as
  three dots, with the left-out color greyed; counter "leave one out: 4 ways", big "4 cubes". Numbers: 4.

### sol1-four, 6 lines
- L1: header "Case 2: all 4 colors". Legend: "matched pair = 1 color", "split pair = 2 colors". Numbers: 1, 2 on screen
  as words/chips (voice says "one color"/"two": show "1 color", "2 colors").
- L2: three small rows: "3 matched: 1+1+1 = 3 colors ✗ (need 4)", "2 split: 2+2+1 = 5 colors ✗", "1 split: 2+1+1 = 4 ✓".
  Voice says three, five; show those (the 2+1+1 = 4 row is the conclusion, fine). Numbers: 3, 5.
- L3: cube: top pink, bottom orange (tag), front/back blue, left/right yellow (visible: top pink, front blue, right
  yellow). Strip: pink≠orange, blue=blue, yellow=yellow.
- L4: animate the half turn about the front–back axis (flip over): top becomes orange, right becomes yellow (still),
  front stays blue. Strip swaps to orange≠pink. Text "pink ↔ orange: same cube". (verify.py HALF_FB.)
- L5: animate a quarter turn about the top–bottom axis: front becomes yellow, right becomes blue. Strip: front|back yellow,
  left|right blue. Text "blue ↔ yellow: same cube".
- L6: six split-color pairs in a row (blue-yellow, blue-pink, blue-orange, yellow-pink, yellow-orange, pink-orange) as
  two-dot chips; "pick 2 of 4 = 6", big "6 cubes". Numbers: 4, 2, 6.

### sol1-total, 2 lines (hold 1.5)
- L1: "4 + 6 = ?" row, the two case cards side by side. Numbers: 4, 6.
- L2: "= 10" pops; C chip turns green ✓; chime at line end; confetti light. Numbers: 10.

### sol2 (chapter "Solution 2: count, then divide"), 11 lines
Left: a still cube with a small padlock/"no turning" icon; right: equation rows.
- L1: text "still cube: count paint jobs".
- L2: row "3 colors: 4 × 3 × 2 = 24" (top pair 4, front 3, sides 2 labelled under the factors). Numbers: 4, 3, 2, 24.
- L3: row "4 colors: 3 × (4 × 3 × 2 × 1) = 72", with "3 = which pair splits" under the 3. Numbers: 3, 4, 3, 2, 1, 72.
- L4: new panel "looks of one cube": the 3-color cube; "top color: 3". Show its 3 pair colors, one moving onto top. Numbers: 3.
- L5: "front color: 2" → "3 × 2 = 6 looks", show the 6 looks as small cubes (reuse sol1-three L4 grid). Numbers: 2, 6.
- L6: row "24 ÷ 6 = 4". Numbers: 24, 6, 4.
- L7: the 4-color cube (pink/orange split): pink face hops to each of 6 directions (step through, don't tween), orange
  always opposite; counter "6". Numbers: 6.
- L8: "× 2 (blue pair on one of 2 axes) = 12 looks". Numbers: 2, 12 (and 6).
- L9: rows "72 ÷ 12 = 6", "4 + 6 = 10" (C chip ✓ already green). Numbers: 72, 12, 6, 4, 10.
- L10: warning card (violet): "÷ works only if every cube in the group has the same number of looks: 6 for 3-color, 12
  for 4-color". No new spoken numbers beyond those shown (6, 12 are labels; fine).
- L11: "When to use it: the still-cube count is quick".

### traps (chapter "Common traps"), 8 lines
Trap cards in error red, choice row visible at the top.
- L1–L2: card "6": "only 4-color cubes"; then "+ 4 three-color cubes missing", sum shown "6 + 4 = 10". Numbers: 6, 4.
  (Voice L2 says "four three-color cubes": show "4".)
- L3: card "4": "only 3-color cubes, missing the 6 four-color ones". Numbers: 4, 6.
- L4: callout: "How many colors can a cube use? 3 or 4". Numbers: 3, 4.
- L5: card "15": row "4 + 6 + 4 + 1 = 15" with labels under each term "1 color · 2 colors · 3 colors · 4 colors" (number
  of color sets). Numbers: 4, 6, 4, 1, 15.
- L6: strike "1 color" and "2 colors" terms (corner needs 3), and under "4 colors" replace "1" by "6 cubes". Numbers: 3, 6, 1.
- L7: card "30": "24 + 6 = 30" with "3-color paint jobs, never turned" under 24. Numbers: 24, 6, 30.
- L8: "24 = 4 cubes × 6 looks" (show 4 groups of 6 small dots or mini cubes). Numbers: 24, 4, 6.

### variant (chapter "Your turn: five colors"), 2 lines
Card: "Same rules, same turning, now 5 colors. How many different cubes?" Five paint blobs (blue, yellow, pink, orange,
purple-grey). Numbers: 5.

### try2 (pause, hold 5)
`PauseCard` `<Countdown seconds={5}>`, variant card visible, no choices.

### variant-answer (chapter "Five colors: the answer"), 7 lines (hold 1.5)
Three case rows build down the right; a cube with the pair strip on the left updates per case.
- L1: "3 colors: pick 3 of 5 = 10". Numbers: 3, 5, 10.
- L2: "4 colors: 5 × 6 = 30" (labels "leave one out", "split pair"). Numbers: 5, 6, 30.
- L3: "5 colors: 2 split + 1 matched: 2 + 2 + 1 = 5". Strip shows ≠, ≠, =. Numbers: 2, 1, 5.
- L4: "matched color: 5", "partner for the first: 3" (show 4 dots, first dot with 3 dashed links). Numbers: 5, 4, 3.
- L5: "5 × 3 = 15"; small turn animation swapping colors inside one split pair (half turn about the other split pair's
  axis). Numbers: 15.
- L6: "10 + 30 + 15 = ?". L7: "= 55", chime at end. Numbers: 55.

### recap (chapter "Recap"), 3 lines (hold 2)
- L1: card "Sort by how many colors are used". L2: card "Count only what turns can't change (which colors share a pair)",
  with the 4-color cube + strip.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Turned or New?" (96 px, "New?" in red). Figure: two big `Cube3D` cubes side by side, left =
blue top / yellow front / pink right, right = the same cube after a quarter turn (blue top / pink front / yellow right),
a curved turn arrow between them, a big "?" between. 4 paint blobs small in a corner. No answer, no choice row, no captions.
Check at scale 0.25 that the hook reads and the cubes' colors are distinct.
